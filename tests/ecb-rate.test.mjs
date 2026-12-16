import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(file, imports = {}, globals = {}) {
  const exports = {};
  const code = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(code, { exports, require: name => imports[name], Date, AbortSignal, Response, ...globals });
  return exports;
}
const ecb = load('lib/ecbRate.ts', { './euroEstimate': load('lib/euroEstimate.ts') });
const feed = (date, rate) => `<Cube><Cube time='${date}'>
<Cube currency='USD' rate='1.3'/>
<Cube currency='HUF' rate='${rate}'/>
</Cube></Cube>`;
test('only dated, recent, positive ECB HUF quotes qualify for conversion', () => {
  const now = Date.parse('2026-03-03T08:30:00Z');
  const read = xml => ecb.readDailyEuroRate(xml, now);
  assert.equal(read(feed('2026-02-27','371.22')).hufPerEur,371.22);
  assert.equal(read(feed('2026-03-02','372.50').replaceAll("'",'"')).date,'2026-03-02');
  for (const xml of [feed('2026-02-23','371'),feed('2026-02-29','371'),feed('2026-03-04','371'),
    feed('2026-03-03','NaN'),feed('2026-03-03','0'),feed('2026-03-03','-12'),feed('2026-03-03','370').replace('HUF','EUR'), '<html/>']) {
    assert.equal(read(xml),null);
  }
});
test('only the fixed ECB endpoint is fetched and a failure never yields a made-up rate', async () => {
  const date = new Date().toISOString().slice(0,10);
  const run = fetch => load('app/api/exchange-rate/route.ts', { '@/lib/ecbRate': ecb }, {fetch}).GET();
  const response = await run(async (url, opts) => {
    assert.equal(url,'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml');
    assert.equal(opts.redirect,'error');
    return new Response(feed(date,'370.50'));
  });
  assert.deepEqual(await response.json(),{date,source:'ECB',hufPerEur:370.5});
  for (const f of [async () => { throw Error('timeout'); }, async () => new Response('bad'), async () => new Response('',{status:500})]) {
    const res = await run(f);
    assert.equal(res.status,503);
    assert.equal(res.headers.get('cache-control'),'no-store');
  }
});
