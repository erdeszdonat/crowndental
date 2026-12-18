import { PRICE_LIST } from './quotePricing';

// The calculator and archived examples must use the same fees. Preserve each
// language's number formatting and the article's original links and emphasis.
function prices(locale: 'hu' | 'en' | 'de') {
  function fee(name: string) {
    const price = PRICE_LIST[name];
    if (!price) throw new Error('Missing article fee: ' + name);
    return locale === 'hu' ? price : price.replace(/ (?!Ft)/g, locale === 'en' ? ',' : '.').replace(' Ft', ' HUF');
  }
  return {
    composite: fee('Kivehető fogsor (kompozit)'), metal: fee('Fémlemezes fogsor'), reline: fee('Fogsor alábélelés'),
    alpha: fee('ALPHA BIO Implantátum'), dio: fee('DIO Implantátum'),
    ceramic: fee('Fémkerámia korona'), zirconia: fee('Cirkónium korona (fémmentes)'),
  };
}

const hu = prices('hu');
const sk = hu;
const en = prices('en');
const de = prices('de');

// Each row identifies a specific published Sanity revision and its Portable
// Text spans. Never replace a number across a whole article. Some paragraphs
// compare market prices or refer to unrelated procedures at the same price.
const first = '2026-09-12T16:51:10Z';
const second = '2026-09-12T16:51:12Z';
const third = '2026-09-12T16:51:15Z';
type Correction = [string, Record<string, string>];
const abutmentGuides = new Map<string, Correction>([
  ['mennyibe-kerul-mufogsor-magyarorszagon-2026-arkalauz', [third, {
    e59abb9a1a44: `Állcsontonként a kompozit fogsor ${hu.composite}, a fémlemezes fogsor ${hu.metal}. Az alábélelés díja ${hu.reline}. Implantátumon rögzített fogsornál az implantátum és a felépítmény külön tétel. Egy Alpha Bio implantátum ${hu.alpha}, egy DIO ${hu.dio}. A felépítményekre a kezelési terv alapján egyedi árajánlatot adunk.`,
  }]],
  ['dentures-cost-hungary-2026-price-guide', [first, {
    d230999f743e: `A composite denture costs ${en.composite} per arch and a metal-frame denture costs ${en.metal} per arch. Relining costs ${en.reline}. For an implant-retained denture, implants and abutments are billed separately. Each Alpha Bio implant costs ${en.alpha} and each DIO implant costs ${en.dio}. We quote the abutments individually based on your treatment plan.`,
  }]],
  ['zahnersatz-prothesen-kosten-ungarn-2026-preisratgeber', [first, {
    bb748668f1c1: `Pro Kiefer kostet eine Kompositprothese ${de.composite}, eine Metallrahmenprothese ${de.metal}. Eine Unterfütterung kostet ${de.reline}. Bei einer implantatgetragenen Prothese berechnen wir Implantate und Aufbauten gesondert. Ein Implantat von Alpha Bio kostet ${de.alpha}, eines von DIO ${de.dio}. Für die Aufbauten erstellen wir ein individuelles Angebot auf Grundlage Ihres Behandlungsplans.`,
  }]],
  ['kolko-stoja-umele-zuby-v-madarsku-2026', [first, {
    k70: '. V Crown Dental stojí ', k72: 'jednoduché vytiahnutie zuba', k73: ' u všeobecného zubného lekára ',
    k74: PRICE_LIST['Foghúzás'],
    k75: '. Táto cena platí aj pre zub múdrosti bez operácie. U stomatochirurga stojí extrakcia ' + PRICE_LIST['Szájsebészi fogeltávolítás'] + ' za zub vrátane bežnej chirurgickej extrakcie zuba múdrosti. Pri rozsiahlejšej operácii zuba múdrosti cenu dohodneme vopred po vyšetrení. Pokiaľ ide o zložitejšie zákroky, ako je napríklad ',
    k86: 'V Crown Dental stojí ', k87: 'kompozitná protéza', k88: ' na jednu čeľusť ', k89: sk.composite,
    k90: ' a protéza s kovovou platničkou ', k91: sk.metal, k92: '. Kovokeramická korunka stojí ',
    k93: sk.ceramic, k94: ' a zirkónová ', k95: sk.zirconia,
    k96: '. Rovnaké ceny koruniek platia aj pri upevnení na ', k98: 'implantát',
    k99: '. Implantát Alpha Bio stojí ', k100: sk.alpha, k101: ', DIO ', k102: sk.dio,
    k103: '. Implantáty a nadstavby sa účtujú osobitne. Na nadstavby vám pripravíme individuálnu cenovú ponuku podľa liečebného plánu.',
    k171: 'Cena za ', k173: 'snímateľnú protézu', k174: ' závisí od materiálu. V Crown Dental stojí kompozitná protéza ',
    k175: sk.composite, k176: ' a protéza s kovovou platničkou ', k177: sk.metal,
    k178: ' za čeľusť. Podloženie existujúcej protézy stojí ', k179: sk.reline,
    k184: 'Cena za ', k185: 'fixnú náhradu',
    k186: ' v Maďarsku závisí od toho, či ide o jednotlivé korunky, mostík alebo náhradu na implantátoch. V Crown Dental stojí ',
    k188: 'kovokeramická korunka', k189: ' na zube aj na implantáte ', k190: sk.ceramic,
    k191: ' a zirkónová ', k192: sk.zirconia,
    k193: '. V Maďarsku sa ceny fixných náhrad celého zuboradia na viacerých implantátoch pohybujú od ',
  }]],
  ['fogimplantatum-magyarorszagon-arak-elonyok-kulfoldi-pacienseknek', [third, {
    '26805c02b1a9': `Az Alpha Bio implantátum ${hu.alpha}, a DIO ${hu.dio}. A felépítményre a kezelési terv alapján egyedi árajánlatot adunk. A korona implantátumon is ugyanannyiba kerül, mint saját fogon. A fémkerámia korona ${hu.ceramic}, a cirkóniumkorona ${hu.zirconia}. Ha 3D CT-re vagy csontpótlásra is szükség van, azt külön számoljuk el. Nézze meg az `,
  }]],
  ['dental-implants-hungary-costs-benefits-international-patients', [first, {
    e3d4d4444710: `An Alpha Bio implant costs ${en.alpha} and a DIO implant costs ${en.dio}. We quote the abutment separately based on your treatment plan. The crown costs the same on an implant as on a natural tooth. A metal-ceramic crown costs ${en.ceramic} and a zirconia crown costs ${en.zirconia}. Any necessary 3D CT scan or bone graft is quoted separately after examination. See `,
  }]],
  ['zahnimplantate-ungarn-kosten-vorteile-internationale-patienten', [second, {
    '3a3dd726d829': `Ein Implantat von Alpha Bio kostet ${de.alpha}, eines von DIO ${de.dio}. Für den Aufbau erstellen wir ein individuelles Angebot auf Grundlage Ihres Behandlungsplans. Eine Krone kostet auf einem Implantat genauso viel wie auf einem natürlichen Zahn. Eine Metallkeramikkrone kostet ${de.ceramic}, eine Zirkonkrone ${de.zirconia}. Falls eine 3D-Aufnahme oder ein Knochenaufbau nötig ist, weisen wir die Kosten nach der Untersuchung gesondert aus. Informationen bieten `,
  }]],
]);
const changes = new Map<string, Correction>([
  ['fogaszati-hid-vagy-implantatum', [second, {
    '999facdb2f34': `koronák ára ${hu.ceramic}-tól`, '4698af505808': `implantáció ára ${hu.alpha}-tól`,
  }]],
  ['dental-bridge-or-implant', [first, {
    '25538237bb73': `crowns from ${en.ceramic}`, cf6d13164c59: `implant placement from ${en.alpha}`,
  }]],
  ['zahnbruecke-oder-implantat', [third, {
    c55466bb3b8f: `Kronen ab ${de.ceramic}`, cb8feeefb655: `Implantationen ab ${de.alpha}`,
  }]],
  ['zubny-mostik-alebo-implantat', [third, {
    db4825be340a: `korunky od ${sk.ceramic}`, '763035880ed5': `implantáciu od ${sk.alpha}`,
  }]],
  ['fogimplantatum-igen-vagy-nem', [second, { aeb88fd5e1b4: `implantátum beültetésének ára ${hu.alpha}-tól indul` }]],
  ['dental-implants-yes-or-no', [second, { '92f1504e35c8': `implant placement from ${en.alpha}` }]],
  ['zahnimplantate-ja-oder-nein', [third, { '5780e2e87c54': `Implantationen ab ${de.alpha}` }]],
  ['zubne-implantaty-ano-alebo-nie', [first, { '74a6d2eba67b': `ceny implantácie od ${sk.alpha}` }]],
  ['fogorvos-esztergomban-miert-valasztjak-crown-dentalt-szlovak-paciensek', [third, {
    '1e0c7e88a624': `A személyes vizsgálat után részletes tervet adunk a lépésekről, az időzítésről és a költségekről. Az implantátum beültetése ${hu.alpha}-tól érhető el. A fémkerámia korona ${hu.ceramic}, a kivehető kompozit fogsor állcsontonként ${hu.composite}.`,
  }]],
  ['dentist-hungary-why-international-patients-choose-esztergom', [third, {
    '88cabc6ea536': `After your examination, you receive a plan covering the stages, timing and costs. Implant placement starts at ${en.alpha}. A metal-ceramic crown costs ${en.ceramic} and a removable composite denture costs ${en.composite} per arch.`,
  }]],
  ['zahnarzt-ungarn-warum-patienten-esztergom-waehlen', [first, {
    '635ed9089255': `Nach der Untersuchung erhalten Sie einen Plan mit Behandlungsschritten, Zeitbedarf und Kosten. Eine Implantation kostet ab ${de.alpha}, eine Metallkeramikkrone ${de.ceramic} und eine herausnehmbare Kompositprothese ${de.composite} pro Kiefer.`,
  }]],
]);

type Block = { children?: { _key?: string; text?: string }[] };
type Article = { _updatedAt?: string; content?: unknown[] };

export function correctBlogFees<T extends Article>(slug: string, post: T): T {
  const guide = abutmentGuides.get(slug);
  const change = guide ?? changes.get(slug);
  if (!change || change[0] !== post._updatedAt) return post;
  const replacements = change[1];
  const updatedAt = slug === 'kolko-stoja-umele-zuby-v-madarsku-2026' ? '2026-12-18T12:00:00Z'
    : guide ? '2026-12-16T19:19:23Z' : '2026-12-16T12:22:29Z';
  const updated = { ...post, _updatedAt: updatedAt };
  if (!post.content) return updated;
  return {
    ...updated,
    content: post.content.map(value => {
      const block = value as Block;
      if (!block?.children) return value;
      return {
        ...block,
        children: block.children.map(span => span._key && typeof span.text === 'string' && Object.hasOwn(replacements, span._key)
          ? { ...span, text: replacements[span._key] } : span),
      };
    }),
  };
}
