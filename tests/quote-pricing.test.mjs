import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const read = file => fs.readFileSync(new URL('../' + file, import.meta.url), 'utf8');
function compile(source, imports = {}, globals = {}) {
  const compiled = { exports: {} };
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  vm.runInNewContext(code, { module: compiled, exports: compiled.exports, require: name => imports[name] ?? require(name), Request, Response, File, Buffer, console, ...globals });
  return compiled.exports;
}
const pricing = compile(read('lib/quotePricing.ts'));
const copy = compile(read('lib/quoteCopy.ts'));
// Competitor line prices are synthetic test data; only the supplied final total is a real requirement.
const fixture = JSON.parse(read('tests/fixtures/quote-example.json'));
const result = pricing.validateQuoteResult(fixture);
const home = read('app/[locale]/HomeClient.tsx');
const browser = compile(home.slice(home.indexOf('function isQuoteAnalysisResult'), home.indexOf('function createQuoteIdempotencyKey')).replace('function isQuoteAnalysisResult', 'export function isQuoteAnalysisResult'));
const pdf = compile(home.slice(home.indexOf('function escapePdfHtml'), home.indexOf('// ─── Original three-slide')).replace('function buildPDF', 'export function buildPDF'), {}, copy);
const comparison = compile(read('components/QuoteComparison.tsx'), { '@/lib/quoteCopy': copy }).default;
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

const surgicalFees = [
  ['simple-extraction', 'Foghúzás', 35000],
  ['simple-wisdom', 'Egyszerű bölcsességfog-eltávolítás', 55000],
];
const line = (priceListKey, quantity = 1) =>
  ({ name: priceListKey, quantity, priceListKey, competitorPrice: 400000 });
const calc = items => pricing.validateQuoteResult({ currency: 'HUF', items });

test('an abutment keeps the uploaded total, but withholds our complete total and any savings', () => {
  assert.equal(result.ourTotalMin, null); assert.equal(result.ourTotalMax, null);
  assert.equal(result.competitorTotal, 734000); assert.equal(result.savingsMin, null); assert.equal(result.savingsMax, null);
  assert.equal(result.requiresManualReview, true);
  assert.equal(result.items.filter(item => item.ourPriceMax === 0).length, 5);
  assert.equal(result.items[0].ourPriceMax, null);
  assert.equal(result.items[1].ourPriceMax, 40000);
  assert.equal(result.items[8].ourPriceMin, null);
  assert.ok(browser.isQuoteAnalysisResult(result));
  const restored = pricing.validateStoredQuoteResult(JSON.stringify(result.items));
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), JSON.parse(JSON.stringify(result)));
  assert.ok(browser.isQuoteAnalysisResult(restored));
});

test('both abutment types require an individual quote, even when replaying a previous calculation', () => {
  for (const [key, oldFee] of [['Implantátumfelépítmény', 20000], ['Multi-unit felépítmény', 43000]]) {
    assert.equal(pricing.priceListRange(key), null);
    const priced = calc([line('ALPHA BIO Implantátum'), line(key, 2), line('Fémkerámia korona')]);
    assert.equal(priced.ourTotalMin, null);
    assert.equal(priced.items[1].ourPriceMax, null);
    assert.equal(priced.items[2].ourPriceMax, 55000);
    const saved = [{ ...priced.items[1], ourPriceMin: oldFee, ourPriceMax: oldFee, manualReview: false }];
    const opened = pricing.validateStoredQuoteResult(saved);
    assert.equal(opened.items[0].ourPriceMax, null);
    assert.equal(opened.savingsMax, null);
    assert.equal(opened.ourTotalMin, null);
    assert.equal(saved[0].ourPriceMin, oldFee);
  }
  for (const name of ['Implantátumfelépítmény', 'Multi-unit abutment', 'Implantataufbau', 'Nadstavba']) {
    assert.equal(calc([{ ...line('3D CT felvétel'), name }]).ourTotalMax, null);
  }
  assert.equal(calc([line('Fémlemezes fogsor', 2)]).ourTotalMax, 400000);
  const known = calc([line('ALPHA BIO Implantátum'), line('Cirkónium korona (fémmentes)')]);
  assert.equal(known.ourTotalMax, 245000);
  assert.equal(known.savingsMax, 555000);
  assert.ok(browser.isQuoteAnalysisResult(known));
  assert.equal(calc([{ ...line(''), name: 'Implant + abutment + crown' }]).ourTotalMax, null);
});

