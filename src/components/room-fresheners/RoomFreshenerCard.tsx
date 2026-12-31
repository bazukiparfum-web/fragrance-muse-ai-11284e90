import { useState } from "react";
import { PRE_UPI_MODE } from "@/config/storeMode";
import { Link } from "react-router-dom";
import { Loader2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/stores/cartStore";
import type { ShopifyProduct } from "@/lib/shopify";

export default function RoomFreshenerCard({ product, detailed = false }: { product: ShopifyProduct; detailed?: boolean }) {
  const { node } = product;
  const variants = node.variants.edges.map(({ node }) => node);
  const [selectedId, setSelectedId] = useState<string>();
  const variant = variants.find((v) => v.id === selectedId) ?? variants.find((v) => v.availableForSale) ?? variants[0];
  const [status, setStatus] = useState<"idle" | "adding" | "error">("idle");
  const [imageIndex, setImageIndex] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const image = node.images.edges[imageIndex]?.node;
  const href = `/shop/room-fresheners/${node.handle}`;
  const title = node.title.replace(/\s*Room Freshener\s*\(200\s*ml Spray\)\s*$/i, "");
  const price = variant?.price ?? node.priceRange.minVariantPrice;
  const formattedPrice = new Intl.NumberFormat("en-IN", { style: "currency", currency: price.currencyCode, maximumFractionDigits: 0 }).format(Number(price.amount));
  const imageContent = <div className="aspect-square overflow-hidden rounded-t-xl bg-bz-secondary flex items-center justify-center">
    {image ? <img src={image.url} alt={image.altText || node.title} width={600} height={600} loading={detailed ? "eager" : "lazy"} className="h-full w-full object-contain" /> : <span className="text-sm text-cream-muted">Photo coming soon</span>}
  </div>;

  const handleAdd = async () => {
    if (!variant?.availableForSale || status === "adding") return;
    setStatus("adding");
    try {
      const ok = await addItem({ product, variantId: variant.id, variantTitle: variant.title, price: variant.price, quantity: 1, selectedOptions: variant.selectedOptions ?? [] });
      setStatus(ok ? "idle" : "error");
      if (ok) openDrawer();
    } catch { setStatus("error"); }
  };

  return <article aria-label={node.title} className={`min-w-0 overflow-hidden rounded-xl border border-gold/15 bg-bz-secondary ${detailed ? "grid md:grid-cols-2 gap-6 md:gap-12" : "flex flex-col"}`}>
    <div>
      {detailed ? imageContent : <Link to={href} aria-label={`View ${title} room freshener`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{imageContent}</Link>}
      {detailed && node.images.edges.length > 1 && <div className="flex gap-2 overflow-x-auto p-4">{node.images.edges.map(({ node: photo }, i) => <button key={photo.url} onClick={() => setImageIndex(i)} aria-label={`View photo ${i + 1}`} aria-pressed={i === imageIndex} className={`h-16 w-16 shrink-0 rounded border ${i === imageIndex ? "border-gold" : "border-gold/20"}`}><img src={photo.url} alt="" className="h-full w-full object-contain" /></button>)}</div>}
    </div>
    <div className={`flex flex-1 flex-col ${detailed ? "p-6 md:py-10 md:pr-10" : "p-3 sm:p-5"}`}>
      <p className="text-gold text-[10px] sm:text-xs uppercase tracking-widest mb-2">200 ml · Room spray</p>
      {detailed ? <h1 className="font-cormorant text-4xl md:text-5xl text-cream leading-tight">{title}</h1> : <Link to={href} className="hover:text-gold text-cream"><h3 className="font-cormorant text-xl sm:text-2xl leading-tight min-h-[2.5em] break-words">{title}</h3></Link>}
      {detailed && <p className="text-cream-muted mt-5 leading-relaxed">{node.description}</p>}
      {variants.length > 1 && <fieldset className="mt-4"><legend className="text-sm text-cream mb-2">Choose an option</legend><div className="flex flex-wrap gap-2">{variants.map((v) => <Button key={v.id} variant={variant?.id === v.id ? "default" : "outline"} aria-pressed={variant?.id === v.id} onClick={() => { setSelectedId(v.id); setStatus("idle"); }}>{v.title}{!v.availableForSale ? " · Sold out" : ""}</Button>)}</div></fieldset>}
      <div className="mt-auto pt-5">
        <p className="text-cream text-xl">{formattedPrice}</p>
        <p className="text-xs text-cream-muted mt-1 mb-3">Inclusive of GST</p>
        <Button className="w-full min-h-11 text-xs sm:text-sm gap-2" disabled={!variant?.availableForSale || status === "adding"} onClick={handleAdd} aria-label={variant?.availableForSale ? `Add ${title} to cart` : `${title} sold out`}>
          {status === "adding" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ShoppingBag className="h-4 w-4" aria-hidden />}
          {!variant?.availableForSale ? "Sold out" : status === "adding" ? "Adding…" : status === "error" ? "Retry add to cart" : "Add to cart"}
        </Button>
        {status === "error" && <p role="alert" className="text-sm text-cream-muted mt-2">Could not add this item. Please try again.</p>}
        {detailed && <p className="text-xs text-cream-muted mt-4">{PRE_UPI_MODE ? "Checkout opens when UPI and Card payments are live." : "Shipping calculated at checkout."}</p>}
      </div>
    </div>
  </article>;
}
