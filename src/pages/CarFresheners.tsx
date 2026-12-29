import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { ShoppingBag, Palette, Tag } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import CarFreshenerCard from "@/components/car-fresheners/CarFreshenerCard";
import { fetchCarFreshenerCatalog } from "@/lib/carFreshenerCatalog";
import { SCENT_FILTERS, sizedImage, type ScentFilter } from "@/lib/carFreshenerShopping";
import { useCartStore } from "@/stores/cartStore";
import { useSEO } from "@/hooks/useSEO";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbs } from "@/lib/breadcrumbs";
import PreUpiNotice from "@/components/store/PreUpiNotice";
import { PRE_UPI_MODE } from "@/config/storeMode";

const FAQS = [
  { q: "Can I choose a Black or White bottle?", a: "Yes. Select a bottle colour on the product card before adding it to your cart. Unavailable colours are marked Sold out. Your selected colour is shown in the cart." },
  { q: "How much does shipping cost?", a: PRE_UPI_MODE ? "Checkout is not open yet. Once UPI and Card payments are live, shipping will be calculated at checkout from your delivery address." : "Shipping is calculated at Shopify checkout using your delivery address. Check the final total before placing your order." },
  PRE_UPI_MODE ? { q: "Can I order right now?", a: "Not yet. UPI and Card payments are opening soon, and we do not take COD orders. You can add scents and bottle colours to your cart, then tap Notify me when UPI is live and we will message you first." } : { q: "Can I order different scents together?", a: "Yes. Add each scent and bottle colour to the same cart. You can change quantities or remove items before checkout." },
  { q: "Where can I check product details?", a: "Open a product to see its Shopify description and available photos. For bottle specifications, care instructions or help choosing, contact us." },
];