test('the two public extraction tariffs are per tooth', () => {
  for (const [, key, amount] of surgicalFees) {
    const estimate = calc([line(key, 2)]);
    assert.equal(estimate.ourTotalMin, 2 * amount);
    assert.equal(estimate.ourTotalMax, 2 * amount);
  }
});

test('surgical wisdom teeth, grafts, membranes and sinus lifts require consultation, including on replay', () => {
  for (const key of ['Foghúzás műtéttel', 'Műtéti bölcsességfog-eltávolítás', 'Csontpótlás', 'Csontpótlás membránnal',
    'Csontpótlás membránnal és sinus lifttel', 'Membrán', 'Arcüregemelés (sinus lift)']) {
    assert.equal(pricing.priceListRange(key), null);
    const quote = calc([line(key), line('Foghúzás')]);
    assert.equal(quote.items[0].ourPriceMin, null);
    assert.equal(quote.ourTotalMax, null);
    const replay = pricing.validateStoredQuoteResult([{ ...quote.items[0], ourPriceMin: 200000, ourPriceMax: 200000 }]);
    assert.equal(replay.items[0].ourPriceMax, null);
    assert.equal(replay.savingsMax, null);
  }
  for (const name of ['Műtéti foghúzás', 'Komplikált sebészeti foghúzás', 'Surgical tooth extraction', 'Műtéti bölcsességfog-eltávolítás', 'Surgical wisdom tooth removal',
    'Chirurgische Weisheitszahnentfernung', 'Chirurgické odstránenie zuba múdrosti', 'Membrán és csontpótlás']) {
    for (const [, key] of surgicalFees) assert.equal(calc([{ ...line(key), name }]).ourTotalMax, null);
  }
  assert.equal(calc([{ ...line('Egyszerű bölcsességfog-eltávolítás'), name: 'Bölcsességfog eltávolítása műtét nélkül' }]).ourTotalMax, 55000);
});

test('unknown items never become free or produce fictitious total savings; DIO retains its own price', () => {
  const unknown = pricing.validateQuoteResult({ currency:'HUF', items:[{name:'Unlisted membrane', competitorPrice:50000,quantity:1,priceListKey:''}] });
  assert.equal(unknown.items[0].ourPriceMin,null); assert.equal(unknown.ourTotalMin,null); assert.equal(unknown.savingsMax,null);
  assert.ok(browser.isQuoteAnalysisResult(unknown));
  const dio = pricing.validateQuoteResult({currency:'HUF',items:[{name:'DIO',competitorPrice:250000,quantity:1,priceListKey:'DIO Implantátum'}]});
  assert.equal(dio.ourTotalMax,240000);
});

test('rejects malformed amounts, document total mismatches, non-HUF and tampered client results', () => {
  for (const patch of [{competitorPrice:null},{competitorPrice:'100'},{competitorPrice:-1},{competitorPrice:1.5},{quantity:1.5},{quantity:0},{quantity:101}]) {
    assert.equal(pricing.validateQuoteResult({currency:'HUF',items:[{...fixture.items[0],...patch}]}),null);
  }
  assert.equal(pricing.validateQuoteResult({...fixture,documentTotal:735000}),null);
  assert.equal(pricing.validateQuoteResult({...fixture,currency:'EUR'}),null);
  assert.equal(browser.isQuoteAnalysisResult({...result,ourTotalMin:1}),false);
  assert.equal(pricing.validateStoredQuoteResult([{...result.items[0],ourPriceMin:-1}]),null);
});

