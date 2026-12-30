// Public "How You Compare" statistics must never describe a small group:
// a figure built from a handful of answers is those customers' answers.
export const MIN_SECTION = 20; // answers a chart needs before it is shown
export const MIN_GROUP = 10; // people a single bar or slice needs
const STEP = 5; // published counts are rounded so one new answer is not visible

const TRAITS = ['talkative', 'reserved', 'quiet', 'shy', 'rude', 'quarrels', 'forgiving', 'trusting'];
const HUES: Array<[string, number, number]> = [
  ['Red', 0, 30], ['Orange', 30, 60], ['Yellow', 60, 90], ['Green', 90, 150],
  ['Blue', 150, 250], ['Purple', 250, 320], ['Pink', 320, 360],
];

type Answers = Record<string, unknown> | null | undefined;
const roundTo = (n: number, step: number) => Math.round(n / step) * step;
const label = (v: unknown) => (typeof v === 'string' && v.length > 0 && v.length <= 40 ? v : null);
const score = (v: unknown) => (typeof v === 'number' && v >= 0 && v <= 100 ? v : null);

/** Groups large enough to publish, with rounded counts. */
export function safeGroups(counts: Record<string, number>) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  if (total < MIN_SECTION) return [];
  return Object.entries(counts)
    .filter(([, c]) => c >= MIN_GROUP)
    .map(([name, c]) => ({ name, count: roundTo(c, STEP), percentage: Math.round((c / total) * 100) }));
}

function tally(all: Answers[], key: string) {
  const counts: Record<string, number> = {};
  for (const a of all) {
    const v = label(a?.[key]);
    if (v) counts[v] = (counts[v] || 0) + 1;
  }
  return safeGroups(counts);
}

export function buildQuizAnalytics(all: Answers[], own: Answers) {
  const ownTraits = (own?.personalityTraits ?? {}) as Record<string, unknown>;
  const personalityTraits = TRAITS.flatMap((trait) => {
    const values = all
      .map((a) => score((a?.personalityTraits as Record<string, unknown> | undefined)?.[trait]))
      .filter((v): v is number => v !== null);
    if (values.length < MIN_SECTION) return [];
    const average = values.reduce((a, b) => a + b, 0) / values.length;
    return [{
      trait: trait.charAt(0).toUpperCase() + trait.slice(1),
      average: parseFloat(average.toFixed(1)),
      yourValue: score(ownTraits[trait]) ?? 5,
    }];
  });

  const hueCounts: Record<string, number> = {};
  for (const a of all) {
    const hue = a?.colorHue;
    if (typeof hue !== 'number') continue;
    const range = HUES.find(([, min, max]) => hue >= min && hue < max);
    if (range) hueCounts[range[0]] = (hueCounts[range[0]] || 0) + 1;
  }

  return {
    personalityTraits,
    colorDistribution: safeGroups(hueCounts).map(({ name, count, percentage }) => ({ hue: name, count, percentage })),
    demographics: {
      ageRanges: tally(all, 'ageRange').map(({ name, count }) => ({ range: name, count })),
      genders: tally(all, 'gender').map(({ name, count }) => ({ gender: name, count })),
      settings: tally(all, 'setting').map(({ name, count }) => ({ setting: name, count })),
    },
    totalResponses: all.length < MIN_SECTION ? 0 : Math.floor(all.length / 10) * 10,
  };
}
