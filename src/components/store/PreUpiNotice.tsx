import { PRE_UPI_MODE, PRE_UPI_NOTICE } from "@/config/storeMode";
import { useNotifyStore } from "@/stores/notifyStore";

export default function PreUpiNotice({ className = "" }: { className?: string }) {
  const openNotify = useNotifyStore((s) => s.openNotify);
  if (!PRE_UPI_MODE) return null;
  return (
    <aside role="note" aria-label="Payment notice" className={`border-y border-gold/25 bg-bz-secondary ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs sm:text-sm text-cream">
        <p>{PRE_UPI_NOTICE}</p>
        <button type="button" onClick={openNotify} className="min-h-11 sm:min-h-0 px-1 text-gold underline underline-offset-4 hover:text-cream transition-colors">
          Notify me
        </button>
      </div>
    </aside>
  );
}
