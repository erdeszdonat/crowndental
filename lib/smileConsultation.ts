export type SmileTreatment = 'direkt-hej' | 'indirekt-hej' | 'hollywood-mosoly';
export type SmileSelection = { treatment: SmileTreatment; upper?: number; lower?: number };

export function isSmileTreatment(value: string | undefined): value is SmileTreatment {
  return value === 'direkt-hej' || value === 'indirekt-hej' || value === 'hollywood-mosoly';
}

export function isSmileLanding(pathname: string) {
  return /^\/(?:(?:hu|en|de|sk)\/)?(?:hollywood-mosoly|kezelesek\/(?:direkt-hej|indirekt-hej))\/?$/.test(pathname);
}

// The calculator and its embedded booking form share only the current page's memory.
let receiveSelection: ((selection: SmileSelection) => void) | undefined;

export function selectSmileConsultation(selection: SmileSelection) {
  receiveSelection?.(selection);
}

export function onSmileConsultation(callback: (selection: SmileSelection) => void) {
  receiveSelection = callback;
  return () => {
    if (receiveSelection === callback) receiveSelection = undefined;
  };
}

export function smileCountLabel(selection: SmileSelection | null, locale: 'hu' | 'en' | 'de' | 'sk') {
  if (!selection || selection.upper === undefined || selection.lower === undefined) return '';
  const { upper, lower } = selection;
  if (![upper, lower].every(n => Number.isInteger(n) && n >= 0 && n <= 10) || upper + lower < 1) return '';
  return {
    hu: `Kalkuláció · ${upper} felső és ${lower} alsó fog`,
    en: `Estimate · ${upper} upper and ${lower} lower teeth`,
    de: `Kalkulation · ${upper} Zähne oben und ${lower} unten`,
    sk: `Kalkulácia · horné zuby: ${upper}, dolné zuby: ${lower}`,
  }[locale];
}
