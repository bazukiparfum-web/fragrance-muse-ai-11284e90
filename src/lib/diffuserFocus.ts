/** Ad landing links add `only=1` so visitors see just the advertised diffuser. */
export function shownDiffusers<T extends { node: { handle: string } }>(all: T[], handle: string | null, only: boolean): T[] {
  if (!only || !handle) return all;
  const match = all.filter((d) => d.node.handle === handle);
  return match.length ? match : all;
}