for (const locale of ['hu','en','sk','de']) {
  test(locale + ': treatment pages and their FAQ schema match the price list for implant restorations', () => {
    const { treatments, treatmentPages: pages } = JSON.parse(read('messages/' + locale + '.json'));
    const fees = new Map(treatments.priceCategories.flatMap(c => c.items).map(i => [i.feeId, i.price]));
    const normalized = value => value.replace(/[.,\s]/g, '');
    const includes = (copy, ids) => {
      for (const id of ids) assert.ok(normalized(copy).includes(normalized(fees.get(id))), locale + ': ' + id);
    };
    const abutments = ['standard-abutment', 'multi-unit-abutment'];
    const crowns = ['metal-ceramic-crown', 'zirconia-crown'];
    includes(pages.implantatum.heroDesc, ['alpha-implant', 'dio-implant']);
    includes(pages.implantatum.faqs.map(item => item.a).join(' '), crowns);
    for (const id of abutments) assert.equal(fees.has(id), false);
    for (const page of [pages.implantatum, pages.fogsor]) {
      assert.doesNotMatch(JSON.stringify(page), /\b(?:20|43)[.,\s]?000\b/);
    }
    includes(pages['koronak-hidak'].faqs.map(item => item.a).join(' '), crowns);

    includes(pages.fogsor.metaDescription, ['composite-denture', 'metal-denture']);
    includes(pages.fogsor.services.map(item => item.price).join(' '), ['composite-denture', 'metal-denture']);
  });

  test(locale + ': the price list, extraction and surgery pages match the quote engine', () => {
    const { home, treatments, treatmentPages: pages } = JSON.parse(read('messages/' + locale + '.json'));
    const number = value => Number(value.replace(/\D/g, ''));
    const tariff = treatments.priceCategories.find(c => c.id === 'szajsebeszet').items;
    const card = home.services.cards.find(item => item.slug === 'szajsebeszet');
    assert.equal(number(card.price), 55000);
    assert.equal(number(pages.szajsebeszet.heroPriceValue), 55000);
    assert.doesNotMatch(JSON.stringify([card, tariff, pages.szajsebeszet, pages.foghuzas]), /\b90[.,\s]?000\b/);
    for (const surface of [tariff, pages.szajsebeszet.services, pages.foghuzas.services]) {
      const byQuote = surface.filter(item => item.feeId?.startsWith('surgical-') || item.feeId?.startsWith('bone-'));
      assert.ok(byQuote.some(item => item.feeId === 'surgical-wisdom'));
      assert.ok(byQuote.some(item => item.feeId === 'surgical-extraction'));
      if (surface !== pages.foghuzas.services) assert.ok(byQuote.some(item => item.feeId === 'bone-graft'));
      for (const row of byQuote) {
        assert.ok(row.price);
        assert.doesNotMatch(row.price + (row.desc || ''), /\d[.,\s]?000/);
      }
    }
    for (const [id, key, amount] of surgicalFees) {
      assert.equal(pricing.priceListRange(key).min, amount);
      for (const surface of [tariff, pages.szajsebeszet.services, pages.foghuzas.services]) {
        const matches = surface.filter(item => item.feeId === id);
        assert.equal(matches.length, 1, id);
        assert.equal(number(matches[0].price), amount, id);
      }
    }
  });

  test(locale + ': page, PDF and published tariff include free fees, disclosure and localized consultation CTA', () => {
    const c = copy.quoteResultCopy[locale];
    const markup = renderToStaticMarkup(React.createElement(comparison,{result,locale,heading:'Test',treatmentLabel:'Treatment',originalLabel:'Other'}));
    const printed = pdf.buildPDF(result,'Test <script>','','','',''+locale);
    for (const html of [markup,printed]) {
      assert.ok(html.includes(c.pending)); assert.ok(html.includes(c.disclaimer)); assert.ok(html.includes(c.free)); assert.ok(html.includes(c.book));
      assert.ok(html.includes((locale==='hu'?'':'/'+locale)+'/idopont'));
      assert.doesNotMatch(html,/Kézi|Manual review|manuálna kontrola|Manuelle Prüfung/);
    }
    assert.ok(markup.indexOf(c.book)<markup.indexOf('<table'));
    assert.ok(printed.includes('&lt;script&gt;'));
    const tariff = JSON.parse(read('messages/'+locale+'.json')).treatments.priceCategories.find(c => c.id==='szajsebeszet').items;
    assert.equal(tariff.filter(item=>item.price===c.free).length,5);
    assert.doesNotMatch(c.details, /\b(?:200|235|300)[.,\s]?000\b/);
  });
}

