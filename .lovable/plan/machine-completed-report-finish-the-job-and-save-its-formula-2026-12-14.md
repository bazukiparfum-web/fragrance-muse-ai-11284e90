# Machine "completed" report: finish the job and save its formula

When the machine sends a success report on `vishvam/perfume/data`:

## 1. Production Queue
- The job's status changes to **Completed** and it leaves the Pending / In progress tabs, showing only under the **Completed** tab (with its finish time).
- The page refreshes by itself when the report arrives, without clicking anything.

## 2. Formula Library (/admin/formulas)
- The job's formula (fragrance code, notes and their amounts, bottle size) is saved to the Formula Library.
- If that fragrance code is already in the library, it is kept as it is and not duplicated.
- The library keeps every formula; nothing there is removed automatically.

## 3. 500-row limit on the Production Queue
- The Production Queue keeps at most 500 jobs.
- When a new job pushes it over 500, the oldest **completed** jobs are removed first. Pending and In progress jobs are never removed.
- Their formulas stay safe in the Formula Library, and the machine history stays on the Machine page.
- The Production Queue page will show up to 500 jobs instead of the current 100.

## Not included now
Failure reports keep working as they do today (the job is marked Failed). We'll handle other errors later.

## Technical details
- `machine-feedback`: after flipping an `in_progress` job to `completed`, upsert into `machine_formulas` keyed on `fragrance_code` (insert only if missing; `notes_formula` = job.formula, `total_volume_ml` from size, `saved_scent_id` from the job).
- Migration: trigger `AFTER INSERT` on `production_queue` deleting `completed` rows beyond the newest 500 total rows (oldest `completed_at` first); also run it once on completion. No polling/cron.
- `AdminProductionQueue.tsx`: `.limit(500)`; existing realtime subscription already reloads on updates.
- Test: small check that the 500 rule deletes only completed rows.
