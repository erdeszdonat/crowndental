export const callbackWindows = ['am', 'pm', 'late'] as const;
export type CallbackWindow = typeof callbackWindows[number];

// Missing or null means no preference. An unexpected value is a malformed request.
export function parseCallbackWindow(value: unknown): CallbackWindow | null | undefined {
  if (value === undefined || value === null) return null;
  return callbackWindows.find(id => id === value);
}

export const callbackLabels = {
  hu: { any: 'Bármikor', am: 'Délelőtt', pm: 'Délután', late: '17 óra után' },
  en: { any: 'Any time', am: 'Morning', pm: 'Afternoon', late: 'After 5 pm' },
  sk: { any: 'Kedykoľvek', am: 'Dopoludnia', pm: 'Popoludní', late: 'Po 17. hodine' },
  de: { any: 'Jederzeit', am: 'Vormittags', pm: 'Nachmittags', late: 'Nach 17 Uhr' },
} as const;

export const bookingOptionsCopy = {
  hu: {
    callback: 'Mikor hívhatjuk vissza? (nem kötelező)',
    note: 'Igyekszünk a választott időszakban telefonálni. A kezelés időpontját külön egyeztetjük.',
    estimate: 'Az időpontkéréshez csatolt árbecslés',
    missing: 'Az árbecslés nincs csatolva. Folytathatja nélküle, vagy a kalkulátorból újra megnyithatja az űrlapot.',
    remove: 'Árbecslés eltávolítása',
    review: 'A látogatásom után kérek egy e-mailt, amelyben értékelhetem a rendelőt a Google-on.',
  },
  en: {
    callback: 'When would you prefer a call? (optional)',
    note: 'We will try to call during your preferred time. We will arrange the appointment separately.',
    estimate: 'Estimate to share with reception',
    missing: 'No estimate is attached. Continue without it or reopen this form from the calculator.',
    remove: 'Remove estimate',
    review: 'After my visit, please email me a link to review the clinic on Google.',
  },
  sk: {
    callback: 'Kedy vám máme zavolať? (nepovinné)',
    note: 'Pokúsime sa vám zavolať vo zvolenom čase. Termín ošetrenia si dohodneme osobitne.',
    estimate: 'Orientačná cena pre recepciu',
    missing: 'Odhad ceny nie je priložený. Pokračujte bez neho alebo formulár znova otvorte z kalkulačky.',
    remove: 'Odstrániť odhad ceny',
    review: 'Po návšteve mi pošlite e-mail s odkazom na hodnotenie ambulancie na Googli.',
  },
  de: {
    callback: 'Wann dürfen wir Sie zurückrufen? (optional)',
    note: 'Wir versuchen, Sie zur gewünschten Zeit anzurufen. Den Behandlungstermin vereinbaren wir separat.',
    estimate: 'Kostenschätzung für den Empfang',
    missing: 'Es ist keine Kostenschätzung beigefügt. Sie können ohne sie fortfahren oder das Formular über den Rechner erneut öffnen.',
    remove: 'Kostenschätzung entfernen',
    review: 'Bitte senden Sie mir nach meinem Besuch eine E-Mail, damit ich die Praxis auf Google bewerten kann.',
  },
} as const;
