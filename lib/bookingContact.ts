import { isValidEmail, isValidPhone } from './contactValidation';

export const bookingContactFields = [
  { name: 'name', label: 'fullName', type: 'text', autoComplete: 'name', maxLength: 120 },
  { name: 'phone', label: 'phone', type: 'tel', autoComplete: 'tel', maxLength: 40 },
  { name: 'email', label: 'email', type: 'email', autoComplete: 'email', maxLength: 254 },
] as const;

export type BookingContactField = typeof bookingContactFields[number]['name'];

// Keep native type=email checks alongside the same contact validation used by the API.
export function invalidBookingContacts(values: Record<BookingContactField, string>, emailTypeMismatch: boolean) {
  const invalid: BookingContactField[] = [];
  if (!values.name.trim()) invalid.push('name');
  if (!isValidPhone(values.phone.trim())) invalid.push('phone');
  if (emailTypeMismatch || !isValidEmail(values.email.trim())) invalid.push('email');
  return invalid;
}

export const bookingContactErrors = {
  hu: {
    name: 'Adja meg a teljes nevét.',
    phone: 'Adjon meg egy 7–16 számjegyből álló telefonszámot. Külföldi számnál írja be az ország előhívóját is.',
    email: 'Ellenőrizze az e-mail-címet. Például nev@pelda.hu.',
  },
  en: {
    name: 'Enter your full name.',
    phone: 'Enter a phone number with 7–16 digits. Include the country code for international numbers.',
    email: 'Enter a valid email address, such as name@example.com.',
  },
  sk: {
    name: 'Zadajte celé meno a priezvisko.',
    phone: 'Zadajte telefónne číslo so 7 až 16 číslicami. Pri zahraničnom čísle uveďte aj predvoľbu krajiny.',
    email: 'Zadajte platnú e-mailovú adresu, napríklad meno@example.com.',
  },
  de: {
    name: 'Geben Sie Ihren vollständigen Namen ein.',
    phone: 'Geben Sie eine Telefonnummer mit 7 bis 16 Ziffern ein. Bei ausländischen Nummern geben Sie bitte auch die Landesvorwahl an.',
    email: 'Geben Sie eine gültige E-Mail-Adresse ein, zum Beispiel name@example.com.',
  },
} as const;
