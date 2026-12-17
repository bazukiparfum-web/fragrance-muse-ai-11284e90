import { describe, expect, it } from 'vitest';
import { buildRegisterPayload, confirmedPumps, sentPumps } from '../../supabase/functions/_shared/machineRegisters';

const plan = [
  { position: 1, ml: 3.15 }, { position: 2, ml: 1.98 },
  { position: 7, ml: 3.87 }, { position: 11, ml: 21 },
];

describe('machine 15-pump register format', () => {
  it('writes ml into pNN_w by pump position and leaves the rest at 0', () => {
    const out = buildRegisterPayload(plan, 1765961640);
    expect(out).toHaveLength(1);
    const b = out[0];
    expect(b).toMatchObject({
      SerialID: '1130-4484-50CC-8EBE', slaveID: '12', slavename: 'perfume', status: 'current',
      timestamp: 1765961640, p01_w: 3.15, p02_w: 1.98, p07_w: 3.87, p11_w: 21,
    });
    const pumpKeys = Object.keys(b).filter((k) => /^p\d{2}_[rw]$/.test(k));
    expect(pumpKeys).toHaveLength(30);
    expect(pumpKeys.filter((k) => k.endsWith('_r')).every((k) => b[k] === 0)).toBe(true);
    expect(pumpKeys.filter((k) => k.endsWith('_w') && b[k] !== 0)).toEqual(['p01_w', 'p02_w', 'p07_w', 'p11_w']);
    expect(Object.keys(b).some((k) => /rose|bergamot|lavender/i.test(k))).toBe(false);
  });

  it('refuses a pump outside the 15 slots', () => {
    expect(() => buildRegisterPayload([{ position: 16, ml: 1 }], 0)).toThrow();
  });

  it('reads the confirmed pumps from a success reply and matches them to what was sent', () => {
    const reply = { p01_r: 'success', p02_r: 'success', p07_r: 'success', p11_r: 'success', slavename: 'perfume', writestatus: 'success' };
    expect(confirmedPumps(reply)).toEqual([1, 2, 7, 11]);
    expect(sentPumps({ registers: buildRegisterPayload(plan, 0) })).toEqual([1, 2, 7, 11]);
    expect(sentPumps({ pumps: [{ pump: 'PUMP-01' }, { pump: 'PUMP-11' }] })).toEqual([1, 11]);
  });
});
