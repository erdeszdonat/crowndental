# Crown Dental · 2026. decemberi hírlevelek

Öt önálló magyar nyelvű Resend Broadcast sablon, egyenként HTML- és szöveges változatban. A címsorok és gombok képek nélkül is megjelennek. A hírlevelekben a hivatalos embléma e-mailhez készült JPEG-változata és a kampány mobilra méretezett fotóillusztrációi szerepelnek.

| Levél | Mire vezeti az olvasót? | Sablon |
| --- | --- | --- |
| Hollywood Smile | Egységárak, nyolcfogas árpélda, a két héjtípus | [HTML](drafts/01-hollywood-smile.html) · [Szöveg](drafts/01-hollywood-smile.txt) |
| Mosolystílusok | Forma és szín megbeszélése a konzultáción | [HTML](drafts/02-mosolystilusok.html) · [Szöveg](drafts/02-mosolystilusok.txt) |
| Direkt vagy porcelán? | Anyag, labor és azonos fogszámra számított költségek | [HTML](drafts/03-direkt-vagy-porcelan.html) · [Szöveg](drafts/03-direkt-vagy-porcelan.txt) |
| Ünnepek előtt | Időpont-egyeztetés a recepcióval, az aktuális kapacitás szerint | [HTML](drafts/04-unnepek-elott.html) · [Szöveg](drafts/04-unnepek-elott.txt) |
| A direkt héj ajánlatának zárása | 2026. december 31-ig elvégzett direkt héjas kezelések ára | [HTML](drafts/05-ev-vegi-ajanlat.html) · [Szöveg](drafts/05-ev-vegi-ajanlat.txt) |

A tárgysorváltozatok, a postaládában megjelenő előnézeti szövegek, a feladó és a válaszcím levélenként a [kampányadatokban](drafts/campaigns.json) találhatók. Az első levélhez öt tárgysor készült, a többihez két-két változat. Az ünnepek előtti levél kiküldéséről a recepció az akkori időpontlehetőségek alapján dönthet. A zárólevél dátuma kizárólag a direkt héjas kezelés időszakára vonatkozik.

## Piszkozatként használat a Resendben

A Crown Dental kezelői fiókjában az adott HTML-változatot Broadcast piszkozatként lehet használni. A sablon feladója **Crown Dental &lt;info@crowndental.hu&gt;**, válaszcíme **info@crowndental.hu**. Az API-s piszkozat létrehozásához a kiválasztott levél anyaga adja a `html`, `text`, `subject`, `preview_text`, `from` és `reply_to` mezőket. A szolgáltató a `{{{RESEND_UNSUBSCRIBE_URL}}}` helyére kiküldéskor teszi be a címzetthez tartozó leiratkozási hivatkozást. [Resend Broadcast API](https://resend.com/docs/api-reference/broadcasts/create-broadcast)

A kép- és kattintási hivatkozások a Crown Dental saját webhelyére mutatnak. A kampánymérés **resend / email**, a levélszintű azonosítók **dec26-01**–**dec26-05**. A címzett azonosítója vagy az egyéni kezelésválasztás nem kerül a kattintási hivatkozásokba. A képek útvonala az új webes verzió élesítésével válik elérhetővé a levelezőkliensek számára.

## Címzettek kiválasztása

A [belső lekérdezés](eligible-recipients.sql) a magyar nyelvű, igazolt űrlapforrásból feliratkozott, aktív és szinkronizált címeket adja vissza. Kihagyja azokat, akik a november–decemberi kezelési időszakban már időpontot kértek, illetve akiknek korábbi kérelme még visszahívásra vár. A lekérdezést minden tervezett kiküldéskor frissíteni kell.

A visszaadott címek és a Resendben **már meglévő, feliratkozott Crown Dental-kontaktok** metszete képezi az adott küldés szegmensét. A Resendben történt leiratkozás akkor is érvényes, ha a belső adatbázisban a korábbi feliratkozás látszik. Meglévő szegmens használatakor a korábban bevett, mára kieső címeket is el kell távolítani belőle. A tárgysorteszt csoportjai egymást kizáró minták legyenek. A Crown Mail Gateway a fel- és leiratkozást szinkronizálja. A sorozat külön kiküldési jóváhagyást igényel.

## Újragenerálás

A `node marketing/2026-12/build.mjs` parancs újra előállítja a sablonokat a közös webes héjárak és a decemberi kezelési időszak alapján. Az elkészült anyagok a `drafts` könyvtárba kerülnek. A program csak helyi fájlokat ír.