test('API persists correct ranges and emails the same free fees and CTA, including stored-result retries', async () => {
  let stored, email, calls=0;
  const query = { select:()=>query,eq:()=>query,maybeSingle:async()=>({data:stored?{...stored,id:'fixture'}:null}),insert:row=>{stored=row;return query;},single:async()=>({data:{id:'fixture'}}),update:()=>({eq:async()=>({error:null})}) };
  const security = {
    rejectUntrustedMutation:()=>null,enforceRateLimit:async()=>null,claimIdempotency:()=>true,getIdempotencyKey:()=> 'test-key',completeIdempotency:()=>{},releaseIdempotency:()=>{},
    cleanText:(v,n)=>typeof v==='string'?v.slice(0,n):'',isValidEmail:()=>true,isValidPhone:()=>true,normalizeEmail:v=>v,normalizeLocale:v=>v,noStoreJson:(value,init)=>Response.json(value,init),
  };
  const api = compile(read('app/api/analyze-quote/route.ts'), {
    '@/lib/quotePricing':pricing,'@/lib/quoteCopy':copy,'@/lib/serverSecurity':security,'@/lib/names':{getPreferredGreetingName:n=>n},
    '@supabase/supabase-js':{createClient:()=>({from:()=>query})},
    '@google/generative-ai':{SchemaType:{OBJECT:'OBJECT',ARRAY:'ARRAY',STRING:'STRING',NUMBER:'NUMBER'},GoogleGenerativeAI:class {getGenerativeModel(){return {generateContent:async()=>{calls++;return {response:{text:()=>JSON.stringify(fixture)}}}};}}},
    '@/lib/addToAudience':{sendTransactionalEmail:async(payload)=>{email=payload;return {ok:true};}},
  }, {process:{env:{NEXT_PUBLIC_SUPABASE_URL:'https://example.invalid',SUPABASE_SERVICE_ROLE_KEY:'test',GEMINI_API_KEY:'test'}}});
  const request=()=>{const data=new FormData();data.set('file',new File(['%PDF-fixture'], 'quote.pdf',{type:'application/pdf'}));for(const [key,value]of Object.entries({name:'Test <script>',email:'test@example.invalid',locale:'hu',acceptedTerms:'true',aiProcessingConsent:'true'}))data.set(key,value);return new Request('https://example.invalid/api/analyze-quote',{method:'POST',body:data});};
  for(let i=0;i<2;i++) {
    const response=await api.POST(request());assert.equal(response.status,200);const payload=await response.json();
    assert.equal(payload.result.ourTotalMin,null);assert.equal(payload.result.savingsMax,null);assert.ok(email.html.includes(copy.quoteResultCopy.hu.pending));assert.equal(payload.emailSent,true);
    assert.ok(email.html.includes(copy.quoteResultCopy.hu.disclaimer));assert.ok(email.html.includes('Díjmentes'));assert.ok(email.html.includes('https://www.crowndental.hu/idopont'));assert.ok(email.html.includes('&lt;script&gt;'));
    assert.equal(stored.crown_total_max,null);assert.equal(stored.new_total,null);assert.equal(stored.savings,null);assert.equal(stored.requires_manual_review,true);
  }
  assert.equal(calls,1,'retry must reuse the saved zero-price result without rerunning AI');
});
