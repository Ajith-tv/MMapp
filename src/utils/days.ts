import { Day } from '../components/DayStrip';

const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function prettyToday(): string {
  const d = new Date();
  const month = d.toLocaleString('en-US', { month: 'short' });
  return `Today ${d.getDate()} ${month}.`;
}

/** A strip of `count` days starting `back` days before today. */
export function weekStrip(back = 0, count = 7, eventKeys: Set<string> = new Set(), bdayKeys: Set<string> = new Set()): Day[] {
  const out: Day[] = [];
  const base = new Date();
  base.setDate(base.getDate() - back);
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    out.push({
      key,
      label: DOW[d.getDay()],
      num: String(d.getDate()),
      event: eventKeys.has(key),
      birthday: bdayKeys.has(key),
    });
  }
  return out;
}
