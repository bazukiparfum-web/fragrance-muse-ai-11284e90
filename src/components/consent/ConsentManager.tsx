import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Choice, type Purpose } from "@/lib/consent";
import { trackPageView } from "@/lib/metaPixel";

const PURPOSES: Purpose[] = ["analytics", "advertising"];
const POLICY_PATH = "/legal/privacy";
const OPEN_EVENT = "open-cookie-settings";
/** Bump when the banner's wording or choices change, so saved records name what was shown. */
const NOTICE_VERSION = "2026-12-29";
const RECORD_KEY = "cookie_consent_record";

const ROWS: Array<{ purpose: Purpose; title: string; text: string }> = [
  { purpose: "analytics", title: "Analytics, provided by Lovable", text: "Measures clicks so we can improve the site." },
  { purpose: "advertising", title: "Advertising, provided by Meta", text: "Shares the pages you view and what you add to your cart, so we can measure and show our ads on Facebook and Instagram." },
];

const equalButton = "min-h-11 flex-1 rounded-md border border-gold/50 px-4 text-sm font-medium text-cream transition-colors hover:bg-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold";

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

function record(choices: Record<Purpose, Choice>) {
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify({ notice: NOTICE_VERSION, at: new Date().toISOString(), choices }));
  } catch { /* storage unavailable: the choice still applies for this visit */ }
}

export default function ConsentManager() {
  const { pathname } = useLocation();
  const [asking, setAsking] = useState(false);
  const [settings, setSettings] = useState(false);
  const [switches, setSwitches] = useState<Record<Purpose, boolean>>({ analytics: false, advertising: false });
  const panelRef = useRef<HTMLDivElement>(null);
  const gpc = (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
  const onPolicy = pathname === POLICY_PATH;
  const open = asking || settings;
  const modal = open && !(onPolicy && asking && !settings);

  useEffect(() => {
    let live = true;
    const check = () => void needsAnswer(PURPOSES).then((needed) => { if (live) setAsking(needed); });
    check();
    const stop = onConsentChange(check);
    return () => { live = false; stop(); };
  }, []);

  useEffect(() => {
    const show = () => {
      setSwitches({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" });
      setSettings(true);
    };
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  // Page views are sent only where advertising measurement is permitted; never from admin screens.
  useEffect(() => {
    if (!pathname.startsWith("/admin")) trackPageView();
  }, [pathname]);

  // Block the page behind the dialog, and keep focus inside it.
  useEffect(() => {
    if (!modal) return;
    const root = document.getElementById("root");
    const previousOverflow = document.body.style.overflow;
    root?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("button, a, [tabindex]")?.focus();
    return () => {
      root?.removeAttribute("inert");
      document.body.style.overflow = previousOverflow;
    };
  }, [modal, settings]);

  // On the policy page the banner is a plain panel that must not cover the end of the policy.
  useEffect(() => {
    if (!open || modal) return;
    const panel = panelRef.current;
    if (!panel) return;
    const pad = () => { document.body.style.paddingBottom = `${panel.offsetHeight}px`; };
    pad();
    const observer = new ResizeObserver(pad);
    observer.observe(panel);
    return () => { observer.disconnect(); document.body.style.paddingBottom = ""; };
  }, [open, modal]);

  const save = (choices: Record<Purpose, Choice>) => {
    saveChoices(choices);
    record(choices);
    setSettings(false);
    setAsking(false);
  };
  const all = (choice: Choice) => save({ analytics: choice, advertising: choice });

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && settings && !asking) setSettings(false);
    if (event.key !== "Tab" || !modal) return;
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? []);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const body = settings ? (
    <>
      <h2 id="cookie-title" className="font-cormorant text-2xl text-cream">Cookie settings</h2>
      {gpc && <p className="mt-3 text-sm text-cream-muted">Your browser's privacy signal applies, so these stay off.</p>}
      <ul className="mt-4 space-y-4">
        <li className="flex items-start justify-between gap-4">
          <div><p className="text-sm font-medium text-cream">Necessary</p><p className="text-xs text-cream-muted mt-1">Keeps the site, your cart and checkout working. We count visits without identifying you.</p></div>
          <span className="text-xs text-gold whitespace-nowrap pt-0.5">Always on</span>
        </li>
        {ROWS.map(({ purpose, title, text }) => (
          <li key={purpose} className="flex items-start justify-between gap-4">
            <div><p id={`cookie-${purpose}`} className="text-sm font-medium text-cream">{title}</p><p className="text-xs text-cream-muted mt-1">{text}</p></div>
            <Switch aria-labelledby={`cookie-${purpose}`} disabled={gpc} checked={!gpc && switches[purpose]} onCheckedChange={(on) => setSwitches((current) => ({ ...current, [purpose]: on }))} />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className={equalButton} onClick={() => save({ analytics: switches.analytics ? "granted" : "denied", advertising: switches.advertising ? "granted" : "denied" })}>Save choices</button>
        {!asking && <button type="button" className="min-h-11 px-3 text-sm text-cream-muted underline underline-offset-4 hover:text-cream" onClick={() => setSettings(false)}>Cancel</button>}
      </div>
    </>
  ) : (
    <>
      <h2 id="cookie-title" className="font-cormorant text-2xl text-cream">Your privacy choices</h2>
      <p className="mt-3 text-sm leading-relaxed text-cream-muted">
        We count visits without identifying you. If you accept, we also measure clicks, and share the pages you view and what you add to your cart with our advertising partner, which uses cookies. This helps us improve the site and measure our advertising. Read our <Link to={POLICY_PATH} className="text-gold underline underline-offset-4">privacy policy</Link>.
      </p>
      <div className="mt-5 flex gap-3">
        <button type="button" className={equalButton} onClick={() => all("denied")}>Reject all</button>
        <button type="button" className={equalButton} onClick={() => all("granted")}>Accept all</button>
      </div>
      <button type="button" className="mt-3 min-h-11 w-full text-sm text-cream-muted underline underline-offset-4 hover:text-cream" onClick={() => { setSwitches({ analytics: readChoice("analytics") === "granted", advertising: readChoice("advertising") === "granted" }); setSettings(true); }}>Cookie settings</button>
    </>
  );

  return (
    <>
      <div className="bg-bz-primary px-4 pt-3 pb-24 md:pb-4 text-center">
        <button type="button" onClick={openCookieSettings} className="min-h-11 px-3 text-xs text-cream-muted underline underline-offset-4 hover:text-gold">Cookie settings</button>
      </div>
      {open && createPortal(
        modal ? (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4">
            <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="cookie-title" onKeyDown={onKeyDown} className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-gold/25 bg-bz-secondary p-6">{body}</div>
          </div>
        ) : (
          <div ref={panelRef} role="region" aria-labelledby="cookie-title" className="fixed inset-x-0 bottom-0 z-[10000] border-t border-gold/25 bg-bz-secondary p-5">
            <div className="mx-auto max-w-2xl">{body}</div>
          </div>
        ),
        document.body,
      )}
    </>
  );
}
