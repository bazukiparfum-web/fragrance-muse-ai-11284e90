import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { buildBreadcrumbs } from "@/lib/breadcrumbs";

const breadcrumbs = buildBreadcrumbs([
  { name: "Home", path: "/" },
  { name: "Legal", path: "/legal/privacy" },
  { name: "Privacy", path: "/legal/privacy" },
]);

const Privacy = () => (
  <div className="min-h-screen">
    <JsonLd id="breadcrumbs-privacy" data={breadcrumbs} />
    <Header />
    <main className="pt-24 pb-20 container mx-auto px-4 max-w-3xl">
      <h1 className="font-serif text-4xl md:text-5xl font-bold mb-8">Privacy Policy</h1>
      <div className="prose prose-invert max-w-none space-y-6 text-foreground/80">
        <p><strong>Last updated:</strong> {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-foreground mt-8 mb-3">1. Information We Collect</h2>
          <p>We collect information you provide directly when you create an account, take our fragrance quiz, place an order, or contact us. This includes your name, email, phone number, shipping address, payment details (processed securely by our payment partner), and quiz responses.</p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-foreground mt-8 mb-3">2. How We Use Your Information</h2>
          <p>We use your information to fulfil orders, generate personalized fragrance recommendations, process payments, send order updates, respond to enquiries, and (with consent) share marketing communications.</p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-foreground mt-8 mb-3">3. Sharing</h2>
          <p>We do not sell your personal data. We share information with service providers necessary to operate our business — payment processors, shipping partners, and our backend infrastructure provider — under strict confidentiality. Where advertising measurement is permitted (see below), we also share limited browsing and shopping activity with Meta.</p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-foreground mt-8 mb-3">4. Cookies, Analytics and Advertising</h2>
          <p><strong>Necessary.</strong> Our site keeps your cart, sign-in and checkout working, and our hosting provider sets one strictly necessary cookie. We count visits without identifying you.</p>
          <p><strong>Analytics (Lovable).</strong> With your permission, we also measure clicks on the site so we can improve it.</p>
          <p><strong>Advertising (Meta).</strong> With your permission, we use the Meta Pixel, which sets cookies and sends Meta the pages you view, the products you view or add to your cart, their price and currency, and when you start checkout. Meta uses this to measure the results of our Facebook and Instagram advertising, improve how our ads are delivered, and show our ads to people who visited our site. Orders are completed on our Shopify checkout, which may report completed purchases to Meta according to the privacy settings of that checkout.</p>
          <p><strong>Your choice.</strong> In the European Economic Area, the United Kingdom, Switzerland and Canada, and wherever we cannot determine your location, analytics and advertising stay off until you accept them in our privacy choices banner. Elsewhere they are on unless you turn them off. If your browser sends a Global Privacy Control signal, we treat it as a refusal. You can change or withdraw your choice at any time using the <strong>Cookie settings</strong> link at the bottom of every page; a withdrawal applies immediately.</p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-foreground mt-8 mb-3">5. Your Rights</h2>
          <p>You may request access, correction, or deletion of your personal data at any time by emailing <a href="mailto:business@bazuki360aroma.com" className="text-luxury-gold hover:underline">business@bazuki360aroma.com</a>.</p>
        </section>

        <section>
          <h2 className="font-serif text-2xl font-semibold text-foreground mt-8 mb-3">6. Contact</h2>
          <p>Bazuki Perfumes, Ahmedabad, Gujarat, India · <a href="mailto:business@bazuki360aroma.com" className="text-luxury-gold hover:underline">business@bazuki360aroma.com</a></p>
        </section>
      </div>
    </main>
    <Footer />
  </div>
);

export default Privacy;
