import { useEffect, useId, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Loader2, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useCartStore } from "@/stores/cartStore";
import { useNotifyStore } from "@/stores/notifyStore";
import { pausedLines } from "@/lib/checkoutPause";
import { parseContact } from "@/lib/notifyContact";
import { trackLead } from "@/lib/metaPixel";

export default function NotifyMeDialog() {
  const isOpen = useNotifyStore((s) => s.isOpen);
  const setOpen = useNotifyStore((s) => s.setOpen);
  const items = useCartStore((s) => s.items);
  const lines = useMemo(() => pausedLines(items), [items]);
  const { pathname, search } = useLocation();
  const fieldId = useId();
  const [contact, setContact] = useState("");
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");

  useEffect(() => {
    if (isOpen) { setError(""); setStatus("idle"); }
  }, [isOpen]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status === "saving") return;
    const parsed = parseContact(contact);
    if (parsed.ok === false) { setError(parsed.error); return; }
    setError("");
    setStatus("saving");
    const { data, error: sendError } = await supabase.functions.invoke("upi-notify", {
      body: {
        contact: contact.trim(),
        trap,
        sourcePath: pathname,
        utmSource: new URLSearchParams(search).get("utm_source"),
        cartItems: lines.slice(0, 30).map((line) => ({
          title: line.product.node.title,
          variant: line.variantTitle && line.variantTitle !== "Default Title" ? line.variantTitle : null,
          quantity: line.quantity,
          variantId: line.variantId,
        })),
      },
    });
    if (sendError || !data?.ok) {
      setStatus("idle");
      setError("We couldn't save that just now. Please try again.");
      return;
    }
    trackLead(lines.map((line) => ({ variantId: line.variantId, title: line.product.node.title, amount: line.price.amount, currencyCode: line.price.currencyCode, quantity: line.quantity })));
    setStatus("done");
    setContact("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="max-w-md w-[calc(100vw-2rem)] max-h-[90dvh] overflow-y-auto">
        {status === "done" ? (
          <div role="status" className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-gold" aria-hidden />
            <DialogHeader className="mt-4">
              <DialogTitle className="text-primary-foreground text-center font-cormorant text-2xl">You're on the list</DialogTitle>
              <DialogDescription className="text-primary-foreground/80 text-center">
                We'll message you as soon as UPI and Card payments are open. Your cart is saved on this device.
              </DialogDescription>
            </DialogHeader>
            <Button className="mt-6 min-h-11" onClick={() => setOpen(false)}>Keep browsing</Button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <DialogHeader>
              <DialogTitle className="text-primary-foreground font-cormorant text-2xl">Notify me when UPI is live</DialogTitle>
              <DialogDescription className="text-primary-foreground/80">
                UPI and Card payments are opening soon. Leave your WhatsApp number or email and we'll tell you first. No COD orders.
              </DialogDescription>
            </DialogHeader>
            {lines.length > 0 && (
              <div className="mt-4 rounded-md border border-gold/20 p-3">
                <p className="text-xs uppercase tracking-[0.12em] text-primary-foreground/70">In your cart</p>
                <ul className="mt-2 space-y-1 text-sm text-primary-foreground">
                  {lines.map((line) => (
                    <li key={line.lineId ?? line.variantId} className="flex justify-between gap-3">
                      <span className="min-w-0 truncate">
                        {line.product.node.title}
                        {line.variantTitle && line.variantTitle !== "Default Title" ? ` · ${line.variantTitle}` : ""}
                      </span>
                      <span className="shrink-0">× {line.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-4">
              <Label htmlFor={fieldId} className="text-primary-foreground">WhatsApp number or email</Label>
              <Input
                id={fieldId}
                value={contact}
                onChange={(e) => { setContact(e.target.value); if (error) setError(""); }}
                placeholder="98765 43210 or name@example.com"
                autoComplete="on"
                inputMode="email"
                maxLength={255}
                aria-invalid={!!error}
                aria-describedby={error ? `${fieldId}-error` : undefined}
                className="mt-2 h-11 text-base"
              />
              {error && <p id={`${fieldId}-error`} role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
            </div>
            {/* Left empty by people; filled by bots. */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>Company<input tabIndex={-1} autoComplete="off" name="company" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
            </div>
            <Button type="submit" disabled={status === "saving"} className="mt-5 w-full min-h-11">
              {status === "saving" ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />Saving…</> : "Notify me"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
