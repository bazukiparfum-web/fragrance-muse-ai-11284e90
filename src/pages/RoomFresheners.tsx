import { useQuery } from "@tanstack/react-query";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import RoomFreshenerCard from "@/components/room-fresheners/RoomFreshenerCard";
import { fetchRoomFresheners } from "@/lib/roomFresheners";
import { useSEO } from "@/hooks/useSEO";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbs } from "@/lib/breadcrumbs";
import PreUpiNotice from "@/components/store/PreUpiNotice";

export default function RoomFresheners() {
  const { data: products = [], isLoading, isError, refetch } = useQuery({ queryKey: ["room-fresheners"], queryFn: fetchRoomFresheners });
  useSEO({ title: "Room Fresheners — 200 ml Sprays | Bazuki", description: "Shop Bazuki room fresheners in 200 ml spray bottles. Explore Aqua Mist, Lavender, Rose, Smoky Vanilla and more, with prices and availability from Shopify.", image: products[0]?.node.images.edges[0]?.node.url });
  return <div className="min-h-screen bg-bz-primary text-cream">
    <Header />
    <JsonLd id="room-freshener-breadcrumbs" data={buildBreadcrumbs([{ name: "Home", path: "/" }, { name: "Room Fresheners", path: "/shop/room-fresheners" }])} />
    <main className="pt-20 md:pt-28 pb-16">
      <PreUpiNotice />
      <section className="container mx-auto px-4 sm:px-6 pt-8 pb-10 md:py-14 text-center border-b border-gold/15">
        <p className="text-gold text-xs uppercase tracking-[0.25em] mb-4">Fragrance for your space</p>
        <h1 className="font-cormorant text-4xl md:text-6xl leading-tight">Room Fresheners</h1>
        <p className="text-cream-muted text-base md:text-lg max-w-xl mx-auto mt-4 leading-relaxed">Find a fresh favourite for your space. Explore our collection of 200 ml room sprays.</p>
        <p className="text-gold mt-4 text-sm">200 ml spray bottles · ₹299 each</p>
      </section>
      <section aria-labelledby="room-collection-heading" className="container mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6"><h2 id="room-collection-heading" className="font-cormorant text-2xl md:text-3xl">Choose your room freshener</h2>{!isLoading && !isError && <p className="text-sm text-cream-muted">{products.length} products</p>}</div>
        {isLoading ? <div role="status" aria-label="Loading room fresheners"><span className="sr-only">Loading room fresheners</span><div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">{Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[3/4] rounded-xl bg-bz-secondary animate-pulse motion-reduce:animate-none" />)}</div></div> : isError ? <div role="alert" className="text-center py-12"><p>We couldn't load the room fresheners. Please try again.</p><Button onClick={() => refetch()} className="mt-4">Try again</Button></div> : products.length === 0 ? <p className="text-center text-cream-muted py-12">No products found</p> : <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">{products.map((product) => <RoomFreshenerCard key={product.node.id} product={product} />)}</div>}
      </section>
    </main><Footer />
  </div>;
}
