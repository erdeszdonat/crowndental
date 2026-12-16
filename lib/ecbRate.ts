import { parseEuroRate } from './euroEstimate';

// Only today's or a recent published fixing is useful over weekends and holidays.
export function readDailyEuroRate(xml: string, now = Date.now()) {
  const block = /<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]\s*>([\s\S]*?)<\/Cube>/.exec(xml);
  if (!block) return null;
  const huf = /<Cube\s+currency=['"]HUF['"]\s+rate=['"](\d+(?:\.\d+)?)['"]\s*\/>/.exec(block[2]);
  const rate = parseEuroRate({ source: 'ECB', date: block[1], hufPerEur: Number(huf?.[1]) });
  if (!rate) return null;
  const ageDays = Math.floor((now - Date.parse(rate.date)) / 86400000);
  return ageDays >= 0 && ageDays <= 7 ? rate : null;
}
