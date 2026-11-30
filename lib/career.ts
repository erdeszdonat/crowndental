import type { SupportedLocale } from './serverSecurity';

export const CAREER_POSITIONS = [
  'Fogorvos',
  'Asszisztens',
  'Fogtechnikus',
  'Fogtechnikus tanuló',
  'Pácienskoordinátor',
] as const;

type CareerPosition = (typeof CAREER_POSITIONS)[number];

const positionLabels: Record<CareerPosition, Record<Exclude<SupportedLocale, 'hu'>, string>> = {
  Fogorvos: { en: 'Dentist', sk: 'Zubný lekár / zubná lekárka', de: 'Zahnarzt / Zahnärztin' },
  Asszisztens: { en: 'Dental assistant', sk: 'Zubný asistent / zubná asistentka', de: 'Zahnmedizinische Fachassistenz' },
  Fogtechnikus: { en: 'Dental technician', sk: 'Zubný technik / zubná technička', de: 'Zahntechniker/in' },
  'Fogtechnikus tanuló': { en: 'Trainee dental technician', sk: 'Študent/študentka zubnej techniky', de: 'Auszubildende/r in der Zahntechnik' },
  Pácienskoordinátor: { en: 'Patient coordinator', sk: 'Koordinátor/koordinátorka pacientov', de: 'Patientenkoordinator/in' },
};

export function isCareerPosition(position: string): position is CareerPosition {
  return CAREER_POSITIONS.some(value => value === position);
}

export function getCareerPositionLabel(position: string, locale: SupportedLocale): string {
  return locale === 'hu' || !isCareerPosition(position) ? position : positionLabels[position][locale];
}

export function getCareerExperienceLabel(experience: string | null | undefined): string {
  if (!experience) return 'Nincs megadva';
  // The old form submitted '0' automatically and the old dashboard used '5' for 5+ years.
  if (experience === '0') return '0 év (a korábbi űrlap alapértéke)';
  if (experience === '5') return '5 vagy több év';
  return /^\d+$/.test(experience) ? `${experience} év` : experience;
}
