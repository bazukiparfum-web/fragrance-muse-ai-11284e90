import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import bottle480 from "@/assets/hero-signature-essence-480.webp.asset.json";
import bottle720 from "@/assets/hero-signature-essence-720.webp.asset.json";
import bottle1080 from "@/assets/hero-signature-essence-1080.webp.asset.json";
import bottleJpg from "@/assets/hero-signature-essence-1024.jpg.asset.json";
import BazukiLabel from "@/components/hero/BazukiLabel";
import { trackCta } from "@/lib/trackCta";

// Tiny inline blurred preview (LQIP) — renders instantly, zero extra request
const LQIP =
  "data:image/jpeg;base64,/9j//gAQTGF2YzYyLjExLjEwMAD/2wBDAAgEBAQEBAUFBQUFBQYGBgYGBgYGBgYGBgYHBwcICAgHBwcGBgcHCAgICAkJCQgICAgJCQoKCgwMCwsODg4RERT/xAB7AAADAQEBAQAAAAAAAAAAAAAEAwEGAgUHAQADAQEAAAAAAAAAAAAAAAADAAIBBBAAAAUCBQIEBwEAAAAAAAAAAQIRAAMEEhMFIVEiMRQywZHCcXIHBlJh0WIRAAICAgIDAAMBAAAAAAAAAAEAERIDAgQTUTEhgWFBFP/AABEIACQAGAMBEgACEgADEgD/2gAMAwEAAhEDEQA/APgcQDJKQn5GKX1FGXklEWrnATJwOUddP29ktYtLl2Sh5Wc4dZDoan6d4GTlrrg1lw/H/i7dmT/cEk1EFCI8AlXxaKlu7lN06eQlsXh/3Z4mp9eHDHUpzF2EQ9BZec0RaObinIxumrDJay6UL3yUPFzHNrJWZDNhSG+Yvm0ZbIUhhUUUQe4TEuYjBZ5mtqtcrUnX5+31ZquMZARFv9z57ODt8fEItypcO7yd+z+xKemOsyFpi6PQmrx92e9I2iI9IWeTYpyfE3k0ZicpzBaKoIsOYzC5SCXq4etRt+GuMCNfqMBjB0FxjkqlIBVZ3dRbbiCm2n8a3t9vLjPVjmahpomEeouNkqoACv8A/9k=";

const BOTTLES = [
  { line1: "Timeless", line2: "Harmony", name: "Timeless Harmony", variant: "left" as const },
  { line1: "Signature", line2: "Essence", name: "Signature Essence", variant: "center" as const },
  { line1: "Modern", line2: "Classic", name: "Modern Classic", variant: "right" as const },
];

const BOTTLE_SRCSET = [
  `${bottle480.url} 480w`,
  `${bottle720.url} 720w`,
  `${bottle1080.url} 1080w`,
].join(", ");

const BOTTLE_SIZES = "(max-width: 600px) 220px, (max-width: 959px) 260px, (max-width: 1279px) 220px, 280px";

const Hero = () => {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    if (el.complete && el.naturalWidth > 0) {
      setLoaded(true);
      return;
    }
    const onLoad = () => setLoaded(true);
    el.addEventListener("load", onLoad);
    return () => el.removeEventListener("load", onLoad);
  }, []);

  return (
    <section className="hero-section" aria-label="Bazuki signature fragrance campaign">
      <div className="hero-content">
        <div className="hero-copy">
          <p className="hero-eyebrow">India's First AI Perfume Machine</p>
          <h1 className="hero-headline">
            <span>Your Custom Fragrance,</span>
            <span className="it">Crafted by AI</span>
          </h1>
          <p className="hero-subtext">Find your signature scent with AI, then personalise it before you order.</p>
          <div className="hero-cta-row">
            <div className="hero-cta-primary-wrap">
              <Link to="/shop/quiz" className="hero-cta-primary hero-quiz-desktop" onClick={() => trackCta("hero_quiz_desktop")}>
                Take the Quiz <ArrowRight size={16} strokeWidth={2} />
              </Link>
              <Link to="/shop/quiz" className="hero-cta-primary hero-quiz-mobile" onClick={() => trackCta("hero_quiz_mobile")}>
                Take the Quiz <ArrowRight size={16} strokeWidth={2} />
              </Link>
              <p className="quiz-reassurance">Starts at ₹700 · Free delivery · Tweak before you order</p>
            </div>
            <Link to="/collection" className="hero-cta-secondary">Browse the Library <ArrowRight size={14} /></Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="bottles-row">
            {BOTTLES.map((b) => {
              const isCenter = b.variant === "center";
              return (
                <div key={b.name} className={`bottle-card ${isCenter ? "center" : `side ${b.variant}`}`}>
                  {isCenter && <div className="best-match-badge">✦ AI Crafted · Unique Formula</div>}
                  <div className="bottle-img-wrap">
                    <div className={`bottle-skeleton ${loaded ? "is-hidden" : ""}`} style={{ backgroundImage: `url('${LQIP}')` }} aria-hidden />
                    <img src={bottleJpg.url} srcSet={BOTTLE_SRCSET} sizes={BOTTLE_SIZES}
                      width={1024} height={1536} alt={`${b.name} Bazuki fragrance bottle`}
                      className={`bottle-photo ${loaded ? "is-loaded" : ""}`}
                      loading={isCenter ? "eager" : "lazy"}
                      {...{ fetchpriority: isCenter ? "high" : "auto" }} decoding="async"
                      ref={isCenter ? imgRef : undefined} onLoad={() => setLoaded(true)} />
                    <div className="label-wrap"><BazukiLabel line1={b.line1} line2={b.line2} /></div>
                  </div>
                  <div className={`bottle-name-tag ${isCenter ? "center" : ""}`}>{b.name}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div className="scroll-hint" aria-hidden="true"><span>SCROLL TO EXPLORE</span><span>↓</span></div>
    </section>
  );
};

export default Hero;
