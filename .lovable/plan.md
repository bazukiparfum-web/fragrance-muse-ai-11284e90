# Switch machine messages to the 15-pump register format

## What changes for you

1. When you start a job, the machine receives the new format: one fixed block with the machine serial, slave details, a timestamp, and 15 pump pairs (`p01_r`/`p01_w` to `p15_r`/`p15_w`). No fragrance names are sent.
2. Each `pNN_w` holds the amount that pump must dispense, in ml. Pumps not used in the job stay at 0. Every `pNN_r` is sent as 0.
3. The pump number comes from the pump's position on the Ingredients page (position 1 = `p01`, the solvent pump at position 11 = `p11`). Positions 12 to 15 are sent as 0 until pumps are added there.
4. When the machine replies with `writestatus: "success"`, the matching job moves to Completed and its formula is saved to the Formula Library, as it does today.
5. The Machine page keeps showing the pump table with note names, ml, percentage and run time for each job, and shows which pumps the machine confirmed.

## How a reply is matched to a job

The machine reply carries no job number, so the webtool works it out:

- It looks at jobs that are In progress, newest sent first.
- It picks the newest one whose pumps are exactly the pumps the machine confirmed (for example p01, p02, p07, p11).
- If no In progress job matches, nothing is changed and the reply is logged on the Machine page as "Unmatched machine report".

There are 17 test jobs In progress right now. Two of them with the same pumps would look identical to the machine reply, so the newest one sent wins. On the real machine, running one job at a time avoids this.

## Not included

- Failure or abort replies: any reply without `writestatus: "success"` is only logged, no job changes (error handling is for later, as you said).
- Broker username and password for EMQX: still the old ones. Sending will fail until the new ones are saved in Secrets.
- The quantity of a job is not in the new format; one message is sent per job, as today.

## Technical details

Files:

- `supabase/functions/_shared/machineRegisters.ts` (new): constants `MACHINE_SERIAL_ID = "1130-4484-50CC-8EBE"`, `SLAVE_ID = "12"`, `SLAVE_NAME = "perfume"`, `PUMP_SLOTS = 15`; `buildRegisterPayload(perPump, nowSeconds)` returns `[{ SerialID, slaveID, slavename, status: "current", timestamp, p01_r: 0, p01_w: <ml>, ... p15_w }]`; `confirmedPumps(reply)` returns the sorted slot numbers whose `pNN_r === "success"`; `slotKey(position)`. A pump with position outside 1 to 15 makes the job fail to send with a clear error instead of being dropped silently.
- `supabase/functions/admin-manage-production/index.ts`: `publishJobs` publishes `buildRegisterPayload(plan.perPump, ...)` to `MQTT_PUBLISH_TOPIC`. The `machine_messages` row stores `{ registers: <sent payload>, size, quantity, total_ml, total_seconds, pumps: [...] }` so the dashboard keeps its detail; what goes over MQTT is only the register array.
- `supabase/functions/machine-feedback/index.ts`: new body schema: `writestatus` string, `slavename` optional, `pNN_r` keys via passthrough; also accepts the EMQX wrapper `{ payload: <object or JSON string> }`. Keeps the `x-machine-api-key` check. On `writestatus === "success"`: load ok outgoing `machine_messages` rows (newest first) joined to `in_progress` jobs, pick the first whose non-zero `pNN_w` set equals `confirmedPumps(reply)`, update it with the existing guarded `.eq('status','in_progress')` write. The existing DB trigger then adds the formula and trims the queue. Always insert a `machine_messages` feedback row (job id or null, `ok`, `error`). Returns `{ success, updated, job_id }`; 200 even when unmatched so the broker does not retry forever.
- `src/pages/admin/AdminMachine.tsx`: outgoing cards read `payload.pumps` as today (old rows still render); feedback cards list confirmed pumps from `pNN_r` keys, with note names looked up from the matched job's sent message; unmatched reports get their own badge.
- `src/lib/machineRegisters.test.ts` (new): the Rose/Bergamot/Lavender/solvent example produces `p01_w 3.15, p02_w 1.98, p07_w 3.87, p11_w 21`, all other `_w` and every `_r` at 0, 30 pump keys in total; `confirmedPumps` on the sample reply returns `[1, 2, 7, 11]`.
- Memory `integration/machine-mqtt-topics.md`: replace the note-name wording with the `pNN_r`/`pNN_w` register format and the matching rule.

Deploy both functions, then test: start one pending job, check the logged register payload, POST the sample success reply to `machine-feedback`, and confirm the job is Completed, in the Formula Library, and shown on the Machine page.

## Assumption to confirm

`pNN_w` values are sent in ml with 2 decimals (as in the example you approved). If the PLC expects seconds or another unit, say so and only the number written changes.
