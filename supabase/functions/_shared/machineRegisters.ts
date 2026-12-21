// PLC register format shared by the command sender, the feedback receiver and the dashboard.
// Pump slot NN is the pump's position (1–15); pNN_w = ml to dispense, pNN_r = read-back register.
export const MACHINE_SERIAL_ID = '1130-4484-50CC-8EBE';
export const SLAVE_ID = '12';
export const SLAVE_NAME = 'perfume2';
export const PUMP_SLOTS = 15;
export const MIN_PRODUCTION_RECIPE = 11;
export const MAX_PRODUCTION_RECIPE = 99999;

export const slotKey = (position: number) => `p${String(position).padStart(2, '0')}`;

export type RegisterBlock = Record<string, string | number>;

export const isFiveDigitRecipe = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{5}$/.test(v);

export const isProductionRecipe = (v: unknown): v is string =>
  isFiveDigitRecipe(v) && Number(v) >= MIN_PRODUCTION_RECIPE && Number(v) <= MAX_PRODUCTION_RECIPE;

export const isMaintenanceRecipe = (v: unknown): v is string =>
  isFiveDigitRecipe(v) && Number(v) < MIN_PRODUCTION_RECIPE;

export function extractRecipe(obj: unknown): string | null {
  if (!obj || typeof obj !== 'object') return null;
  const o = obj as Record<string, unknown>;
  if (typeof o.Recipe === 'string') return o.Recipe;
  const reg = Array.isArray(o.registers) ? (o.registers[0] as Record<string, unknown> | undefined) : undefined;
  if (reg && typeof reg.Recipe === 'string') return reg.Recipe;
  if (typeof o.recipe_code === 'string') return o.recipe_code;
  return null;
}

export function buildRegisterPayload(
  perPump: { position: number; ml: number }[],
  nowSeconds: number,
  recipe: string,
): RegisterBlock[] {
  if (!isProductionRecipe(recipe)) {
    throw new Error(`Invalid production Recipe "${String(recipe)}": must be 00011–99999`);
  }
  const reg: RegisterBlock = {
    SerialID: MACHINE_SERIAL_ID, slaveID: SLAVE_ID, slavename: SLAVE_NAME,
    status: 'current', timestamp: nowSeconds, Recipe: recipe,
  };
  for (let i = 1; i <= PUMP_SLOTS; i++) { reg[`${slotKey(i)}_r`] = 0; reg[`${slotKey(i)}_w`] = 0; }
  for (const p of perPump) {
    if (!Number.isInteger(p.position) || p.position < 1 || p.position > PUMP_SLOTS) {
      throw new Error(`Pump position ${p.position} is outside 1–${PUMP_SLOTS}`);
    }
    const k = `${slotKey(p.position)}_w`;
    reg[k] = +(Number(reg[k]) + p.ml).toFixed(2);
  }
  return [reg];
}

function slots(obj: unknown, suffix: 'r' | 'w', keep: (v: unknown) => boolean): number[] {
  if (!obj || typeof obj !== 'object') return [];
  const out: number[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const m = k.match(/^p(\d{2})_([rw])$/);
    if (m && m[2] === suffix && keep(v)) out.push(Number(m[1]));
  }
  return out.sort((a, b) => a - b);
}

/** Pump slots the machine confirmed with pNN_r: "success". */
export const confirmedPumps = (reply: unknown) =>
  slots(reply, 'r', (v) => String(v).toLowerCase() === 'success');

/** Pump slots a sent register block asked to dispense (pNN_w > 0). */
export const writtenPumps = (block: unknown) => slots(block, 'w', (v) => Number(v) > 0);

/** Pump slots of a logged outgoing message, in the register format or the older pumps[] one. */
export function sentPumps(logged: any): number[] {
  const block = Array.isArray(logged?.registers) ? logged.registers[0] : null;
  if (block) return writtenPumps(block);
  if (!Array.isArray(logged?.pumps)) return [];
  return logged.pumps
    .map((p: any) => Number(String(p?.pump ?? '').match(/(\d+)$/)?.[1]))
    .filter((n: number) => Number.isInteger(n) && n > 0)
    .sort((a: number, b: number) => a - b);
}
