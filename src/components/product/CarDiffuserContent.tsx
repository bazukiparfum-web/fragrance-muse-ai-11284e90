import { Battery, Waves, ScanLine, Maximize, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import clean from '@/assets/bazuki-diffuser-clean.webp.asset.json';
import car from '@/assets/bazuki-diffuser-car.webp.asset.json';
import desk from '@/assets/bazuki-diffuser-desk.webp.asset.json';
import bedside from '@/assets/bazuki-diffuser-bedside.webp.asset.json';
import drive from '@/assets/bazuki-diffuser-drive.webp.asset.json';
import controls from '@/assets/bazuki-diffuser-controls.webp.asset.json';
import kit from '@/assets/bazuki-diffuser-fragrance-kit.png.asset.json';

export const CAR_DIFFUSER_GALLERY = [
  { node: { url: clean.url, altText: 'Bazuki car diffuser — exact gunmetal product with floating lid and controls' } },
  { node: { url: car.url, altText: 'Bazuki diffuser in a parked car with a fictional passenger at dusk' } },
  { node: { url: desk.url, altText: 'Bazuki diffuser on a work desk beside coffee and car keys' } },
  { node: { url: bedside.url, altText: 'Bazuki diffuser on a warmly lit bedside table' } },
];

// Independent switches for the two seasonal content sections, not checkout rules.
export const CAR_DIFFUSER_CONTENT_SETTINGS = { showKit: true, showClosingOffer: true };

const features = [
  { icon: Battery, text: '14 hrs battery' },
  { icon: Waves, text: '3 scent levels' },
  { icon: ScanLine, text: 'Motion sensor' },
  { icon: Maximize, text: 'Covers up to 25 m²' },
];
const rows = [
  { title: 'Fits your drive', text: 'A compact, portable diffuser designed for your car. The gunmetal finish and floating disc lid bring a considered detail to your interior.', image: drive, alt: 'Close-up of the exact Bazuki diffuser in a car cup holder' },
  { title: 'Your scent, your strength', text: 'Three scent-intensity levels let you choose the strength that suits your space. A discreet control bar keeps the design simple.', image: controls, alt: 'Detail of the original diffuser control bar, floating lid and LED dots' },
  { title: 'Quiet and rechargeable', text: 'Super-silent operation and a built-in rechargeable battery, with up to 14 hours of battery life. From your drive to your desk, take your fragrance with you.', image: desk, alt: 'Bazuki diffuser beside coffee and car keys on a dark desk' },
];

export default function CarDiffuserContent({ price, afterCode, selectedFragrances, onOrder }: {
  price: string; afterCode: string; selectedFragrances: string[]; onOrder: () => void;
}) {
  const faqs = [
    ['How long does the battery last?', 'The built-in rechargeable battery offers up to 14 hours of battery life.'],
    ['Can I adjust the scent strength?', 'Yes. The diffuser has three scent-intensity levels.'],
    ['What area does it cover?', 'Coverage is up to 25 m².'],
    ['When will my order ship?', 'The current Shipping tab states dispatch within 2–4 business days via Delhivery / Shiprocket. This is dispatch time, not a guaranteed delivery date.'],
    ['What is the returns window?', 'The site lists a 7-day returns window. Eligibility and conditions are subject to the store’s returns policy.'],
    ...(CAR_DIFFUSER_CONTENT_SETTINGS.showKit ? [['What is in the complimentary kit?', `Choose five different fragrances from the options above. Each bottle contains 15 ml — 75 ml in total. Your current selection: ${selectedFragrances.join(', ')}.`]] : []),
    ...(CAR_DIFFUSER_CONTENT_SETTINGS.showClosingOffer ? [['How do I apply NEWYEAR2027?', 'Enter NEWYEAR2027 at checkout for 20% off the car diffuser. The discounted price is shown here for reference; apply the code at checkout.']] : []),
  ];
  return (
    <section aria-label="Explore the car diffuser" className="mt-16 space-y-14 md:space-y-20 text-cream">
      <div className="overflow-hidden rounded-2xl border border-gold/20 bg-background">
        <img src={car.url} alt="Original Bazuki diffuser composited into a parked premium car with a fictional Indian passenger" width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full object-cover" />
        <div className="p-6 md:p-10">
          <p className="mb-3 text-xs uppercase tracking-[0.24em] text-gold">Bazuki 360° Aromas</p>
          <h2 className="font-display text-3xl md:text-5xl">Make every journey <span className="text-gold">feel fresh</span></h2>
          <p className="mt-4 max-w-xl text-cream-muted">A little calm. Your favourite fragrance. A diffuser made to move with you.</p>
          <Button className="mt-6" onClick={onOrder}>Order now <ArrowUp className="ml-2 h-4 w-4" /></Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6 border-y border-gold/20 py-8 md:grid-cols-4">
        {features.map(({ icon: Icon, text }) => <div key={text} className="text-center"><Icon strokeWidth={1.25} className="mx-auto mb-3 h-8 w-8 text-gold" /><p className="text-sm">{text}</p></div>)}
      </div>
      {rows.map((row, i) => <div key={row.title} className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
        <img src={row.image.url} alt={row.alt} width={i === 0 ? 900 : i === 1 ? 1200 : 1536} height={i === 0 ? 1100 : i === 1 ? 756 : 1024} loading="lazy" className={`w-full rounded-xl object-cover ${i === 0 ? 'aspect-[4/5]' : 'aspect-[3/2]'} ${i % 2 ? 'md:order-2' : ''}`} />
        <div className="py-4"><p className="mb-3 text-xs tracking-[0.2em] text-gold">0{i + 1}</p><h2 className="font-display text-3xl md:text-4xl">{row.title}</h2><p className="mt-4 max-w-md leading-relaxed text-cream-muted">{row.text}</p></div>
      </div>)}
      <div><h2 className="mb-6 font-display text-3xl md:text-4xl">Not only for your car</h2><div className="grid gap-5 md:grid-cols-3">{[{ image: car, title: 'Car' }, { image: desk, title: 'Work desk' }, { image: bedside, title: 'Bedside table' }].map(({ image, title }) => <figure key={title} className="overflow-hidden rounded-xl border border-gold/20"><img src={image.url} alt={`Bazuki diffuser — ${title.toLowerCase()} setting`} width={1536} height={1024} loading="lazy" className="aspect-[3/2] w-full object-cover" /><figcaption className="p-4 font-display text-xl">{title}</figcaption></figure>)}</div></div>
      {CAR_DIFFUSER_CONTENT_SETTINGS.showKit && <div className="grid items-center gap-8 rounded-2xl border border-gold/20 p-6 md:grid-cols-2 md:p-10"><img src={kit.url} alt="The supplied Bazuki complimentary five-fragrance kit" width={1024} height={1024} loading="lazy" className="aspect-square w-full rounded-xl object-contain" /><div><p className="text-xs uppercase tracking-[0.2em] text-gold">Included with your diffuser</p><h2 className="mt-3 font-display text-3xl">Free 5-fragrance kit</h2><p className="mt-4 leading-relaxed text-cream-muted">Five different fragrances. 15 ml each. Choose your combination from the fragrance options above.</p><p className="mt-4 text-sm text-gold">Your selection: {selectedFragrances.join(' · ')}</p><Button variant="outline" className="mt-5" onClick={onOrder}>Choose your fragrances</Button></div></div>}
      <div className="max-w-3xl"><h2 className="mb-6 font-display text-3xl">Specifications</h2><table className="w-full text-sm"><caption className="sr-only">Car diffuser specifications</caption><tbody>{[['Bottle capacity', '15 ml'], ['Battery life', 'Up to 14 hours'], ['Coverage', 'Up to 25 m²'], ['Scent levels', '3'], ['Motion sensor', 'Yes'], ['Rechargeable', 'Yes'], ['Consumption', '0.3–0.8 g per hour']].map(([label, value]) => <tr key={label} className="border-b border-gold/15"><th scope="row" className="py-4 text-left font-normal text-cream-muted">{label}</th><td className="py-4 text-right">{value}</td></tr>)}</tbody></table></div>
      <div className="max-w-3xl"><h2 className="mb-5 font-display text-3xl">Good to know</h2><Accordion type="single" collapsible>{faqs.map(([question, answer], i) => <AccordionItem value={`faq-${i}`} key={question} className="border-gold/20"><AccordionTrigger className="text-left">{question}</AccordionTrigger><AccordionContent className="leading-relaxed text-cream-muted">{answer}</AccordionContent></AccordionItem>)}</Accordion></div>
      {CAR_DIFFUSER_CONTENT_SETTINGS.showClosingOffer && <div className="rounded-2xl border border-gold/30 bg-primary/5 p-6 md:p-10"><div className="grid items-center gap-8 md:grid-cols-2"><div className="grid grid-cols-2 gap-3"><img src={clean.url} alt="Bazuki car diffuser" width={900} height={1000} loading="lazy" className="w-full rounded-xl" /><img src={kit.url} alt="Complimentary five-fragrance kit supplied by Bazuki" width={1024} height={1024} loading="lazy" className="aspect-square w-full self-center rounded-xl object-contain" /></div><div><p className="text-xs uppercase tracking-[0.2em] text-gold">Your next journey starts here</p><h2 className="mt-3 font-display text-3xl md:text-4xl">20% off with code NEWYEAR2027</h2><p className="mt-5 font-display text-3xl text-gold">{afterCode} <span className="ml-2 text-lg text-cream-muted line-through">{price}</span></p><p className="mt-2 text-sm text-cream-muted">After applying the code at checkout. GST included.</p><Button className="mt-6" onClick={onOrder}>Order now</Button></div></div></div>}
    </section>
  );
}