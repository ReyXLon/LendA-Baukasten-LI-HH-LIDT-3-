/**
 * Pflichtangaben für Impressum und Datenschutz. Hier stehen nur Angaben, die die verantwortliche Person selbst bestätigt hat.
 * Leere Felder sind NICHT erfunden, sondern fehlen noch; `npm run check:legal` bricht dann die Veröffentlichung ab.
 */
export interface Legal {
  /** Verantwortliche Person (Vor- und Nachname) */
  name: string;
  /** Ladungsfähige Anschrift: Straße und Hausnummer */
  street: string;
  /** PLZ und Ort */
  city: string;
  /** Kontakt-E-Mail */
  email: string;
  /** Empfänger der zentralen Feedback-Sammelstelle (nur nötig, wenn VITE_FEEDBACK_ENDPOINT gesetzt ist) */
  feedbackRecipient: string;
}
export const LEGAL: Legal = {
  name: '',
  street: '',
  city: '',
  email: '',
  feedbackRecipient: '',
};
export const REPO_URL = 'https://github.com/ReyXLon/LendA-Baukasten-LI-HH-LIDT-3-';
export const legalMissing = (l: Legal = LEGAL): string[] => (['name', 'street', 'city', 'email'] as const).filter((k) => !l[k].trim());
