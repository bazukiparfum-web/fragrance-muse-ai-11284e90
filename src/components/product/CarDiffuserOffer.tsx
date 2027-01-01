import { useState } from "react";
import { Copy, Gift } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { carDiffuserOffer, KIT_FRAGRANCES, toggleKitFragrance } from "@/lib/diffuserFocus";
import fragranceKitAsset from "@/assets/bazuki-diffuser-fragrance-kit.png.asset.json";
import diffuserInteriorAsset from "@/assets/bazuki-car-diffuser-interior.jpeg.asset.json";

const money = (n: number, c: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: c, maximumFractionDigits: 0 }).format(n);

export default function CarDiffuserOffer({ handle, price, currency, className = "", lifestyleImage = false, selectedFragrances, onFragrancesChange }: { handle?: string; price: number; currency: string; className?: string; lifestyleImage?: boolean; selectedFragrances: string[]; onFragrancesChange: (selected: string[]) => void }) {
  const [codeCopied, setCodeCopied] = useState(false);
  const offer = carDiffuserOffer(handle, price);
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText("NEWYEAR2027");
      setCodeCopied(true);
    } catch {
      toast.error("Couldn't copy the code. Enter NEWYEAR2027 in Razorpay checkout.");
    }
  };
  if (!offer) return null;
  return (
    <section aria-labelledby="car-offer-title" className={`rounded-xl border border-primary/40 bg-gradient-to-br from-primary/10 to-card p-5 sm:p-8 ${className}`}>
      <div className={lifestyleImage ? "grid items-center gap-6 md:grid-cols-2" : ""}>
      {lifestyleImage && <figure className="overflow-hidden rounded-lg border border-primary/20 bg-background">
        <img src={diffuserInteriorAsset.url} alt="Bazuki car aroma diffuser in a car interior — Make every journey feel fresh" width={769} height={961} fetchPriority="high" decoding="async" className="h-auto w-full" />
      </figure>}
      <div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">New year. Fresh drive.</p>
      <h2 id="car-offer-title" className="mt-3 font-display text-2xl sm:text-3xl">20% off + a complimentary fragrance kit</h2>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-muted-foreground line-through" aria-label={`Regular price ${money(price, currency)}`}>{money(price, currency)}</span>
        <span className="text-3xl font-semibold text-primary">{money(offer.afterCode, currency)}</span>
        <span className="text-sm">after applying the code</span>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">Save {money(offer.saving, currency)} on the car diffuser. Inclusive of GST; shipping calculated at checkout.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <code className="rounded-md border border-dashed border-primary/50 px-4 py-2 text-lg font-semibold tracking-wider text-primary">NEWYEAR2027</code>
        <Button variant="outline" onClick={copyCode} aria-label="Copy NEWYEAR2027 coupon code"><Copy className="mr-2 h-4 w-4" aria-hidden />Copy code</Button>
        <span role="status" className="text-sm text-primary">{codeCopied ? "Code copied" : ""}</span>
      </div>
      <p className="mt-3 text-sm">Apply this code in Razorpay checkout. Discount applies only to the car diffuser, not additional paid oils.</p>
      </div>
      </div>
      <div className="mt-6 border-t border-primary/20 pt-5">
        <h3 className="flex items-center gap-2 font-semibold"><Gift className="h-5 w-5 text-primary" aria-hidden />Complimentary five-fragrance kit</h3>
        <p className="mt-2 text-sm text-muted-foreground">Choose any five different fragrances for your complimentary kit. The original five are selected below — swap them to make your own combo.</p>
        <figure className="mt-4 overflow-hidden rounded-lg border border-primary/20">
          <img
            src={fragranceKitAsset.url}
            alt="Complimentary Bazuki fragrance kit with Musk, Aurora, Atlanta, Palladium and Oud, five 15 ml bottles with their box"
            width={1043}
            height={768}
            loading="lazy"
            decoding="async"
            className="h-auto w-full"
          />
          <figcaption className="bg-background/50 px-4 py-3 text-sm text-primary">Kit shown for illustration · Your bottles match your selected fragrances</figcaption>
        </figure>
        <fieldset className="mt-5" aria-describedby="kit-selection-status">
          <legend className="font-semibold">Choose your five fragrances</legend>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {KIT_FRAGRANCES.map((name) => {
              const checked = selectedFragrances.includes(name);
              const disabled = !checked && selectedFragrances.length >= 5;
              return (
                <label key={name} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${checked ? "border-primary bg-primary/10" : "border-border bg-background/50"} ${disabled ? "opacity-50" : ""}`}>
                  <input type="checkbox" checked={checked} disabled={disabled} onChange={() => onFragrancesChange(toggleKitFragrance(selectedFragrances, name))} className="h-4 w-4 shrink-0 accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
                  {name}
                </label>
              );
            })}
          </div>
          <p id="kit-selection-status" role="status" className="mt-3 text-sm text-primary">{selectedFragrances.length} of 5 selected{selectedFragrances.length === 5 ? " — deselect one to swap a fragrance." : " — choose five to add your diffuser to cart."}</p>
        </fieldset>
        <p className="mt-3 text-sm text-muted-foreground">15 ml each · 5 bottles · 75 ml total</p>
      </div>
    </section>
  );
}
