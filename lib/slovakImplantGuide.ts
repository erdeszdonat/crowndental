import { heading, link, paragraph, strong } from './patientGuideBlocks';

export const implantGuideSlug = 'zubny-implantat-v-madarsku-cena-a-vyhody';
type Source = { language: string; slug?: string; _updatedAt?: string; content?: unknown[] };
type Category = { id: string; items: { feeId?: string; price: string }[] };

// This correction applies only to the audited CMS revision. A newer editorial
// version must take precedence, on the index, in the article and in the sitemap.
export function slovakImplantGuide<T extends Source>(post: T, categories: Category[]) {
  if (post.language !== 'sk' || post.slug !== implantGuideSlug || post._updatedAt !== '2026-09-12T16:51:10Z') return post;
  const items = categories.flatMap(category => category.items);
  const fee = (id: string) => items.find(item => item.feeId === id)?.price;
  const alpha = fee('alpha-implant');
  const dio = fee('dio-implant');
  const abutment = fee('standard-abutment');
  const multi = fee('multi-unit-abutment');
  const metal = fee('metal-ceramic-crown');
  const zirconia = fee('zirconia-crown');
  const summary = {
    ...post,
    title: 'Koľko stojí zubný implantát v Maďarsku a čo zahŕňa cena?',
    seoTitle: 'Cena zubného implantátu v Ostrihome | Crown Dental',
    seoDescription: alpha && dio
      ? `Alpha Bio stojí ${alpha}, DIO ${dio}. Nadstavba a korunka sa účtujú osobitne. Ako porovnať ponuky na náhradu jedného zuba v Ostrihome?`
      : 'Ako čítať cenovú ponuku na zubný implantát v Ostrihome? Porovnajte cenu implantátu, nadstavby a korunky a zistite, čo si overiť na konzultácii.',
    excerpt: 'Pri porovnávaní ponúk na náhradu jedného zuba si overte cenu troch samostatných položiek. Je v ponuke okrem implantátu aj nadstavba a korunka?',
    _updatedAt: '2026-12-16T10:40:00Z',
  };
  if (!post.content) return summary;
  return {
    ...summary,
    content: [
      paragraph(alpha && dio
        ? `V ambulancii Crown Dental v Ostrihome stojí implantát Alpha Bio ${alpha} a implantát DIO ${dio}. `
        : 'Ceny implantátov Alpha Bio a DIO nájdete v našom cenníku. ',
        strong('Nadstavba a korunka sa účtujú osobitne.'), ' Celkovú cenu za náhradu jedného zuba vám vieme vyčísliť po vyšetrení.'),
      heading('Tri položky, ktoré hľadajte v ponuke'),
      paragraph(strong('Implantát. '), 'V cenníku nájdete sumu pri názve konkrétneho systému. Ak vám chýba jeden zub, pri porovnávaní ponúk si poznačte, ktorý systém vám lekár navrhol a čo zahŕňa cena za jeho zavedenie.'),
      paragraph(strong('Nadstavba. '), 'Spája implantát so zubnou náhradou. Typ nadstavca určuje liečebný plán.',
        abutment && multi ? ` Štandardný nadstavec stojí ${abutment} a nadstavec Multi-unit ${multi} za kus.` : ''),
      paragraph(strong('Korunka. '), 'Cena korunky na implantáte je rovnaká ako na vlastnom zube.',
        metal && zirconia ? ` Kovokeramická korunka stojí ${metal} a zirkónová ${zirconia} za kus.` : '',
        ' Pri konzultácii sa môžete spýtať aj na cenu dočasnej náhrady, ak ju budete potrebovať.'),
      paragraph(link('Aktuálny cenník implantátov a nadstavieb', '/sk/kezelesek#szajsebeszet'), ' · ', link('Korunky a zubné náhrady', '/sk/kezelesek#fogpotlas')),
      heading('Ako porovnať dve cenové ponuky?'),
      paragraph('Predstavte si, že v prvej ponuke vidíte jedinú sumu za implantát. V druhej je uvedený implantát, nadstavba aj korunka. Kým nepoznáte cenu chýbajúcich položiek v prvej ponuke, nedá sa určiť, ktorá možnosť vyjde lacnejšie.'),
      paragraph('Požiadajte o rozpis ceny za vyšetrenie, snímky a prípadné ďalšie zákroky. Overte si tiež, či ponuka zahŕňa kontroly. Ak porovnávate ceny v eurách a vo forintoch, prepočítajte obe ponuky rovnakým kurzom k tomu istému dňu.'),
      heading('Čo si naplánovať pred cestou zo Slovenska?'),
      paragraph('Spýtajte sa na predpokladaný počet návštev a na to, ktoré kroky možno spojiť do jednej návštevy. K cene ošetrenia si tak viete pripočítať aj cestovné náklady. ', link('Ako sa dostať do ambulancií v Ostrihome', '/sk/kapcsolat')),
      paragraph('Ak už máte cenovú ponuku alebo snímky z predchádzajúceho vyšetrenia, vezmite si ich na konzultáciu. Lekár s vami prejde jednotlivé položky a vysvetlí, ktoré sa týkajú vášho prípadu. ', link('Ako prebieha implantácia v Crown Dental', '/sk/kezelesek/implantatum')),
    ],
  };
}
