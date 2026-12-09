import { patientGuideLinks } from './patientGuideLinks';

type Inline = string | { text: string; href?: string; bold?: boolean };
const link = (text: string, href: string): Inline => ({ text, href });
const strong = (text: string): Inline => ({ text, bold: true });

function block(style: 'h2' | 'normal', parts: Inline[]) {
  const markDefs: { _type: 'link'; _key: string; href: string }[] = [];
  const children = parts.map((part, index) => {
    const value = typeof part === 'string' ? { text: part } : part;
    const marks = value.bold ? ['strong'] : [];
    if (value.href) {
      const key = 'link-' + index;
      markDefs.push({ _type: 'link', _key: key, href: value.href });
      marks.push(key);
    }
    return { _type: 'span', _key: 'span-' + index, text: value.text, marks };
  });
  return { _type: 'block', style, markDefs, children };
}

const paragraph = (...parts: Inline[]) => block('normal', parts);
const heading = (text: string) => block('h2', [text]);

export const patientGuidePosts = [
  {
    slug: patientGuideLinks.chippedTooth.slug,
    title: patientGuideLinks.chippedTooth.label,
    seoTitle: "Letört fog helyreállítása Esztergomban – fogtömés vagy korona?",
    seoDescription: "Mikor lehet egy letört fogat töméssel felépíteni? Mit vizsgál a fogorvos, mit jelent a korona, és milyen költségeket érdemes tisztázni az első viziten?",
    excerpt: "Egy metszőfog lepattant széle és egy nagy tömés mellett letört rágófog más helyreállítást igényelhet. Mit érdemes megkérdezni a vizsgálaton?",
    category: "professional",
    publishedAt: "2026-12-09",
    imageUrl: "https://cdn.sanity.io/images/h68mmabs/production/d89c537b48e8a2c8022c776d77c74e6b5633538f-5760x3840.jpg",
    mainImage: { alt: "Fogászati kezelés a rendelőben" },
    content: [
      paragraph("Ha letört egy darab a fogából, akkor is érdemes megmutatnia fogorvosnak, ha csak az érdes széle zavarja. Mondja el, mikor történt, volt-e már tömés a fogban, és érzékeny-e most hidegre vagy ráharapásra. A vizsgálat célja annak megállapítása, hogy a sérülés meddig ér, és mennyi ép foganyag maradt."),
      heading("Mikor építhető fel a fog tömőanyaggal?"),
      paragraph("Ha egy kisebb darab hiányzik, és a megmaradt fogfalak elég erősek, a hiányzó részt a fogorvos fogszínű tömőanyaggal pótolhatja. Az esztergomi rendelő ", link("fogtömés oldalán", "/kezelesek/fogtomes"), " megtalálja a kezelés tájékoztató árát és az időpontkérés lehetőségét."),
      heading("Mit ad hozzá a korona?"),
      paragraph("Nagyobb törésnél előfordulhat, hogy a megmaradt fogfalak rágáskor már nem tartanák meg biztonságosan az új tömést. A korona körülveszi a fog előkészített részét. A vizsgálaton érdemes megkérdezni, mennyi foganyag tartható meg, szükség van-e ideiglenes pótlásra, és hány alkalommal kell visszajönni. ", link("Hogyan készül a korona a Crown Dental saját laborjával?", "/kezelesek/koronak-hidak")),
      heading("Milyen időpontot kérjek?"),
      paragraph("Ha még nem tudja, hogy tömésre vagy koronára lesz szüksége, kérjen ", link("vizsgálatot a letört fog miatt", "/idopont?kezeles=allapotfelmeres"), ". Az online kérés után a rendelő egyezteti a pontos időpontot. Erős fájdalom vagy friss baleset esetén telefonon jelezze a panaszt. ", link("A Crown Dental elérhetőségei", "/kapcsolat")),
      paragraph(link("Az NHS tájékoztatója a letört fog ellátásáról", "https://www.nhs.uk/conditions/chipped-broken-or-cracked-tooth/"), " · ", link("A Cleveland Clinic összefoglalója a fogkoronáról", "https://my.clevelandclinic.org/health/procedures/10923-dental-crowns")),
    ],
  },
  {
    slug: patientGuideLinks.sensitiveCleaning.slug,
    title: patientGuideLinks.sensitiveCleaning.label,
    seoTitle: "Fogkőeltávolítás érzékeny fogakkal – az első alkalom Esztergomban",
    seoDescription: "Mit mondjon el a dentálhigiénikusnak, melyik tisztítást válassza az időpontkérőn, és mikor érdemes előbb fogorvosi vizsgálatot kérni?",
    excerpt: "Hidegre nyilall egy foga, vagy egy korábbi tisztítás volt kellemetlen? Így készülhet az első alkalomra, és így választhat az ultrahangos tisztítás és a porpolírozás között.",
    publishedAt: "2026-12-09",
    category: "professional",
    imageUrl: "https://www.crowndental.hu/images/blog/air-polishing-kavefolt.webp",
    mainImage: { alt: "Fogászati tükör és porpolírozó kézidarab" },
    content: [
      paragraph("Ha korábban kellemetlen volt a fogkőeltávolítás, már a kezelés elején mondja el, pontosan hol és mit érzett. Hasznosabb információ például az, hogy a bal alsó fogainál a hideg víz nyilallást vált ki, mint pusztán annyi, hogy érzékenyek a fogai."),
      heading("Mi történik az első alkalommal?"),
      paragraph("A dentálhigiénikus megnézi, hol található fogkő vagy felszíni elszíneződés. Mielőtt elkezdődik a tisztítás, mutassa meg az érzékeny területet, és beszéljenek meg egy kézjelet, amellyel szünetet kérhet. Ha egy adott fog frissen kezdett fájni vagy ráharapásra is érzékeny, ezt már az időpont egyeztetésekor jelezze. A rendelő segít eldönteni, szükséges-e előbb ", link("fogorvosi vizsgálat", "/kezelesek/allapotfelmeres"), "."),
      heading("Ultrahangos tisztítás vagy porpolírozás?"),
      paragraph("Az ultrahangos fogkőeltávolítás a kemény lerakódásokat távolítja el. Ha a fogak felszínén lévő elszíneződések is zavarják, választhat porpolírozással kiegészített kezelést. Az ultrahangos tisztítás díja 15 000 Ft állcsontonként, a porpolírozással kiegészített kezelésé 20 000 Ft állcsontonként. Az időpontkérőben a két lehetőség külön szerepel."),
      paragraph(link("Ultrahangos fogkőeltávolításra kérek időpontot", "/idopont?kezeles=fogko"), " · ", link("A porpolírozás menete és ára", "/kezelesek/air-polishing")),
      heading("Mit kérdezzek a tisztítás végén?"),
      paragraph("Kérje meg a dentálhigiénikust, hogy mutassa meg, hogyan tisztíthatja otthon az érzékeny fognyakat vagy a nehezen elérhető fogközt. Ha a kezelést követően az érzékenység tartós vagy erősödik, keresse a rendelőt. ", link("A Dorset County Hospital betegtájékoztatója a dentálhigiéniai vizitről", "https://dchft.nhs.uk/leaflets/your-visit-to-the-dental-hygienist/")),
    ],
  },
  {
    slug: patientGuideLinks.hygiene.slug,
    title: patientGuideLinks.hygiene.label,
    seoTitle: "Dentálhigiénia Esztergomban – melyik időpontot válasszam?",
    seoDescription: "Porpolírozás, Prémium Biofilm Terápia vagy iTOP? Három konkrét példa segít eligazodni a rendelői fogtisztítás és az egyéni szájápolási oktatás között.",
    excerpt: "A kávéfoltokat szeretné eltüntetni, megkeresné a fogmosáskor kihagyott részeket, vagy megtanulná tisztítani a hídja alját? Mutatjuk, melyikre milyen időpontot kérhet.",
    publishedAt: "2026-11-25",
    category: "professional",
    imageUrl: "https://www.crowndental.hu/images/blog/air-polishing-kavefolt.webp",
    mainImage: { alt: "Porpolírozó kézidarab, finom por és fogászati tükör egy csésze kávé mellett" },
    content: [
      paragraph("A rendelői tisztítás és a szájápolási oktatás két külön alkalom. A választás attól függ, miért jönne. A fogfelszíneket szeretné megtisztíttatni? Megnézné a tükörben, hol marad lepedék fogmosás után? Vagy azt gyakorolná, hogyan érheti el otthon a hátsó fogközeit?"),
      heading("„A kávé nyomait látom a fogaimon.”"),
      paragraph("Ha felszíni elszíneződés zavarja, és fogkőeltávolítást is szeretne, kérhet ", link("ultrahangos fogkőeltávolítást porpolírozással", "/kezelesek/air-polishing"), ". A kemény fogkövet ultrahanggal távolítjuk el, a puha lepedéket és a felszíni foltokat víz, levegő és finom por segítségével tisztítjuk le. Ezután jobban érvényesülhet a fog természetes színe. Ha ennél világosabb árnyalatot szeretne, arról külön ", link("fogfehérítési konzultáción", "/kezelesek/fogfeherites"), " érdemes beszélni."),
      paragraph(link("Fogkőeltávolítást és porpolírozást kérek", "/idopont?kezeles=air-polishing")),
      heading("„Szeretném látni, hol marad ki egy rész fogmosáskor.”"),
      paragraph("A ", link("Prémium Biofilm Terápia", "/kezelesek/premium-biofilm-terapia"), " során a higiénikus megfesti a lepedéket. A tükörben Ön is láthatja például, hogy az ínyszél mellett vagy két fog találkozásánál maradt-e belőle. A festés irányítja a porpolírozást. A kemény fogkövet szükség szerint eltávolítjuk, majd megmutatjuk, melyik területre figyeljen otthon."),
      paragraph(link("Plakkfestéses biofilm-terápiára kérek időpontot", "/idopont?kezeles=premium-biofilm-terapia")),
      heading("„Van fogköztisztító kefém, de a hidam alatt elakadok vele.”"),
      paragraph("Ha az otthoni mozdulatot szeretné begyakorolni, válassza az ", link("egyéni iTOP szájápolási oktatást", "/kezelesek/itop"), ". Berber-Waller Oxánával a saját fogain próbálhatja ki, melyik kefe fér be kényelmesen, és milyen irányból éri el vele a kérdéses részt. Az első alkalomra a most használt keféit is elhozhatja. Ha már járt iTOP-on, és egy nehezebb fogközhöz vagy a kefemérethez kér segítséget, válassza a kontrollt."),
      paragraph(link("Első iTOP-alkalmat kérek", "/idopont?kezeles=itop"), " · ", link("iTOP-kontrollra jelentkezem", "/idopont?kezeles=itop-kontroll")),
      heading("Hogyan olvassa az árlistát?"),
      paragraph("A porpolírozással kiegészített fogkőeltávolítás és a Prémium Biofilm Terápia díját állcsontonként tüntetjük fel. Ha felül és alul is kéri a tisztítást, nézze a két állcsontra vonatkozó összeget. Az iTOP-nál egy teljes oktatási alkalomra vagy egy kontrollra szól az ár. ", link("A Crown Dental aktuális árai", "/kezelesek")),
      paragraph(link("A Curaden Academy ismertetője az iTOP-ról", "https://curadenacademy.com/en/faq"), " · ", link("Szakirodalmi áttekintés a porpolírozásról", "https://pubmed.ncbi.nlm.nih.gov/23986410/")),
    ],
  },
  {
    slug: patientGuideLinks.itop.slug,
    title: "Fogmosás fogszabályzóval, híddal vagy implantátummal – mit tanulhat az iTOP-on?",
    seoTitle: "iTOP Esztergomban – szájápolás fogpótlás és fogszabályozás után",
    seoDescription: "Egy óra Berber-Waller Oxánával és 7 darabos Curaprox csomag 25 000 Ft-ért. Szájápolás fogszabályzó, korona, híd vagy implantátum mellett. Kontroll 15 000 Ft.",
    excerpt: "Hogyan fér be a kefe a híd alá vagy a retenciós drót mellé? Az esztergomi iTOP-on Oxánával a saját fogain gyakorolhat, és hazaviheti a személyesen kiválasztott keféket.",
    category: "professional",
    imageUrl: "https://www.crowndental.hu/images/blog/biofilmfestes-fogmosas-utan.webp",
    mainImage: { alt: "Dentálhigiénikus fogsormintán mutatja meg a fogköztisztító kefe használatát" },
    content: [
      paragraph("A tükörben jól látszik a korona felszíne. A széle az íny mellett, a híd alatti terület vagy a fogak mögé ragasztott retenciós drót már nehezebben. Honnan tudhatja, hogy jó helyen jár a kefével? Az esztergomi Crown Dentalnál az ", link("egyéni iTOP szájápolási oktatáson", "/kezelesek/itop"), " erre egy teljes órát szánunk. ", link("Berber-Waller Oxána iTOP-képzett dentálhigiénikus", "/kartya/berber-waller-oxana"), " ezalatt végig csak Önnel foglalkozik. A saját fogain gyakorolhat, azokkal az eszközökkel, amelyeket utána hazavisz."),
      heading("Fogpótlás után – hogyan tisztítható a korona széle és a híd alja?"),
      paragraph("Koronánál érdemes megmutatnia Oxánának, hogyan vezeti végig a fogkefét az ínyszélen. Hídnál egy másik kérdés is felmerül: melyik oldalról lehet benyúlni a foghiányt áthidaló tag alá? Az alkalmon tükörben követheti a mozdulatot, majd maga is kipróbálhatja a saját hídján. Kivehető fogpótlásnál a pótlás tisztítását és a megmaradt fogak ápolását külön átbeszélhetik. ", link("Koronák és hidak a Crown Dentalnál", "/kezelesek/koronak-hidak")),
      heading("Implantátum után – mit érdemes begyakorolni?"),
      paragraph("Amikor megkapja az implantátumra készült koronát vagy hidat, az otthoni ápolásban külön figyelmet igényel az a rész, ahol a pótlás az ínnyel találkozik. Oxána segít olyan eszközt választani, amely a saját pótlása mellett is kíméletesen elfér. Ha a beültetés friss, a seb ápolásában és az eszközös tisztítás megkezdésében a kezelőorvos utasítását kövesse. ", link("Az implantáció menete Esztergomban", "/kezelesek/implantatum"), " · ", link("Az implantátumok otthoni ápolásának szakmai háttere (SDCEP)", "https://www.periodontalcare.sdcep.org.uk/media/vjgfn5ak/sdcep-prevention-and-treatment-of-periodontal-diseases-in-primary-care-2nd-edition-nov-2025.pdf")),
      heading("Fogszabályozás alatt és a készülék levétele után"),
      paragraph("Rögzített fogszabályzónál a drót alatt és a hátsó bracketek két oldalán is maradhat lepedék. Az alkalomra hozhat egy konkrét kérdést: például hogyan fordítsa a kefét a legutolsó bracketnél. Ha már lekerült a készülék, de a metszőfogak mögött retenciós drót maradt, az ahhoz illő fogköztisztítást gyakorolhatja. Átlátszó sín viselésekor a sín kivétele utáni rutinon dolgozhatnak együtt. ", link("Fogszabályozási lehetőségek", "/kezelesek/fogszabalyozas"), " · ", link("Az Amerikai Fogszabályozó Szövetség otthoni ápolási útmutatója", "https://aaoinfo.org/whats-trending/orthodontic-care-between-visits/")),
      heading("Mi van a 25 000 Ft-os első iTOP-alkalomban?"),
      paragraph(strong("60 perc egyéni oktatás és egy 7 darabos Curaprox szájápolási csomag."), " Az első alkalom díja a teljes csomagot tartalmazza. Hazavihet 1 Ultra Soft fogkefét és 6 Prime fogköztisztító kefét, két méretből 3–3 darabot. Oxánával végigveszik, melyik méretet melyik fogköznél használja. Még a rendelőben, tükör előtt kipróbálja a mozdulatot, így otthon már ismerős lesz."),
      paragraph(link("Első iTOP-alkalmat kérek szájápolási csomaggal – 25 000 Ft", "/idopont?kezeles=itop"), " · ", link("A Curaden Academy ismertetője az iTOP-módszerről", "https://curadenacademy.com/en/faq")),
      heading("Mikor válassza az iTOP Control alkalmat?"),
      paragraph("Ha már járt iTOP-oktatáson, és volt ideje otthon gyakorolni, a ", strong("30 perces iTOP Control díja 15 000 Ft"), ". Hozza el a használt keféit, és mutassa meg azt a helyet, ahol elakad. Megnézik, megfelelő-e még a méret, és azzal töltik a fél órát, amiben személyes segítségre van szüksége. ", link("Időpontot kérek iTOP Controlra Oxánához", "/idopont?kezeles=itop-kontroll")),
    ],
  },
  {
    slug: patientGuideLinks.voucher.slug,
    _updatedAt: "2026-11-25",
    title: "Milyen összegű fogászati ajándékutalványt válasszon karácsonyra?",
    seoTitle: "Fogászati ajándékutalvány karácsonyra – melyik összeget válasszam?",
    seoDescription: "Mire elég 10, 30 vagy 90 ezer forint a Crown Dentalnál? Útmutató a karácsonyi fogászati utalvány kiválasztásához, nyomtatásához és esztergomi átvételéhez.",
    excerpt: "Mit ajándékozhat 10, 30 vagy 90 ezer forintból? Kezelési példák, névre szóló PDF és nyomtatott átvétel Esztergomban.",
    category: "magazine",
    imageUrl: "https://www.crowndental.hu/images/blog/karacsonyi-fogaszati-ajandekutalvany.webp",
    mainImage: { alt: "A Crown Dental karácsonyi ajándékutalványának téli mintája" },
    content: [
      paragraph("Ha valaki régóta emlegeti, hogy szeretne elmenni fogfehérítésre, könnyű neki ajándékot választani. De mekkora összeget írjon a karácsonyi utalványra, ha csak annyit tud, hogy a párja januárban végre eljutna fogorvoshoz? A Crown Dental ajándékutalványán Ön az összeget választja ki. Hogy végül milyen kezelésre fordítja, azt a megajándékozott a fogorvossal egyeztetheti. Az értéket 10 000 és 500 000 Ft között, 5 000 Ft-os lépésekben állíthatja be."),
      heading("Mire elég 10 000, 30 000 vagy 90 000 forint?"),
      paragraph(
        strong("10 000 Ft"),
        " a jelenlegi árlistán egy ",
        link("fogászati elővizsgálat és kezelési terv", "/kezelesek/allapotfelmeres"),
        " díja. Akkor lehet jó választás, ha az első lépéshez szeretne hozzájárulni, és a megajándékozott még nem tudja, milyen kezelésre lesz szüksége. ",
        link("10 000 Ft-os utalvány kiválasztása", "/karacsonyi-utalvanyok?osszeg=10000#utalvany-vasarlas"),
      ),
      paragraph(
        strong("30 000 Ft"),
        " fedezi mindkét állcsont ultrahangos fogkőeltávolítását. Ha a megajándékozott a ",
        link("prémium biofilm-terápiát", "/kezelesek/premium-biofilm-terapia"),
        " említette, annak jelenlegi díja két állcsontra 50 000 Ft. ",
        link("30 000 Ft-os utalvány kiválasztása", "/karacsonyi-utalvanyok?osszeg=30000#utalvany-vasarlas"),
        " · ",
        link("50 000 Ft-os utalvány kiválasztása", "/karacsonyi-utalvanyok?osszeg=50000#utalvany-vasarlas"),
      ),
      paragraph(
        strong("90 000 Ft"),
        " a ",
        link("rendelői, lámpás fogfehérítés", "/kezelesek/fogfeherites"),
        " jelenlegi díja mindkét fogívre. A fogorvos vizsgálatkor tudja megmondani, hogy az adott fogaknál megfelelő-e a fehérítés. Az összeg kiválasztásához itt találja a teljes ",
        link("fogászati árlistát", "/kezelesek"),
        ". ",
        link("90 000 Ft-os utalvány kiválasztása", "/karacsonyi-utalvanyok?osszeg=90000#utalvany-vasarlas"),
      ),
      heading("Hogyan kerül az ajándék a fa alá?"),
      paragraph("A vásárláskor tetszés szerint ráírathatja az utalványra a megajándékozott nevét. Ha titoknak szánja, a számlázási e-mail-címhez a saját címét adja meg. Elektronikus átvételnél erre érkezik a nyomtatható, A5-ös PDF. A számlát a Számlázz.hu külön levélben küldi."),
      paragraph(
        "Ha kész, nyomtatott példányt szeretne, válassza a személyes átvételt. A fizetést követő harmadik naptári naptól, nyitvatartási időben veheti át belvárosi rendelőnkben, a ",
        strong("2500 Esztergom, Petőfi Sándor utca 11."),
        " alatt. Az első átvételi napot a visszaigazolásban is megtalálja.",
      ),
      paragraph("Az utalvány a fizetéstől számított egy évig, egy alkalommal használható fel bármelyik Crown Dental rendelőben adómentes fogászati kezelésre (ez rendelőinkben minden fogászati kezelést jelent). Boldog karácsonyt kívánunk!"),
      paragraph(link("Kiválasztom a karácsonyi utalvány összegét", "/karacsonyi-utalvanyok#utalvany-vasarlas")),
    ],
  },
  {
    slug: patientGuideLinks.orthodontics.slug,
    title: "Lehet fogszabályozóm, ha már van koronám vagy implantátumom?",
    seoTitle: "Fogszabályozás koronával vagy implantátummal | Crown Dental",
    seoDescription: "Saját fogon áll a koronája, vagy implantátumon? Ettől függ, mit lehet mozgatni. Mutatjuk, mit érdemes tisztázni a fogszabályozási konzultáción.",
    excerpt: "A koronás saját fog és az implantátum másképp viselkedik. Mit jelent ez a fogszabályozás tervezésénél?",
    category: "professional",
    imageUrl: "https://cdn.sanity.io/images/h68mmabs/production/cc628a46ca6b45d189e34d6c246771820a468f16-4302x6453.jpg",
    mainImage: { alt: "A Crown Dental fogszabályozási oldalának nyitóképe" },
    content: [
      paragraph("Két korona a tükörben egyformának tűnhet, miközben az egyik saját fogon, a másik implantátumon áll. Fogszabályozásnál ez fontos különbség. Meglévő korona vagy implantátum mellett is szóba jöhet fogszabályozás. A tervezés azzal kezdődik, hogy a fogszabályozó orvos megnézi, mi tartja a pótlást, és melyik fog helyzetén szeretne változtatni."),
      heading("Ha a korona saját fogon áll"),
      paragraph(
        "A koronával borított saját fog a gyökerével együtt mozdulhat el a kezelés során. Például ha egy koronás metszőfog kissé elfordult, a konzultáción meg lehet vizsgálni, hogy a fog elfordítása hogyan hatna az alsó és felső fogak érintkezésére. A döntéshez számít a fogágy állapota, a korona illeszkedése és a szomszédos fogak helyzete is. ",
        link("Az Amerikai Fogszabályozó Szövetség betegtájékoztatója", "https://aaoinfo.org/resources/faqs/page/28/"),
      ),
      heading("Ha a korona implantátumon áll"),
      paragraph(
        "A csontban rögzült implantátum helye fogszabályozás közben adott. A körülötte álló saját fogak mozgatását ehhez a ponthoz igazítják. Ha például a hátsó rágófog helyén van implantátum, az elülső torlódás rendezése még szóba jöhet. A megvalósíthatóságot az dönti el, mennyi hely kell a mozgáshoz, és hogyan záródnának utána a fogak. ",
        link("Az AAO ismertetője az implantátumokról", "https://aaoinfo.org/resources/glossary-of-orthodontic-terms/"),
      ),
      heading("Ha az implantátum még csak terv"),
      paragraph(
        "Az ",
        link("implantátum beültetése", "/kezelesek/implantatum"),
        " előtt érdemes összehangolni a fogpótlást és a fogszabályozást. Egy hiányzó fog helyén maradhat rés, miközben a szomszédos fogak már bedőltek. Ilyenkor a fogszabályozás egyik célja lehet, hogy megfelelő helyet készítsen a pótlásnak. A két kezelést végző orvos ennek alapján javasolhat sorrendet.",
      ),
      paragraph(
        "Az esztergomi konzultációra hozza magával a korábbi kezelési tervét vagy az implantátumhoz kapott dokumentumot, ha megvan. Érdemes a saját célját is elmondania: például azt, hogy az elfordult első fog zavarja, vagy a hiány helyére szeretne később pótlást. Így a megbeszélés rögtön arra irányulhat, amiért eljött. ",
        link("Fogszabályozási lehetőségek a Crown Dentalnál", "/kezelesek/fogszabalyozas"),
        " A készülékekről és a kontrollokról a ",
        link("fogszabályozási módszereket és árakat bemutató cikkünkben", "/blog/a-fogszabalyozas-menete-modszerek-es-arak-attekintese-crown-dental"),
        " olvashat.",
      ),
      paragraph(link("Időpontot kérek fogszabályozási konzultációra", "/idopont?kezeles=fogszabalyozas")),
    ],
  },
  {
    slug: patientGuideLinks.dentures.slug,
    title: "Mozog a kivehető fogsorom. Segíthet az alábélelés?",
    seoTitle: "Mozog a kivehető fogsor? Alábélelés és javítás Esztergomban",
    seoDescription: "Étkezéskor billeg a korábban kényelmes fogsor? Ebből látszik, mikor segíthet az alábélelés, mi indokolhat cserét, és mennyibe kerül a kezelés Esztergomban.",
    excerpt: "Ha a korábban kényelmes fogsor már billeg vagy nyomja az ínyt, nem mindig kell újat készíteni. Mikor jön szóba alábélelés, javítás vagy csere?",
    category: "professional",
    imageUrl: "https://cdn.sanity.io/images/h68mmabs/production/7d6f9d82f99f01727f37914d0af959be59366f7f-4480x6720.jpg",
    mainImage: { alt: "A Crown Dental fogsorkészítést bemutató oldalának nyitóképe" },
    content: [
      paragraph("Ha a felső fogsora évekig jól tartott, most viszont beszéd közben elenged, érthető, ha rögtön egy új fogsor árát kezdi keresni. A régi pótlást érdemes magával vinni egy vizsgálatra. A fogorvos abból, hogyan billen meg harapáskor és hol nyomja az ínyt, sokszor többet megtud, mint abból, hogy hány éve készült."),
      heading("Mit változtat meg az alábélelés?"),
      paragraph(
        "A kivehető fogsor belső felszíne készítéskor az íny és az alatta lévő állcsont formájához illeszkedik. Ez a forma idővel változhat. Az alábéleléskor a fogsor íny felőli oldalát igazítják a jelenlegi felszínhez. A műfogak megmaradnak. Ez akkor lehet jó megoldás, ha elsősorban a felfekvés romlott, miközben a fogsor alapja, a műfogak és a harapás még megfelelőek. ",
        link("Az Amerikai Fogpótlástani Kollégium betegtájékoztatója", "https://www.gotoapro.org/dentures-faq/"),
      ),
      heading("Mikor merül fel javítás vagy csere?"),
      paragraph(
        "Egy letört műfog, a megrepedt alaplemez és a lazán illeszkedő fogsor három különböző probléma. Az első kettőnél javításra lehet szükség. Ha a műfogak rágófelszíne is elkopott, vagy a harapás már nem megfelelő, az alábéleléstől önmagában nem várható kényelmes rágás. Ilyenkor új fogsor készítése is indokolt lehet. ",
        link("Szakmai állásfoglalás a fogsorcseréről", "https://www.prosthodontics.org/about-acp/position-statement-the-frequency-of-denture-replacement/"),
      ),
      heading("Mennyibe kerül, és mit vigyen a vizsgálatra?"),
      paragraph(
        "A Crown Dental árlistáján a fogsor alábélelése ",
        strong("25 000 Ft"),
        ", a teljes kivehető fogsor pedig ",
        strong("110 000 Ft állcsontonként"),
        ". Az utóbbi összeg egy felső vagy egy alsó fogsor díja. A vizsgálaton tudjuk megmondani, az Ön meglévő pótlásán melyik beavatkozás segíthet. ",
        link("Fogsorok és aktuális díjak", "/kezelesek/fogsor"),
        " A csere mérlegeléséhez olvassa el, ",
        link("mitől függ a felső teljes fogsor ára", "/blog/cuppanos-fogsor-arak-2026-ban-mennyibe-kerul-egy-stabil-kiveheto-fogsor"),
        ".",
      ),
      paragraph("Hozza el a használt fogsorát, és ha külön felső és alsó pótlást visel, mindkettőt. Jegyezze meg, mikor mozdul el: már beszédnél, az első falatnál vagy csak az egyik oldalon rágva. Ha ugyanott ismételten sebet okoz, ezt is mutassa meg. Ezek a részletek segítenek megtalálni, min kell változtatni."),
      paragraph(link("Időpontot kérek a fogsorom vizsgálatára", "/idopont?kezeles=fogsor")),
    ],
  },
  {
    slug: patientGuideLinks.filling.slug,
    title: "Kiesett a fogtömésem. Mit tegyek, ha még nem fáj?",
    _updatedAt: "2026-12-09",
    seoTitle: "Kiesett a fogtömés? Teendők és a tömés ára Esztergomban",
    seoDescription: "Kiesett a fogtömése, de nem fáj a foga? Olvassa el, hogyan kímélje a vizsgálatig, milyen tünettel telefonáljon még aznap, és mennyibe kerülhet az új tömés.",
    excerpt: "Mit tehet, ha kiesett egy tömés, de a foga még nem fáj? Így kímélje a vizsgálatig, és ezekkel a tünetekkel kérjen sürgős segítséget.",
    category: "professional",
    imageUrl: "https://cdn.sanity.io/images/h68mmabs/production/d89c537b48e8a2c8022c776d77c74e6b5633538f-5760x3840.jpg",
    mainImage: { alt: "A Crown Dental fogmegtartó kezeléseit bemutató oldalának nyitóképe" },
    content: [
      paragraph("Ebéd után a nyelvével egy éles peremet érez a régen tömött fogán. A fog nem fáj, de valami megváltozott. Ilyenkor kérjen fogorvosi időpontot akkor is, ha jól tud rágni. Otthon nehéz megkülönböztetni, hogy a tömés esett-e ki, vagy a mellette lévő fogfalból tört le egy darab. A megmaradt foganyag állapota dönti el, hogyan lehet helyreállítani a fogat."),
      heading("Hogyan kímélheti a fogat a vizsgálatig?"),
      paragraph(
        "Puha fogkefével továbbra is óvatosan tisztítsa a területet. Rágjon inkább a másik oldalon, különösen, ha kemény vagy ropogós ételt eszik. Ha a hideg ital vagy a forró leves nyilallást vált ki, válasszon langyosat. A rendelőnek hasznos információ, hogy az érzékenység az inger elmúltával megszűnik-e, vagy a fog utána is fáj. ",
        link("Betegtájékoztató a kiesett tömésről", "https://primarycareone.nhs.wales/files/dental-posters/lost-filling-pdf/"),
      ),
      heading("Mikor telefonáljon még aznap?"),
      paragraph(
        "Erősödő fájdalom, láz vagy arcduzzanat esetén még aznap kérjen ",
        link("sürgős fogászati ellátást", "/blog/fogaszati-ugyelet-esztergomban-2026"),
        ". Telefonon mondja el a tüneteit, hogy az ellátó megítélhesse a sürgősséget. Ha a száj vagy a nyak duzzanata miatt nehezen kap levegőt vagy nehezen nyel, azonnal hívja a ",
        strong("112-t"),
        ". ",
        link("Egészségvonal – fogfájdalom és arcduzzanat", "https://egeszsegvonal.gov.hu/egeszseg-a-z/f/fogfajas-es-az-arc-feldagadasa.html"),
      ),
      heading("Elég lehet egy új tömés?"),
      paragraph(
        "Ha elegendő ép fogfal maradt, a fog sok esetben újra felépíthető tömőanyaggal. Nagyobb törésnél más helyreállítás, például korona is szóba jöhet. A fogorvos megvizsgálja a megmaradt fogfalakat és szükség esetén röntgenfelvételt kér. Egy kiesett tömésből önmagában még nem következik, hogy a fog ",
        link("gyökérkezelésre", "/kezelesek/gyokerkezeles"),
        " szorul.",
      ),
      paragraph(
        "A Crown Dental esztergomi rendelőjében a ", link("fogtömés", "/kezelesek/fogtomes"), " díja ",
        strong("30 000–35 000 Ft"),
        ". Ez a tömés ára. A vizsgálat, az esetleg szükséges röntgen és egy más típusú helyreállítás díját külön érdemes egyeztetni. Időpontkéréskor válassza a „Fogtömés” lehetőséget. ",
        link("A rendelő aktuális árlistája", "/kezelesek"),
      ),
      paragraph(link("Időpontot kérek fogtöméshez", "/idopont?kezeles=fogtomes")),
    ],
  },
].map(post => ({
  ...post,
  _id: post.slug,
  language: 'hu',
  publishedAt: post.publishedAt ?? '2026-11-24',
  _updatedAt: post._updatedAt ?? post.publishedAt ?? '2026-11-24',
  authorName: 'Crown Dental',
  content: post.content.map((item, index) => ({ ...item, _key: 'block-' + index })),
}));
