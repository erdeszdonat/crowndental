import type { VeneerLocale } from '@/lib/veneerI18n';

export const stagePositions = [0, 0.24, 0.5, 0.78, 1] as const;
export const clamp = (n: number) => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
export const stageAt = (p: number) => p < .13 ? 0 : p < .32 ? 1 : p < .72 ? 2 : p < .90 ? 3 : 4;

type StudyCopy = {
  technique: string; title: [string, string]; region: string; live: string; static: string;
  steps: [string, string][]; chapter: string; play: string; pause: string; replay: string;
  compare: string; close: string; before: string; after: string; divider: string;
  model: string; skip: string; note: string; timeline: string;
  orbitHint: string; manualResult: string; showBefore: string;
};
export const studyCopy: Record<VeneerLocale, StudyCopy> = {
  hu: {
    technique: 'Direkt kompozit héjak', title: ['Egy mosoly', 'átalakulása.'], region: 'Felső fogív', live: '3D', static: 'Állókép',
    steps: [
      ['Kiindulás', 'Kis rés a metszőfogak között, eltérő élhossz és melegebb zománcárnyalat.'],
      ['Közelkép', 'A súrolófényben látszik, hol rövidebb a metszőél és hol változik a fog íve.'],
      ['Rétegzés', 'A kompozit közvetlenül a fogra épül. Rétegről rétegre telik ki a kopott él és szűkül a rés.'],
      ['Polírozás', 'A formázott felszín finomításával egyre tisztábban rajzolódik ki a visszavert fény.'],
      ['Eredmény', 'Nyolc fog új kontúrja, összehangolt árnyalatban. A választóvonallal összevetheti a két állapotot.']
    ],
    orbitHint:'A forgatáshoz húzza oldalra a modellt, vagy használja a bal és jobb nyílbillentyűt.',
    manualResult:'A nyolc fog árnyalata harmonikusabb, a metszőélek egyenletesebben követik a mosoly ívét.', showBefore:'Kiindulás megtekintése',
    chapter:'Szakasz', play:'Lejátszás', pause:'Szünet', replay:'Újrajátszás', compare:'Előtte / utána', close:'Összevetés bezárása',
    before:'Előtte', after:'Utána', divider:'Az előtte és utána nézet választóvonala', model:'A felső fogív és a közvetlenül a fogfelszínre épülő kompozit térbeli modellje.',
    skip:'A bemutató átugrása', note:'Illusztratív portré és kezelési modell. Az egyéni eredmények eltérhetnek.', timeline:'A kezelés szakaszai'
  },
  en: {
    technique:'Direct composite veneers', title:['Anatomy of', 'a smile.'], region:'Upper arch',live:'3D',static:'Still view',
    steps:[['Before','A small gap, uneven incisal edges and a warmer natural enamel shade.'],['Close-up','Raking light reveals the shorter edges and subtle changes in tooth contour.'],['Layering','Composite builds directly on each tooth, filling the worn edge and narrowing the gap layer by layer.'],['Polishing','Finishing the new surfaces brings their curves into focus as the light moves across them.'],['Result','Eight reshaped teeth in a coordinated shade. Move the divider to compare the two states.']],
    orbitHint:'To rotate, drag sideways or use the left and right arrow keys.',
    manualResult:'The eight teeth have a more even shade, and their edges follow the curve of the smile.', showBefore:'Show before',
    chapter:'Stage',play:'Play',pause:'Pause',replay:'Replay',compare:'Before / after',close:'Close comparison',before:'Before',after:'After',divider:'Before and after divider',model:'Three-dimensional upper arch showing composite built directly onto the teeth.',skip:'Skip the demonstration',note:'Illustrative portrait and treatment model. Individual results may vary.',timeline:'Treatment stages'
  },
  de: {
    technique:'Direkte Komposit-Veneers',title:['Wie ein Lächeln','sich wandelt.'],region:'Oberkiefer',live:'3D',static:'Standbild',
    steps:[['Ausgangslage','Eine kleine Lücke, unterschiedlich lange Schneidekanten und ein warmer Schmelzton.'],['Nahansicht','Streiflicht zeigt die kürzeren Schneidekanten und feine Unterschiede in der Zahnkontur.'],['Schichtung','Das Komposit wird direkt am Zahn aufgebaut. Die abgenutzte Kante wird ergänzt und die Lücke schließt sich schrittweise.'],['Politur','Mit der Politur treten die Konturen der neuen Oberflächen im Licht klarer hervor.'],['Ergebnis','Acht neu konturierte Zähne in abgestimmten Farbtönen. Mit dem Regler können Sie beide Ansichten vergleichen.']],
    orbitHint:'Zum Drehen seitlich ziehen oder die linke und rechte Pfeiltaste verwenden.',
    manualResult:'Die acht Zähne wirken farblich harmonischer. Ihre Schneidekanten folgen dem Bogen des Lächelns.', showBefore:'Ausgangslage zeigen',
    chapter:'Phase',play:'Abspielen',pause:'Pause',replay:'Wiederholen',compare:'Vorher / nachher',close:'Vergleich schließen',before:'Vorher',after:'Nachher',divider:'Trennlinie für den Vorher-Nachher-Vergleich',model:'Dreidimensionales Oberkiefermodell mit direkt auf die Zähne aufgetragenem Komposit.',skip:'Präsentation überspringen',note:'Porträt und Behandlungsmodell dienen der Veranschaulichung. Individuelle Ergebnisse können abweichen.',timeline:'Behandlungsphasen'
  },
  sk: {
    technique:'Priame kompozitné fazety',title:['Premena','úsmevu.'],region:'Horný zubný oblúk',live:'3D',static:'Statický pohľad',
    steps:[['Začiatok','Malá medzera medzi rezákmi, rozdielne dĺžky rezných hrán a teplejší odtieň skloviny.'],['Detail','Bočné svetlo odhalí kratšie rezné hrany a jemné rozdiely v tvare zubov.'],['Vrstvenie','Kompozit sa nanáša priamo na zub. Postupne dopĺňa opotrebovanú hranu a zužuje medzeru.'],['Leštenie','Po vyleštení svetlo zreteľnejšie zvýrazní nové obrysy zubov.'],['Výsledok','Osem zubov s novými obrysmi v zladenom odtieni. Posunutím deliacej čiary si môžete porovnať oba stavy.']],
    orbitHint:'Model otočíte potiahnutím do strán alebo ľavou a pravou šípkou na klávesnici.',
    manualResult:'Osem zubov má jednotnejší odtieň a ich rezné hrany plynulo kopírujú oblúk úsmevu.', showBefore:'Zobraziť pôvodný stav',
    chapter:'Fáza',play:'Prehrať',pause:'Pauza',replay:'Prehrať znova',compare:'Pred / po',close:'Zavrieť porovnanie',before:'Pred',after:'Po',divider:'Deliaca čiara zobrazenia pred a po',model:'Trojrozmerný model horného oblúka s kompozitom naneseným priamo na zuby.',skip:'Preskočiť ukážku',note:'Ilustračný portrét a model ošetrenia. Individuálne výsledky sa môžu líšiť.',timeline:'Fázy ošetrenia'
  }
};
