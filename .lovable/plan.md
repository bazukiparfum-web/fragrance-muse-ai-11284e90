# Five-digit production job codes and PLC Recipe matching

## Agreed behaviour
- Every production job receives a unique sequential five-digit Code: `00011`, `00012`, `00013`, continuing through `99999`, including repeat orders of the same fragrance.
- Reserve `00000` through `00010` exclusively for PLC maintenance; never allocate them to production jobs.
- Resending the same job keeps its Code. Requeuing creates a new job with a new Code.
- The command includes `"Recipe": "12345"`; leading zeros are preserved. All other machine parameters and both MQTT topics remain unchanged.
- The PLC returns the same Recipe alongside `writestatus` and pump confirmations. Replies identify jobs by Recipe, not by choosing the newest job with similar pumps.

## Confirmed current state
- `production_queue` has a fragrance code but no separate Recipe column. The queue’s Code column currently displays the fragrance code and links to its Formula Library entry.
- The outgoing register builder has the hardware fields and 15 read/write pump pairs, but no Recipe.
- The receiver currently selects an in-progress job by matching its sent pump set to the reply.
- The completion trigger copies the fragrance formula into `machine_formulas` and trims the queue. These existing behaviours will remain intact.

## Implementation order
1. Add durable job Code allocation in Lovable Cloud. Backfill existing queue jobs in creation order (with job UUID as the tie-breaker) and assign the next Code automatically to every new job, regardless of which path creates it.
2. Display the five-digit number in the Production Queue Code column and job details; allow searching by it. Retain the existing fragrance identifier for Formula Library linking and formula identity.
3. Add Recipe to the outgoing command and its logged register block. Reject sending if a job lacks a valid assigned Code; never invent a new Code on resend.
4. Validate Recipe in incoming replies and locate the corresponding job directly. Only complete an in-progress job when `writestatus` is success and its confirmed pumps match a successfully logged command for that job and Recipe.
5. Show Recipe on the Machine dashboard and include it in search. Log unmatched, missing, malformed, or inconsistent reports without completing another job. Repeated success replies must not repeat completion side effects.
6. Deploy the changed functions and run automated and admin-page checks. Verify one controlled completion reaches the Completed queue view and retains the Formula Library hand-off.

## Technical details
- Keep `fragrance_code` unchanged. Add `production_queue.recipe_code` as a five-character digit-only string.
- Use a private allocation ledger that permanently reserves each Code against a job UUID. Queue trimming must not release a Code: a delayed PLC reply must never identify a newer job. Restrict ledger access to trusted server operations.
- Allocate the next number atomically using a locked persistent counter and uniqueness enforcement. Increment the counter in the same transaction as the job allocation so rolled-back inserts do not consume a number. A creation trigger covers Shopify orders, dummy jobs, requeues, and other inserts; concurrent attempts must not share a Code. Keep assigned Codes immutable.
- Start at 11 and increment by one for each committed job allocation, formatting as five digits. Stop with a clear error after `99999`, when all 99,989 production codes are allocated. Never reset, wrap around, or generate numbers randomly. Do not silently reuse numbers or accept six-digit codes.
- Extend the shared register builder and reply validation to require exactly five digits for Recipe. Production commands must use `00011`–`99999`; maintenance replies using `00000`–`00010` must never complete a production job. Preserve the raw/wrapped reply formats, authentication, and existing pump amounts.
- Match by Recipe first, then cross-check pumps using a successful outgoing message for that same job and Recipe. Do not fall back to pump-only matching when Recipe is absent or unknown.
- Keep the existing completion trigger, Formula Library fragrance identity, queue retention policy, and MQTT transport unchanged. EMQX API credentials and the broker connection remain a separate pending task; this plan does not replace or expose credentials.

## Checks
- Verify `00000`–`00010` are never allocated or used to complete production jobs. Preserve leading zeros for `00011` and `00017`, allow `99999`, and test consecutive allocation (`00011`, `00012`, `00013`), rollback without consuming a number, concurrent inserts without duplicates, and exhaustion of the 99,989 production codes.
- Repeat orders get distinct Codes; resends keep the same Code; queue deletion does not make a Code reusable.
- Commands retain all 30 pump registers and existing hardware fields with only Recipe added.
- Two active jobs with identical pump sets are distinguished by Recipe. Unknown Recipe, mismatched pumps, non-in-progress jobs, and duplicate replies cannot complete a different job.
- Confirm admin display/search, existing formula links, completion logging, and Formula Library hand-off.
- A live broker send is checked only once working EMQX credentials are available; otherwise report that check as blocked, separately from local command-format and receiver checks.

## Outside this change
- Broader PLC failure/abort handling remains deferred.
- No fragrance renaming, Formula Library renumbering, broker migration, or customer-delivery changes.