export default function CarFreshenersPage() {
  const { data: items = [], isLoading, isError, refetch } = useQuery({ queryKey: ["car-fresheners"], queryFn: fetchCarFreshenerCatalog });
  const [params, setParams] = useSearchParams();
  const raw = params.get("family");
  const family: ScentFilter = SCENT_FILTERS.find((f) => f.toLowerCase() === raw) ?? "All";
  const visible = family === "All" ? items : items.filter((item) => item.families?.includes(family));
  const familiesAvailable = items.some((item) => item.families?.length);
  const buyable = items.flatMap((item) => item.shopify?.node.variants.edges.filter(({ node }) => node.availableForSale).map(({ node }) => ({ item, variant: node })) ?? []);
  const cheapest = buyable.reduce<typeof buyable[number] | undefined>((lowest, entry) => !lowest || Number(entry.variant.price.amount) < Number(lowest.variant.price.amount) ? entry : lowest, undefined);
  const hero = cheapest?.item ?? items[0];
  const money = (amount: number, currency = "INR") => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  const cartItems = useCartStore((s) => s.items);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const total = cartItems.reduce((sum, item) => sum + Number(item.price.amount) * item.quantity, 0);
  useSEO({ title: "Hanging Car Perfumes & Fresheners | Bazuki", description: "Shop Bazuki hanging car perfumes. Choose your scent and Black or White bottle, and compare live prices.", image: hero?.image });
  return <div className="min-h-screen bg-bz-primary text-cream">
    <Header /><JsonLd id="breadcrumbs-car-fresheners" data={buildBreadcrumbs([{ name: "Home", path: "/" }, { name: "Car Fresheners", path: "/shop/car-fresheners" }])} />
    <main className="pt-20 md:pt-28 pb-24">
      <PreUpiNotice />
      <section className="container mx-auto px-4 sm:px-6 py-6 md:py-12">
        <div className="grid grid-cols-[1.2fr_1fr] md:grid-cols-2 items-center gap-4 md:gap-12 max-w-5xl mx-auto">
          <div><p className="text-gold text-[10px] md:text-xs uppercase tracking-[0.18em] mb-3">A new scent for every drive</p><h1 className="font-cormorant text-3xl sm:text-4xl md:text-6xl leading-tight">Your car.<br />Your signature scent.</h1><p className="text-cream-muted text-sm md:text-lg mt-4">Choose a scent. Pick your bottle colour. Make it yours.</p>{cheapest && <p className="text-gold mt-4 text-base md:text-xl">From {money(Number(cheapest.variant.price.amount), cheapest.variant.price.currencyCode)}</p>}<Button asChild className="mt-5 min-h-11"><a href="#collection">Shop Now</a></Button></div>
          <div className="aspect-square rounded-xl overflow-hidden border border-gold/15 bg-bz-secondary">{hero?.image && <img src={sizedImage(hero.image, 800)} alt={hero.name} width={600} height={600} {...{ fetchpriority: "high" }} className="w-full h-full object-cover" />}</div>
        </div>
      </section>
      <section aria-label="Shopping essentials" className="border-y border-gold/15 bg-bz-secondary"><div className="container mx-auto px-4 sm:px-6 grid grid-cols-3 gap-3 py-5 text-center text-xs sm:text-sm">{[{ Icon: Palette, label: "Choose your colour" }, { Icon: ShoppingBag, label: "Mix your scents" }, { Icon: Tag, label: "Live Shopify prices" }].map(({ Icon, label }) => <div key={label} className="flex flex-col sm:flex-row items-center justify-center gap-2"><Icon className="w-4 h-4 text-gold" aria-hidden /><span>{label}</span></div>)}</div></section>
      <section id="collection" aria-labelledby="collection-title" className="container mx-auto px-4 sm:px-6 pt-8 md:pt-12 scroll-mt-24">
        <div className="flex flex-wrap justify-between items-baseline gap-3 mb-5"><h2 id="collection-title" className="font-cormorant text-3xl md:text-4xl">Find your favourite</h2>{!isLoading && !isError && <span className="text-cream-muted text-sm" aria-live="polite">{visible.length} scents</span>}</div>
        <div className="flex flex-wrap gap-2 mb-3" aria-label="Filter by scent family">{SCENT_FILTERS.map((f) => <Button key={f} variant={family === f ? "default" : "outline"} aria-pressed={family === f} disabled={f !== "All" && !items.some((item) => item.families?.includes(f))} className="min-h-11" onClick={() => setParams((previous) => { const next = new URLSearchParams(previous); if (f === "All") next.delete("family"); else next.set("family", f.toLowerCase()); return next; }, { preventScrollReset: true })}>{f}</Button>)}</div>
        {!isLoading && !familiesAvailable && <p className="text-xs text-cream-muted mb-6">Browse all scents below. Family filters will become available when scent families are added to the product details.</p>}
        {isLoading ? <div role="status" aria-label="Loading car perfumes" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] rounded-xl bg-bz-secondary animate-pulse motion-reduce:animate-none" />)}</div> : isError ? <div role="alert" className="py-12 text-center"><p>We couldn't load the car fresheners. Please try again.</p><Button onClick={() => refetch()} className="mt-4">Try again</Button></div> : visible.length === 0 ? <div className="py-12 text-center"><p>No products found</p>{family !== "All" && <Button className="mt-4" onClick={() => setParams((previous) => { const next = new URLSearchParams(previous); next.delete("family"); return next; })}>Show all scents</Button>}</div> : <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">{visible.map((item) => <CarFreshenerCard key={item.handle} item={item} />)}</div>}
      </section>
      <section className="container mx-auto px-4 sm:px-6 pt-14 max-w-3xl"><h2 className="font-cormorant text-3xl mb-6">Before you order</h2><Accordion type="single" collapsible>{FAQS.map(({ q, a }, i) => <AccordionItem key={q} value={String(i)} className="border-gold/15"><AccordionTrigger className="text-left text-cream hover:no-underline">{q}</AccordionTrigger><AccordionContent className="text-cream-muted leading-relaxed">{a}</AccordionContent></AccordionItem>)}</Accordion><p className="mt-6 text-sm text-cream-muted">Bulk or corporate enquiry? <Link to="/business#lead-form" className="text-gold underline underline-offset-4">Contact our team</Link></p></section>
    </main>
    {!isDrawerOpen && <aside aria-label="Mobile shopping bar" className="fixed bottom-0 inset-x-0 z-40 border-t border-gold/20 bg-bz-primary/95 backdrop-blur md:hidden px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"><div className="flex items-center justify-between gap-3"><div className="text-sm">{count > 0 ? <><p className="text-cream">{count} {count === 1 ? "item" : "items"} in your cart</p><p className="text-gold">{money(total, cartItems[0]?.price.currencyCode)}</p></> : cheapest ? <p className="text-gold">Starting at {money(Number(cheapest.variant.price.amount), cheapest.variant.price.currencyCode)}</p> : <p>Browse the collection</p>}</div><Button className="min-h-11" onClick={openDrawer}>View Cart{count > 0 ? ` (${count})` : ""}</Button></div></aside>}
    <Footer />
    <style>{`@media(max-width:767px){body:has([aria-label="Mobile shopping bar"]) .zuki-btn{bottom:calc(100px + env(safe-area-inset-bottom)) !important}body:has([aria-label="Mobile shopping bar"]) .zuki-notif{bottom:180px !important}}`}</style>
  </div>;
}
