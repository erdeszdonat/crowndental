import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { getVeneerOffer, VENEERS } from '../../lib/veneers.mjs';

// Frozen to the advertised treatment month. The December emails are campaign records.
const treatmentDate = new Date('2026-12-01T12:00:00+01:00');
const direct = getVeneerOffer('direkt-hej', treatmentDate);
const porcelain = getVeneerOffer('indirekt-hej', treatmentDate);
const ft = amount => new Intl.NumberFormat('hu-HU').format(amount).replaceAll('\u00a0', ' ') + ' Ft';
const deadline = new Intl.DateTimeFormat('hu-HU', {
  dateStyle: 'long', timeZone: 'Europe/Budapest',
}).format(new Date(direct.validThrough));
const website = 'https://www.crowndental.hu';
const central = '/hollywood-mosoly';
const unsub = '{{{RESEND_UNSUBSCRIBE_URL}}}';
const sender = 'Crown Dental <info@crowndental.hu>';
const replyTo = 'info@crowndental.hu';
const directName = 'Direkt kompozit héj';
const porcelainName = 'Porcelánhéj';
const example = count => `${count} direkt héj ára ${ft(direct.price * count)}, az eredeti ${ft(direct.regularPrice * count)} helyett. Ez ${ft((direct.regularPrice - direct.price) * count)} megtakarítás.`;
const campaigns = [
  {
    id: '01-hollywood-smile', photo: 'portrait', detailPhoto: 'atelier',
    headline: 'Mennyibe kerül egy hollywoodi mosoly?',
    subjects: ['Ennyibe kerül most egy hollywoodi mosoly', `Új mosolyt tervez? Héjak ${ft(direct.price)}-tól`, 'Hollywood Smile – a két héjtípus ára egymás mellett', 'Akár egyetlen alkalom is elég lehet?', 'A mosoly, amire mindig is vágyott'],
    preheader: `Direkt héj ${ft(direct.price)}/fog, egyedi porcelánhéj ${ft(porcelain.price)}/fog. Számolja ki a saját árpéldáját.`,
    intro: 'Lehet, hogy csak egyetlen fog formáján változtatna. Lehet, hogy az egész mosolya összhatása foglalkoztatja. Az első lépés mindkét esetben annak tisztázása, mit szeretne viszontlátni a tükörben.',
    cta: 'Megnézem a mosolystílusokat és az árakat', example: example(8),
    detailTitle: 'A kerámia útja a laborban',
    detail: 'Saját fogtechnikai laborunkban a fogorvos és a fogtechnikus együtt választja ki a porcelánhéj formáját és árnyalatát. Így a kerámia a környező fogakhoz és a mosoly ívéhez igazítható.',
  },
  {
    id: '02-mosolystilusok', photo: 'natural', detailPhoto: 'portrait',
    headline: 'Milyen mosolyt érezne a sajátjának?',
    subjects: ['Lágyabb formák vagy határozottabb mosolyív?', 'A fehérnek is több árnyalata van'],
    preheader: 'Két esztétikai irány képekben. Válassza ki, mi tetszik, és beszélje meg fogorvosával.',
    intro: 'Egy finoman lekerekített fogél egészen más karaktert ad a mosolynak, mint egy egyenesebb kontúr. A természetes és a hollywoodi stílus között sok árnyalat van.',
    cta: 'Felfedezem a mosolystílusokat', example: example(6),
    detailTitle: 'Mit vigyen magával a konzultációra?',
    detail: 'Érdemes elmentenie azt a képet, amelyiknek tetszik a fogformája vagy az árnyalata. A mosolyillusztrációk segítenek megfogalmazni a kívánságait. A fogorvos a saját fogazata alapján tudja megmondani, mi valósítható meg.',
  },
  {
    id: '03-direkt-vagy-porcelan', photo: 'ceramic', detailPhoto: 'atelier',
    headline: 'Direkt héj vagy porcelán?',
    subjects: ['Direkt héj vagy porcelán? Így készül a kettő', 'Mit ad hozzá a saját fogtechnikai labor?'],
    preheader: `Anyag, technika és ár. Nyolc fog esetén ${ft(direct.price * 8)} vagy ${ft(porcelain.price * 8)} a héjak díja.`,
    intro: 'Az egyik héjat a fogorvos közvetlenül a fogon formázza. A másik egyenként készül a laborban, ahol a kerámia finom fényáteresztését is alakítani lehet.',
    cta: 'Összehasonlítom a két kezelést',
    example: `Nyolc direkt héj díja ${ft(direct.price * 8)}, nyolc porcelánhéjé ${ft(porcelain.price * 8)}. A példában mindkét összeg ugyanannyi fogra vonatkozik.`,
    detailTitle: 'Mikor dől el a választás?',
    detail: 'A vizsgálaton a fogorvos megnézi a fogak állapotát és a harapását, majd megbeszélik, milyen formát és színt szeretne. Ezek alapján készül el a személyes kezelési terv.',
  },
  {
    id: '04-unnepek-elott', photo: 'natural', detailPhoto: 'ceramic',
    headline: 'Az ünnepek előtt egyeztetne?',
    subjects: ['Mikor férne bele egy mosolytervezési konzultáció?', 'Karácsony előtt egyeztetne a mosolyáról?'],
    preheader: 'Jelezze, mikor ér rá. A recepció visszahívja, és az aktuális rendelési időpontokból ajánl lehetőséget.',
    intro: 'Ha az ünnepek előtt szeretne beszélni az elképzeléseiről, már az időpontkéréskor megírhatja, mely napok lennének megfelelőek. A szabad időpontokat a recepciónk ellenőrzi.',
    cta: 'Megnézem a konzultáció részleteit', example: example(8),
    detailTitle: 'Mi történik az időpontkérés után?',
    detail: 'Munkatársunk visszahívja, és egyezteti a rendelőt és az időpontot. Ha csak szombaton ér rá, ezt is jelezheti. A kezelés ütemezését a vizsgálat után tudjuk megtervezni.',
  },
  {
    id: '05-ev-vegi-ajanlat', photo: 'portrait', detailPhoto: 'ceramic',
    headline: 'Meddig érvényes a direkt héj kedvezménye?',
    subjects: ['December 31-ig érvényes a direkt héj kezelési ára', `Direkt héj decemberben – ${ft(direct.regularPrice - direct.price)} megtakarítás foganként`],
    preheader: `A decemberben elvégzett direkt héjas kezelések ára ${ft(direct.price)}/fog. Mutatunk egy teljes árpéldát is.`,
    intro: `Decemberben a direkt kompozit héj ára ${ft(direct.price)}/fog a szokásos ${ft(direct.regularPrice)}/fog helyett. A kedvezményes kezelési időszak utolsó napja ${deadline}`,
    cta: 'Megnézem az árakat és a feltételeket', example: example(16),
    detailTitle: 'A kezelés dátuma számít',
    detail: 'A decemberi ár az ebben az időszakban elvégzett direkt héjas kezelésre érvényes. A recepciónk visszajelzi az aktuális időpontlehetőségeket, a fogorvos pedig a vizsgálat alapján tud kezelést javasolni.',
  },
];
const imageDescriptions = {
  portrait: 'Világos tónusú, hangsúlyos mosoly – esztétikai illusztráció',
  natural: 'Természetes árnyalatú mosoly – esztétikai illusztráció',
  ceramic: 'Egyedi kerámiahéj áttetsző széle és felszíne, közelről',
  atelier: 'Kerámiahéj kidolgozásának részlete – fogtechnikai illusztráció',
};
const details = [
  { name: directName, slug: 'direkt-hej', offer: direct, description: 'A fogorvos közvetlenül a fogon alakítja ki a formát. Megfelelő fogazati állapotnál akár egy kezelési alkalom is elegendő lehet.' },
  { name: porcelainName, slug: 'indirekt-hej', offer: porcelain, description: 'Az egyedi kerámiahéj a Crown Dental saját fogtechnikai laborjában készül. Az árnyalatot és az alakot a fogorvos a fogtechnikussal egyezteti.' },
];
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const note = 'A fogszám árpélda. Az alkalmasságot, a javasolt fogszámot és a teljes kezelési díjat a vizsgálaton egyeztetik.';
const footer = 'Crown Dental Praxis és Labor Fogászati Kft. · 2500 Esztergom, Petőfi Sándor utca 11.';
const lab = 'Crown Dental · Esztergomban 1994 óta · Saját fogtechnikai labor';
const gutter = 'padding-left:34px;padding-right:34px';
const serif = "Georgia,'Times New Roman',serif";
const sans = 'Arial,Helvetica,sans-serif';

