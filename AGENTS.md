# Architecture rules

- Keep MQTT topic configuration in `supabase/functions/_shared/mqttTopics.ts`, shared by the command sender and dashboard, so command and feedback directions stay consistent.
- MQTT command functions connect only for the request lifetime; machine completion arrives over HTTPS at the `machine-feedback` function (HMI POST or HiveMQ webhook bridge), which only moves jobs that are `in_progress`.
- Production queue completion side effects (Formula Library insert, 500-row cap trimming oldest completed jobs) live in the `production_queue_after_change` DB trigger so every completion path behaves the same.
- Production job `recipe_code` values are assigned sequentially (`00011`–`99999`; `00000`–`00010` reserved for PLC maintenance) by the `production_queue_assign_recipe` DB trigger backed by `production_recipe_counter` and `production_recipe_allocations`, and `machine-feedback` matches replies by `Recipe` plus confirmed pumps.- Razorpay Magic Checkout rules (CORS allow-list, cart mapping, signature check, payment verdict) live in `supabase/functions/_shared/magicCheckout.ts` with no Deno/npm imports, so `src/lib/magicCheckout.test.ts` can test them with Vitest.
- The freshener checkout pause flag lives in `supabase/functions/_shared/storeMode.ts` and `src/config/storeMode.ts` re-exports it, so the cart and the Magic Checkout backend cannot disagree.
- Managed HTTP schedules authenticate with the generated `_shared/cron-auth.ts` helper; never substitute public keys, so scheduled email triggers remain private.

- Custom ads reporting uses the runtime-neutral rules in `supabase/functions/_shared/adsDashboard.ts` and a server-authorized Meta gateway function; the cache is server-only so private reports never rely on a browser guard.
