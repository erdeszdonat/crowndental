import { readDailyEuroRate } from '@/lib/ecbRate';

export async function GET() {
  try {
    const response = await fetch('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml', {
      next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000), redirect: 'error',
    });
    const rate = response.ok && readDailyEuroRate(await response.text());
    if (rate) return Response.json(rate, { headers: { 'Cache-Control': 'public, max-age=300, s-maxage=1800' } });
  } catch { /* The HUF price list works independently of the ECB feed. */ }
  return Response.json({ error: 'rate_unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
