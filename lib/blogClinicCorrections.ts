import { correctBlogFees } from './blogFeeCorrections';

// These archived articles predate the current two-clinic information. Restrict
// corrections to the original phrases so new editorial copy remains untouched.
const founderSk = 'aranykoszorus-mester-pribeh-zakladatela-crown-dental-a-30-rokov-odbornosti';
const substitutions = new Map<string, Array<[string, string]>>([
  ['aranykoszoru', [
    ['amely ma már Esztergom határait átlépve Budapesten is terjeszkedik?', 'amely ma két esztergomi rendelőben fogad pácienseket?'],
    ['2. Esztergomtól a fővárosig: A Crown Dental fejlődése', '2. A Crown Dental fejlődése Esztergomban'],
    ['Az új budapesti rendelő nyitása nem csupán fizikai terjeszkedés, hanem annak a hivatásnak az exportálása, amely Esztergomban már Aranykoszorút érdemelt.', 'A budapesti rendelő megnyitása egyelőre terv.'],
    ['5. Budapest: Új helyszín, változatlan értékek', '5. A budapesti rendelő tervei'],
    ['A budapesti terjeszkedés során a legnagyobb kihívás a minőség megtartása volt. Ezért a Crown Dental budapesti egysége nem egy különálló sziget, hanem az esztergomi központ szerves folytatása. A menedzsment gondoskodik róla, hogy a fővárosi páciensek is ugyanazt a figyelmet és szakértelmet kapják, Zsolt megkapta a vármegyei elismerést.', 'A Római-partra tervezett rendelő még nem nyitott meg. A Budapestről érkező pácienseket jelenleg Esztergomban, a belvárosi és a Prímás-szigeti rendelőben fogadjuk.'],
    ['A budapesti rendelőnkben a hangsúly az esztétikai fogászaton, az implantáción és a komplex fogpótlásokon van. Itt is a "házon belüli" szemlélet érvényesül: a technológiai háttér és a mesteri felügyelet biztosított.', 'A tervek szerint a budapesti rendelőben az esztétikai fogászatra, az implantációra és a komplex fogpótlásokra helyeznénk a hangsúlyt, az esztergomi fogtechnikai háttérrel.'],
    ['Legyen szó az esztergomi bázisunkról vagy az új budapesti rendelőnkről, célunk változatlan:', 'Mindkét esztergomi rendelőnkben változatlan a célunk:'],
    ['Precizitás és minőség Esztergomban és Budapesten.', 'Ma már két esztergomi rendelőben fogadunk pácienseket.'],
  ]],
  [founderSk, [
    ['ktoré dnes expanduje z Ostrihomu až do Budapešti?', 'ktoré má dnes dve ambulancie v Ostrihome?'],
    ['2. Od Ostrihomu po Budapešť: Rozvoj Crown Dental', '2. Rozvoj Crown Dental v Ostrihome'],
    ['nové vedenie prinieslo strategický rast a expanziu do Budapešti.', 'nové vedenie pripravilo plány na rozšírenie do Budapešti.'],
    ['Otvorenie novej budapeštianskej kliniky nie je iba geografickým rozšírením. Je exportom filozofie a kvality, ktorá si v Ostrihome vyslúžila titul Majstra so Zlatým vencom.', 'V plánovanej budapeštianskej ambulancii chceme nadviazať na prácu ostrihomského tímu.'],
    ['5. Budapešť: Nová lokalita, rovnaké hodnoty', '5. Plány na otvorenie ambulancie v Budapešti'],
    ['Najväčšou výzvou pri expanzii do Budapešti bolo zachovanie kvality.', 'Ambulancia v Budapešti na nábreží Római-part ešte nie je otvorená.'],
    ['Preto budapeštianska pobočka Crown Dental nie je samostatnou jednotkou, ale prirodzeným pokračovaním ostrihomského centra.', 'Termíny zatiaľ ponúkame v našich dvoch ambulanciách v Ostrihome.'],
    ['Naši pacienti v hlavnom meste dostávajú rovnakú úroveň starostlivosti, odbornosti a individuálneho prístupu, aká priniesla Zsoltovi Erdészovi župné ocenenie.', 'Pacienti z Budapešti môžu navštíviť ambulanciu v centre Ostrihomu alebo na ostrove Prímás.'],
    ['Budapeštianska klinika sa zameriava najmä na:', 'V plánovanej ambulancii sa chceme zamerať najmä na'],
    ['Aj tu platí filozofia „všetko pod jednou strechou“, s profesionálnym technickým zázemím a odborným dohľadom.', 'Aj tu chceme zachovať spoluprácu so zubnotechnickým laboratóriom v Ostrihome.'],
    ['Či už navštívite naše centrum v Ostrihome alebo novú kliniku v Budapešti, náš cieľ zostáva rovnaký:', 'V oboch ostrihomských ambulanciách zostáva náš cieľ rovnaký:'],
    ['Precíznosť a kvalita v Ostrihome aj Budapešti.', 'Dnes máme dve ambulancie v Ostrihome.'],
  ]],
  ['zubny-implantat-v-madarsku-cena-a-vyhody', [
    ['Crown Dental v Budapešti', 'Crown Dental v Ostrihome'],
    ['Počas vášho pobytu v Budapešti vám môžeme pomôcť s organizáciou ubytovania a dopravy, aby ste sa cítili čo najpohodlnejšie.', 'Pred návštevou v Ostrihome si môžete pozrieť informácie o doprave a ubytovaní.'],
  ]],
  ['kolko-stoja-umele-zuby-v-madarsku-2026', [
    ['Naše kliniky v Esztergome a Budapešti', 'Naše dve ambulancie v Ostrihome'],
  ]],
]);

type Block = { style?: string; children?: Array<{ text?: string }> };

export function correctBlogClinics<T extends { content?: unknown[]; seoDescription?: string; _updatedAt?: string }>(slug: string, source: T): T {
  const post = correctBlogFees(slug, source);
  const changes = substitutions.get(slug);
  if (!changes) return post;
  const correct = (text: string) => changes.reduce((value, [from, to]) => value.replaceAll(from, to), text);
  return {
    ...post,
    seoDescription: post.seoDescription && correct(post.seoDescription),
    content: post.content?.map(value => {
      const block = value as Block;
      if (!block?.children) return value;
      const children = block.children.map(span => span.text ? { ...span, text: correct(span.text) } : span);
      // The CMS stores these six section headings as h1, which the renderer treats as paragraphs.
      const heading = slug === founderSk && block.style === 'h1' && /^[1-6]\. /.test(children[0]?.text ?? '');
      return { ...block, children, ...(heading ? { style: 'h2' } : {}) };
    }),
  };
}
