// Bricht ab, solange Pflichtangaben für Impressum/Datenschutz fehlen (wird im Pages-Workflow ausgeführt).
import { readFileSync } from 'node:fs';
const src = readFileSync('src/config/legal.ts', 'utf8');
const get = (k) => (src.match(new RegExp(`^\\s*${k}:\\s*'([^']*)'`, 'm')) ?? [])[1] ?? '';
const missing = ['name', 'street', 'city', 'email'].filter((k) => !get(k).trim());
if (process.env.VITE_FEEDBACK_ENDPOINT && !get('feedbackRecipient').trim()) missing.push('feedbackRecipient (Endpunkt ist gesetzt)');
if (missing.length) { console.error('Veröffentlichung gestoppt: Pflichtangaben in src/config/legal.ts fehlen: ' + missing.join(', ')); process.exit(1); }
console.log('Pflichtangaben für Impressum und Datenschutz vorhanden.');
