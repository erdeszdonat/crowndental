import type { SupportedLocale } from './seo';

export const diagnosticClinicId = 'belvaros' as const;

export const diagnosticScans = [
  { id: 'kisrontgen', fee: 5000 },
  { id: 'panorama', fee: 8000 },
  { id: 'telerontgen', fee: 10000 },
  { id: 'cbct', fee: 20000 },
] as const;

export type DiagnosticTreatmentId = (typeof diagnosticScans)[number]['id'] | 'diagnosztika';
export const diagnosticTreatmentIds: readonly DiagnosticTreatmentId[] = [...diagnosticScans.map(scan => scan.id), 'diagnosztika'];

// These localized labels are persisted in appointments.treatment. Keep the existing panorama and CBCT labels readable.
export const diagnosticBookingLabels: Record<SupportedLocale, Record<DiagnosticTreatmentId, string>> = {
  hu: { kisrontgen: 'Kisröntgen (egy fogról)', panorama: 'Panoráma röntgen', telerontgen: 'Teleröntgen', cbct: 'CBCT (3D) felvétel', diagnosztika: 'Fogászati képalkotó diagnosztika' },
  en: { kisrontgen: 'Single-tooth X-ray', panorama: 'Panoramic X-ray', telerontgen: 'Lateral cephalometric X-ray', cbct: 'CBCT (3D) Scan', diagnosztika: 'Dental diagnostic imaging' },
  sk: { kisrontgen: 'Intraorálny RTG jedného zuba', panorama: 'Panoramatický RTG', telerontgen: 'Bočná kefalometrická snímka', cbct: 'CBCT (3D) snímka', diagnosztika: 'Zubná zobrazovacia diagnostika' },
  de: { kisrontgen: 'Einzelzahnröntgen', panorama: 'Panoramaröntgen', telerontgen: 'Fernröntgenseitenaufnahme', cbct: 'DVT-Aufnahme (3D)', diagnosztika: 'Zahnärztliche Bildgebung' },
};

export function isDiagnosticTreatmentId(value: unknown): value is DiagnosticTreatmentId {
  return diagnosticTreatmentIds.some(id => id === value);
}

// Historical bookings have only the translated label. Match a complete option, never a patient's free-text note.
export function diagnosticIdFromLabel(value: unknown) {
  return diagnosticTreatmentIds.find(id => Object.values(diagnosticBookingLabels).some(labels => labels[id] === value));
}
