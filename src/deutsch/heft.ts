import { pick, shuffle } from '../games/shared';

// Heft-Woerter zuerst: In der Arbeit kommen vermutlich die Woerter von den
// Heftseiten dran. Darum sind sie dreimal so oft dran wie die Ergaenzungen —
// die bleiben dabei, damit die Regel geuebt wird und nicht nur auswendig
// gelernte Woerter. Mit "Nur Heft-Wörter" (Schalter im Woerterwald, kurz vor
// der Arbeit) kommen ausschliesslich Heft-Woerter.

const KEY = 'panda-deutsch-nurheft';
const SHARE = 0.75;

let only = (() => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } })();
export const heftOnly = () => only;
export const setHeftOnly = (on: boolean) => {
  only = on;
  try { if (on) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* privater Modus */ }
};

// Ein Element: zu 75 % (bzw. immer) aus dem Heft, sonst aus den Ergaenzungen
export const pickH = <T,>(list: readonly T[], isHeft: (x: T) => boolean): T => {
  const h = list.filter(isHeft);
  const z = list.filter(x => !isHeft(x));
  if (h.length && (only || !z.length || Math.random() < SHARE)) return pick(h);
  return pick(z.length ? z : list);
};

// n verschiedene Elemente, jedes einzeln gewichtet gezogen
export const drawH = <T,>(list: readonly T[], isHeft: (x: T) => boolean, n: number): T[] => {
  const out: T[] = [];
  let rest = [...list];
  if (only) {
    const h = rest.filter(isHeft);
    if (h.length >= n) rest = h;
  }
  while (out.length < n && rest.length) {
    const x = pickH(rest, isHeft);
    out.push(x);
    rest = rest.filter(y => y !== x);
  }
  return shuffle(out);
};

// Fuer Listen ohne eigenes Merkmal: Heft-Woerter als Menge
export const inSet = <T,>(set: Set<T>) => (x: T) => set.has(x);
