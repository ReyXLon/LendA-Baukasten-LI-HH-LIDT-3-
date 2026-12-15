import type { Ampel } from '../../types';
const ALT: Record<Ampel, string> = { 'ROT': 'KI-Ampel Rot: nicht vorgesehen', 'GELB': 'KI-Ampel Gelb: gerahmt', 'GRÜN': 'KI-Ampel Grün: Tutor oder Coach' };
export function AmpelBadge({ ampel }: { ampel: Ampel | null }) {
  if (!ampel) return null;
  return <span className={`ampel ampel-${ampel === 'GRÜN' ? 'gruen' : ampel.toLowerCase()}`} title={ALT[ampel]}><span className="ampel-dot" aria-hidden="true" />{ampel}</span>;
}
export function AfbChip({ afb }: { afb: string }) { return <span className="afb-chip" title={`Anforderungsbereich ${afb}`}>AFB {afb}</span>; }
export function Level({ level, title }: { level: number | null; title: string | null }) {
  if (level == null) return null;
  return (
    <span className="level" title={title ?? ''}>
      <span className="level-bars" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={i <= level ? 'on' : ''} />)}</span>
      <span className="level-label">{title}</span>
    </span>
  );
}
export function Icon({ name }: { name: 'star' | 'star-fill' | 'comment' | 'link' | 'search' | 'gear' | 'help' | 'filter' | 'menu' | 'close' | 'print' | 'chev' | 'note' | 'x' }) {
  const p: Record<string, string> = {
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z',
    'star-fill': 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z',
    comment: 'M4 5h16v11H9l-5 4z',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
    gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8',
    help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.8M12 17v.01',
    filter: 'M4 5h16l-6 7v6l-4 2v-8z',
    menu: 'M4 6h16M4 12h16M4 18h16',
    close: 'M6 6l12 12M18 6L6 18',
    x: 'M7 7l10 10M17 7L7 17',
    print: 'M7 9V4h10v5M7 17H5v-6h14v6h-2M8 14h8v6H8z',
    chev: 'M9 6l6 6-6 6',
    note: 'M6 4h9l3 3v13H6zM9 11h6M9 15h6',
  };
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" fill={name === 'star-fill' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={p[name]} /></svg>;
}
