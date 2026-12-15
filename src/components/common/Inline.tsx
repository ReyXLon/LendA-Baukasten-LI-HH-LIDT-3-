import { Fragment } from 'react';
/** **fett** aus der Migration als <strong> darstellen. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <strong key={i}>{p}</strong> : <Fragment key={i}>{p}</Fragment>))}</>;
}
export function Hl({ segs }: { segs: { t: string; hit: boolean }[] }) {
  return <>{segs.map((s, i) => (s.hit ? <mark key={i}>{s.t}</mark> : <Fragment key={i}>{s.t}</Fragment>))}</>;
}
