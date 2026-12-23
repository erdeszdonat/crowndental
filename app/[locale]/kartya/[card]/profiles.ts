import type { HygienistId } from '@/lib/nfcCards';
import type { SupportedLocale } from '@/lib/seo';

export const profiles = {
  hu: {
    'ujvari-lili': 'Lilihez fogfehérítésre, fogkőeltávolításra, dentálhigiénés konzultációra vagy fogékszer felhelyezésére kérhet időpontot.',
    'wierl-eva': 'Évához kérhet időpontot afta lézeres kezelésére, lágylézer-terápiára és antimikrobiális fotodinámiás terápiára (aPDT).',
    'berber-waller-oxana': 'Oxánához Air Polishing fogtisztításra, prémium biofilm-terápiára, egyéni iTOP szájápolási oktatásra és kontrollra is kérhet időpontot.',
    basics: 'Alapkezelések',
    advanced: 'Air Polishing, biofilm és iTOP',
  },
  en: {
    'ujvari-lili': 'Request an appointment with Lili for teeth whitening, professional cleaning, a dental hygiene consultation or tooth gem placement.',
    'wierl-eva': 'Request an appointment with Éva for laser treatment of mouth ulcers, low-level laser therapy or antimicrobial photodynamic therapy (aPDT).',
    'berber-waller-oxana': 'Request an appointment with Oxána for air polishing, premium biofilm therapy, individual iTOP oral care coaching or a follow-up visit.',
    basics: 'Routine care',
    advanced: 'Air polishing, biofilm and iTOP',
  },
  sk: {
    'ujvari-lili': 'K Lili sa môžete objednať na bielenie zubov, odstránenie zubného kameňa, konzultáciu dentálnej hygieny alebo aplikáciu zubného šperku.',
    'wierl-eva': 'K Éve sa môžete objednať na laserové ošetrenie áft, terapiu mäkkým laserom alebo antimikrobiálnu fotodynamickú terapiu (aPDT).',
    'berber-waller-oxana': 'K Oxáne sa môžete objednať na pieskovanie zubov, prémiovú terapiu biofilmu, individuálnu inštruktáž ústnej hygieny iTOP alebo kontrolu.',
    basics: 'Základné ošetrenia',
    advanced: 'Pieskovanie, biofilm a iTOP',
  },
  de: {
    'ujvari-lili': 'Bei Lili können Sie einen Termin für Zahnaufhellung, Zahnsteinentfernung, eine Dentalhygiene-Beratung oder das Anbringen von Zahnschmuck anfragen.',
    'wierl-eva': 'Bei Éva können Sie einen Termin für die Laserbehandlung von Aphthen, eine Softlasertherapie oder eine antimikrobielle photodynamische Therapie (aPDT) anfragen.',
    'berber-waller-oxana': 'Bei Oxána können Sie einen Termin für Air-Polishing, Premium-Biofilmtherapie, eine individuelle iTOP-Mundpflegeschulung oder eine Nachkontrolle anfragen.',
    basics: 'Basisbehandlungen',
    advanced: 'Air-Polishing, Biofilm und iTOP',
  },
} satisfies Record<SupportedLocale, Record<HygienistId | 'basics' | 'advanced', string>>;
