import { staffDocumentDefinitions } from './catalog';

type StaffFormField = {
  /** The AcroForm field name in the PDF template. */
  name: string;
  label: string;
  type?: 'text' | 'textarea';
  width?: 'full' | 'third';
  inputMode?: 'numeric';
  placeholder?: string;
};

export type StaffFormDefinition = {
  id: string;
  title: string;
  templateUrl: string;
  filename: string;
  sections: ReadonlyArray<{
    title: string;
    fields: ReadonlyArray<StaffFormField>;
  }>;
  printNote?: string;
};

const certificate = staffDocumentDefinitions.find(item => item.id === 'orvosi-igazolas')!;

export const medicalCertificateForm: StaffFormDefinition = {
  id: certificate.id,
  title: certificate.title,
  templateUrl: '/api/admin/dokumentumok/' + certificate.id,
  filename: 'crown-dental-orvosi-igazolas.pdf',
  sections: [
    {
      title: 'Páciens adatai',
      fields: [
        { name: 'nev', label: 'Név' },
        { name: 'anyja_neve', label: 'Anyja neve' },
        { name: 'szuletesi_ido', label: 'Születési idő', placeholder: 'ÉÉÉÉ. HH. NN.' },
        { name: 'taj_szam', label: 'TAJ-szám', inputMode: 'numeric' },
        { name: 'lakcim', label: 'Lakcím', width: 'full' },
      ],
    },
    {
      title: 'Orvosi adatok',
      fields: [
        { name: 'beutalo_kodja', label: 'Beutaló kódja' },
        { name: 'naploszam', label: 'Naplószám' },
        { name: 'korisme', label: 'Kórismeret', type: 'textarea', width: 'full' },
      ],
    },
    {
      title: 'Keltezés',
      fields: [
        { name: 'kelt_hely', label: 'Hely', width: 'full' },
        { name: 'kelt_ev', label: 'Év', width: 'third', inputMode: 'numeric' },
        { name: 'kelt_ho', label: 'Hónap', width: 'third' },
        { name: 'kelt_nap', label: 'Nap', width: 'third', inputMode: 'numeric' },
      ],
    },
  ],
  printNote: 'Az aláírás és a bélyegző a kinyomtatott lapra kerül.',
};
