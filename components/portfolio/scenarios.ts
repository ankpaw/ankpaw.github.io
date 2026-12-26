// Small deterministic teaching models. These are fictional inputs, not production telemetry.
export function capacity(workers: number, requests: number) {
  const seconds = Math.ceil(requests / workers) * 10;
  const cost = workers * 2;
  return { seconds, cost, pass: seconds <= 30 && cost <= 8 };
}
export function approval(check: boolean, reviewed: number, latest: number) {
  const stale = reviewed !== latest;
  return { stale, blocked: check && stale, pass: check && !stale };
}
export const funds = [
  ["Atlas", 20, true],
  ["Pine", 1, false],
  ["Cedar", -6, true],
  ["Birch", 2, false],
  ["Elm", -2, false],
  ["Ash", 4, true],
] as const;
export function inspectFunds(tolerance: number) {
  const rows = funds.map(([name, delta, exception]) => ({
    name,
    delta,
    exception,
    flagged: Math.abs(delta) > tolerance,
  }));
  const misses = rows.filter((r) => !r.flagged && r.exception).length;
  const noise = rows.filter((r) => r.flagged && !r.exception).length;
  return { rows, misses, noise, pass: !misses && !noise };
}
