import { describe, expect, it } from 'vitest';
import {
  buildRegisterPayload,
  confirmedPumps,
  extractRecipe,
  isFiveDigitRecipe,
  isMaintenanceRecipe,
  isProductionRecipe,
  sentPumps,
} from '../../supabase/functions/_shared/machineRegisters';

const plan = [
  { position: 1, ml: 3.15 }, { position: 2, ml: 1.98 },
  { position: 7, ml: 3.87 }, { position: 11, ml: 21 },
];

describe('machine 15-pump register format', () => {
  it('writes ml into pNN_w by pump position, adds Recipe with leading zeros, and leaves the rest at 0', () => {
    const out = buildRegisterPayload(plan, 1765961640, '00017');
    expect(out).toHaveLength(1);
    const b = out[0];
    expect(b).toMatchObject({
      SerialID: '1130-4484-50CC-8EBE', slaveID: '12', slavename: 'perfume2', status: 'current',
      timestamp: 1765961640, Recipe: '00017', p01_w: 3.15, p02_w: 1.98, p07_w: 3.87, p11_w: 21,
    });
    const pumpKeys = Object.keys(b).filter((k) => /^p\d{2}_[rw]$/.test(k));
    expect(pumpKeys).toHaveLength(30);
    expect(pumpKeys.filter((k) => k.endsWith('_r')).every((k) => b[k] === 0)).toBe(true);
    expect(pumpKeys.filter((k) => k.endsWith('_w') && b[k] !== 0)).toEqual(['p01_w', 'p02_w', 'p07_w', 'p11_w']);
    expect(Object.keys(b).some((k) => /rose|bergamot|lavender/i.test(k))).toBe(false);
  });

  it('reserves 00000–00010 for PLC maintenance and accepts 00011–99999 for production', () => {
    for (const m of ['00000', '00007', '00010']) {
      expect(isFiveDigitRecipe(m)).toBe(true);
      expect(isMaintenanceRecipe(m)).toBe(true);
      expect(isProductionRecipe(m)).toBe(false);
      expect(() => buildRegisterPayload(plan, 0, m)).toThrow();
    }
    for (const p of ['00011', '00017', '12345', '99999']) {
      expect(isFiveDigitRecipe(p)).toBe(true);
      expect(isMaintenanceRecipe(p)).toBe(false);
      expect(isProductionRecipe(p)).toBe(true);
      expect(buildRegisterPayload(plan, 0, p)[0].Recipe).toBe(p);
    }
    for (const bad of ['', '11', '100000', 'ABCDE', '0001a']) {
      expect(isFiveDigitRecipe(bad)).toBe(false);
      expect(isProductionRecipe(bad)).toBe(false);
      expect(() => buildRegisterPayload(plan, 0, bad)).toThrow();
    }
  });

  it('refuses a pump outside the 15 slots', () => {
    expect(() => buildRegisterPayload([{ position: 16, ml: 1 }], 0, '00011')).toThrow();
  });

  it('reads Recipe and confirmed pumps from a success reply and distinguishes identical pump sets', () => {
    const sentA = { registers: buildRegisterPayload(plan, 0, '00011') };
    const sentB = { registers: buildRegisterPayload(plan, 1, '00012') };
    const reply = { Recipe: '00011', p01_r: 'success', p02_r: 'success', p07_r: 'success', p11_r: 'success', slavename: 'perfume2', writestatus: 'success' };
    expect(extractRecipe(reply)).toBe('00011');
    expect(extractRecipe(sentA)).toBe('00011');
    expect(extractRecipe(sentB)).toBe('00012');
    expect(confirmedPumps(reply)).toEqual([1, 2, 7, 11]);
    expect(sentPumps(sentA)).toEqual([1, 2, 7, 11]);
    expect(sentPumps(sentB)).toEqual([1, 2, 7, 11]);
    expect(sentPumps({ pumps: [{ pump: 'PUMP-01' }, { pump: 'PUMP-11' }] })).toEqual([1, 11]);
  });
});
