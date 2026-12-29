import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import RoomFreshenerCard from "@/components/room-fresheners/RoomFreshenerCard";
import { fetchRoomFreshener } from "@/lib/roomFresheners";
import { useSEO } from "@/hooks/useSEO";
import { trackViewContent } from "@/lib/metaPixel";
import PreUpiNotice from "@/components/store/PreUpiNotice";

export default function RoomFreshenerDetail() {
  const { handle = "" } = useParams();
  const { data: product, isLoading, isError, refetch } = useQuery({ queryKey: ["room-freshener", handle], queryFn: () => fetchRoomFreshener(handle) });
  useSEO({ title: product ? `${product.node.title} | Bazuki` : "Room Freshener | Bazuki", description: product?.node.description || "Explore Bazuki 200 ml room freshener sprays.", type: "product", image: product?.node.images.edges[0]?.node.url });
  useEffect(() => {
    const variant = product?.node.variants.edges.find(({ node }) => node.availableForSale)?.node ?? product?.node.variants.edges[0]?.node;
    if (!product || !variant) return;
    trackViewContent({ variantId: variant.id, title: product.node.title, amount: variant.price.amount, currencyCode: variant.price.currencyCode, quantity: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.node.id]);
  return <div className="min-h-screen bg-bz-primary text-cream"><Header /><div className="pt-20 md:pt-28"><PreUpiNotice /></div><main className="container mx-auto px-4 sm:px-6 pt-6 md:pt-8 pb-16">
    <Link to="/shop/room-fresheners" className="inline-block text-gold mb-6 py-2">← Room Fresheners</Link>
    {isLoading ? <p role="status" className="py-16">Loading room freshener…</p> : isError ? <div role="alert"><p>We couldn't load this room freshener.</p><Button onClick={() => refetch()} className="mt-4">Try again</Button></div> : product ? <RoomFreshenerCard key={product.node.id} product={product} detailed /> : <h1 className="font-cormorant text-3xl">Room freshener not found</h1>}
  </main><Footer /></div>;
}
