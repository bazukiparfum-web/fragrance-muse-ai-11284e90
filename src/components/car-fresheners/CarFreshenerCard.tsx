import { Link } from "react-router-dom";
import { useState } from "react";
import { Loader2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import { calculateSavings, sizedImage } from "@/lib/carFreshenerShopping";
import type { CarFreshenerListItem } from "@/lib/carFreshenerCatalog";

export default function CarFreshenerCard({ item }: { item: CarFreshenerListItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const isLoading = useCartStore((s) => s.isLoading);
  const [status, setStatus] = useState<"idle" | "adding" | "error">("idle");
  const [selectedId, setSelectedId] = useState<string>();
  const variants = item.shopify?.node.variants.edges.map(({ node }) => node) ?? [];
  const variant = variants.find((v) => v.id === selectedId) ?? variants.find((v) => v.id === item.variantId) ?? variants[0];
  const canBuy = !!variant?.availableForSale;
  const price = Number(variant?.price.amount ?? item.price);
  const compareAt = variant?.compareAtPrice?.currencyCode === variant?.price.currencyCode ? Number(variant.compareAtPrice.amount) : undefined;
  const savings = calculateSavings(price, compareAt);
  const title = item.name.replace(/^Bazuki\s+/i, "").replace(/\s+Car (?:Perfume|Freshener)$/i, "");
  const detailHref = `/shop/car-fresheners/${item.handle}`;
  const money = (amount: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: variant?.price.currencyCode ?? item.currency, maximumFractionDigits: 0 }).format(amount);
  const handleAdd = async () => {
    if (!canBuy || !item.shopify || !variant || status === "adding") return;
    setStatus("adding");
    try {
      const ok = await addItem({ product: item.shopify, variantId: variant.id, variantTitle: variant.title, price: variant.price, quantity: 1, selectedOptions: variant.selectedOptions ?? [] });
      setStatus(ok ? "idle" : "error");
      if (ok) openDrawer();
    } catch { setStatus("error"); }
  };
  return <article aria-label={item.name} className="min-w-0 flex flex-col overflow-hidden rounded-xl border border-gold/15 bg-bz-secondary">
    <Link to={detailHref} aria-label={`View ${title} car perfume`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
      <div className="relative aspect-square bg-bz-secondary">
        {item.image ? <img src={sizedImage(item.image, 600)} alt={item.name} width={600} height={600} loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-sm text-cream-muted">Photo coming soon</span>}
        {savings !== null && <span className="absolute left-2 top-2 rounded bg-bz-primary px-2 py-1 text-xs text-gold">{savings}% off</span>}
      </div>
    </Link>
    <div className="flex flex-1 flex-col p-3 sm:p-5">
      <p className="text-gold text-[10px] uppercase tracking-widest mb-2">Hanging car perfume</p>
      <Link to={detailHref} className="text-cream hover:text-gold"><h3 className="font-cormorant text-2xl leading-tight break-words">{title}</h3></Link>
      {item.notes.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{item.notes.map((note) => <span key={note} className="rounded-full border border-gold/20 px-2 py-1 text-xs text-cream-muted">{note}</span>)}</div>}
      {variants.length > 1 && <fieldset className="mt-4"><legend className="text-xs text-cream-muted mb-2">Bottle colour</legend><div className="flex flex-wrap gap-1.5">{variants.map((v) => <button type="button" key={v.id} aria-label={`${title}: ${v.title}${v.availableForSale ? "" : " sold out"}`} aria-pressed={variant?.id === v.id} onClick={() => { setSelectedId(v.id); setStatus("idle"); }} className={`min-h-11 px-2 sm:px-3 rounded-md border text-xs ${variant?.id === v.id ? "border-gold text-gold bg-gold/10" : "border-gold/20 text-cream-muted"}`}>
        {v.title}{!v.availableForSale && <span className="block text-[10px]">Sold out</span>}
      </button>)}</div></fieldset>}
      <div className="mt-auto pt-4"><div className="flex flex-wrap items-baseline gap-2 mb-3"><span className="text-xl text-cream">{money(price)}</span>{savings !== null && <span className="text-xs text-cream-muted"><span className="sr-only">MRP </span><s>{money(compareAt!)}</s></span>}</div>
        <p className="text-xs text-cream-muted mb-3">Inclusive of GST</p>
        <Button className="w-full min-h-11 gap-1.5 text-xs sm:text-sm" onClick={handleAdd} disabled={!canBuy || isLoading} aria-label={canBuy ? `Add ${title} ${variant?.title} to cart` : `${title} ${variant?.title} sold out`}>
          {status === "adding" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ShoppingBag className="h-4 w-4" aria-hidden />}
          {!canBuy ? "Sold out" : status === "adding" ? "Adding…" : status === "error" ? "Retry" : "Add to cart"}
        </Button>{status === "error" && <p role="alert" className="text-xs text-cream-muted mt-2">Couldn't add this item. Please try again.</p>}
      </div>
    </div>
  </article>;
}