function render(campaign, index) {
  const { id, headline, subjects, preheader, photo, detailPhoto, intro, cta, example, detailTitle, detail } = campaign;
  const code = `dec26-${String(index + 1).padStart(2, '0')}`;
  function link(path, placement) {
    const url = new URL(path, website);
    url.searchParams.set('utm_source', 'resend');
    url.searchParams.set('utm_medium', 'email');
    url.searchParams.set('utm_campaign', code);
    url.searchParams.set('utm_content', placement);
    return url.href;
  }
  function button(label, href) {
    return `<table role="presentation" border="0" cellspacing="0" cellpadding="0"><tr><td align="center" bgcolor="#20201f" style="background:#20201f;mso-padding-alt:14px 16px;"><a href="${escape(href)}" style="display:inline-block;border:1px solid #20201f;padding:14px 16px;font:700 16px/21px ${sans};color:#fff;text-decoration:none;mso-padding-alt:0;">${escape(label)}</a></td></tr></table>`;
  }
  function image(name) {
    return `<img alt="${escape(imageDescriptions[name])}" src="${website}/images/smile-editorial/email/${name}.jpg" width="620" style="display:block;width:100%;max-width:620px;height:auto;color:#32312e;font:14px/20px ${sans};" />`;
  }
  const consult = link(central, 'consultation') + '#konzultacio';
  const primary = link(central, 'primary');
  const rows = details.map(({ name, slug, offer, description }, i) => {
    const href = escape(link(VENEERS[slug].path, 'option-' + (i + 1)));
    return `<tr><td class="gutter" style="${gutter};padding-top:17px;padding-bottom:17px;border-top:1px solid #d8d3c9;"><h2 style="margin:0 0 5px;font:normal 25px/30px ${serif};">${name}</h2><p style="margin:0;font:700 21px/30px ${sans};">${ft(offer.price)}/fog</p><p class="secondary" style="margin:1px 0 8px;color:#55524d;font:14px/20px ${sans};">Listaár <s>${ft(offer.regularPrice)}/fog</s></p><p style="margin:0 0 8px;font:15px/23px ${sans};">${description}</p><a class="link" style="color:#35342e;font:700 14px/22px ${sans};" href="${href}">${name} részletesen &#8594;</a></td></tr>`;
  }).join('\n');
  const html = `<!doctype html><html lang="hu" xmlns="http://www.w3.org/1999/xhtml"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${escape(headline)}</title>
<style>
:root{color-scheme:light dark;supported-color-schemes:light dark}
body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt}img{border:0;-ms-interpolation-mode:bicubic}
@media only screen and (max-width:540px){.outer{padding:0!important}.gutter{padding-left:21px!important;padding-right:21px!important}.headline{font-size:35px!important;line-height:39px!important}}
@media (prefers-color-scheme:dark){.canvas{background:#171716!important}.paper{background:#252521!important;color:#f7f5ef!important}.soft{background:#30302b!important;color:#f7f5ef!important}.secondary,.link{color:#e2ddd0!important}}
</style></head><body class="canvas" style="margin:0;padding:0;background:#eeece6;">
<div style="display:none!important;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${escape(preheader)}</div>
<table class="canvas" role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#eeece6"><tr><td class="outer" align="center" style="padding:22px 8px;">
<!--[if mso]><table role="presentation" width="620" border="0" cellspacing="0" cellpadding="0" align="center"><tr><td><![endif]-->
<table role="presentation" class="paper" border="0" cellspacing="0" cellpadding="0" width="100%" bgcolor="#ffffff" style="max-width:620px;width:100%;color:#20201f;background:#fff;">
<tr><td class="gutter" style="${gutter};padding-top:8px;padding-bottom:8px;"><table role="presentation" border="0" cellspacing="0" cellpadding="0" width="100%"><tr><td width="76"><a href="${escape(link(central, 'logo'))}"><img src="${website}/brand/crown-dental.jpg" alt="Crown Dental · 1994" width="70" height="70" style="display:block;width:70px;height:70px;"></a></td><td align="right" style="font:12px/18px ${sans};">Esztétikai fogászat<br>Esztergom</td></tr></table></td></tr>
<tr><td><a href="${escape(link(central, 'cover'))}">${image(photo)}</a></td></tr>
<tr><td class="gutter" style="${gutter};padding-top:24px;padding-bottom:23px;"><h1 class="headline" style="margin:0 0 13px;font:normal 44px/47px ${serif};">${escape(headline)}</h1><p style="margin:0 0 17px;font:16px/25px ${sans};">${escape(intro)}</p>${button(cta, primary)}</td></tr>
${rows}
<tr><td class="gutter soft" bgcolor="#f6f3ee" style="${gutter};padding-top:20px;padding-bottom:20px;background:#f6f3ee;"><p style="margin:0 0 7px;font:normal 21px/27px ${serif};">${escape(example)}</p><p class="secondary" style="margin:0;color:#55524d;font:13px/19px ${sans};">${note}</p></td></tr>
<tr><td>${image(detailPhoto)}</td></tr>
<tr><td class="gutter" style="${gutter};padding-top:21px;padding-bottom:26px;"><h2 style="margin:0 0 9px;font:normal 27px/31px ${serif};">${escape(detailTitle)}</h2><p style="margin:0 0 17px;font:15px/23px ${sans};">${escape(detail)}</p>${button('Konzultációt kérek', consult)}</td></tr>
<tr><td class="gutter soft" bgcolor="#f6f3ee" style="${gutter};padding-top:19px;padding-bottom:21px;background:#f6f3ee;font:13px/20px ${sans};"><strong>Crown Dental · 1994 óta</strong><br>${footer}<br><a class="link" style="color:#35342e;" href="mailto:${replyTo}">${replyTo}</a> · <a class="link" style="color:#35342e;" href="tel:+36305892468">+36 30 589 2468</a><br><a class="link" style="color:#35342e;" href="${website}/adatkezeles">Adatkezelés</a> · <a class="link" style="color:#35342e;" href="${unsub}">Leiratkozom a hírlevélről</a></td></tr>
</table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>\n`;
  const text = [
    headline, intro, `${cta}\n${primary}`,
    ...details.map(({ name, slug, offer, description }, i) =>
      `${name}\n${ft(offer.price)}/fog (listaár ${ft(offer.regularPrice)}/fog). ${description}\n${link(VENEERS[slug].path, 'option-' + (i + 1))}`),
    example + '\n' + note, detailTitle + '\n' + detail, 'Konzultációt kérek\n' + consult,
    lab, footer, `${replyTo} · +36 30 589 2468`, `Adatkezelés: ${website}/adatkezeles\nLeiratkozás: ${unsub}`,
  ].join('\n\n') + '\n';
  return { id, html, text, metadata: { name: 'Crown Dental / 2026. december / ' + headline, from: sender, reply_to: replyTo, subject: subjects[0], subject_variants: subjects.slice(1), preview_text: preheader, utm_campaign: code } };
}

const out = new URL('./drafts/', import.meta.url);
await mkdir(out, { recursive: true });
const manifest = {};
for (const [index, campaign] of campaigns.entries()) {
  const { id, html, text, metadata } = render(campaign, index);
  await Promise.all([
    writeFile(new URL(id + '.html', out), html),
    writeFile(new URL(id + '.txt', out), text),
  ]);
  manifest[id] = metadata;
}
await writeFile(new URL('campaigns.json', out), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Created ${campaigns.length} Resend HTML and plain-text templates in ${fileURLToPath(out)}`);
