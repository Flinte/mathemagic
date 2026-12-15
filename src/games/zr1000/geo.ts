import { pick, randInt } from '../shared';

// Kaestchenpapier fuer die Geometrie (Mathearbeit Nr. 3): Vergroessern,
// Verkleinern, Muster, Bandornamente, Symmetrie. Eine Figur ist eine Menge
// ausgemalter Kaestchen, Schluessel "x,y", Wert = Farbnummer der Palette.

export type Cells = Record<string, number>;

export interface GridSpec {
  w: number; h: number;
  colors: string[];              // Palette; mehr als eine Farbe → Farbknoepfe
  given: Cells;                  // fest vorgegeben, nicht antippbar
  target: Cells;                 // das muss das Kind ausmalen
  // Darf nur in diesem Bereich malen (x0..x1, y0..y1 einschliesslich).
  area?: { x0: number; y0: number; x1: number; y1: number };
  // Vergroessern & Co.: Wo die Figur steht, ist egal — nur Form und Farbe zaehlen.
  free?: boolean;
  axes?: { v?: number[]; h?: number[] };   // rote Spiegelachsen auf Gitterlinien
  divider?: number;                        // dunkle Trennlinie bei x
}

export const key = (x: number, y: number) => `${x},${y}`;
export const parse = (k: string) => k.split(',').map(Number) as [number, number];

export const RED = '#e53935';
export const BLUE = '#1e88e5';
export const YELLOW = '#f9a825';
export const GREEN = '#43a047';

export const editable = (spec: GridSpec, x: number, y: number) => {
  if (x < 0 || y < 0 || x >= spec.w || y >= spec.h) return false;
  if (key(x, y) in spec.given) return false;
  const a = spec.area;
  return !a || (x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1);
};

// Figur in die linke obere Ecke schieben — fuer den Vergleich "egal wo".
export const normalize = (c: Cells): string => {
  const ks = Object.keys(c).map(parse);
  if (ks.length === 0) return '';
  const mx = Math.min(...ks.map(p => p[0])), my = Math.min(...ks.map(p => p[1]));
  return ks.map(([x, y]) => `${x - mx},${y - my}:${c[key(x, y)]}`).sort().join(' ');
};

const exact = (c: Cells) => Object.entries(c).map(([k, v]) => `${k}:${v}`).sort().join(' ');

export const ownCells = (spec: GridSpec, cells: Cells): Cells =>
  Object.fromEntries(Object.entries(cells).filter(([k]) => { const [x, y] = parse(k); return editable(spec, x, y); }));

export const gridRight = (spec: GridSpec, cells: Cells) => {
  const own = ownCells(spec, cells);
  return spec.free ? normalize(own) === normalize(spec.target) : exact(own) === exact(spec.target);
};

// ── Figuren ──

// Zusammenhaengende Figur aus n Kaestchen in einem w×h-Kasten.
export const blob = (w: number, h: number, n: number): [number, number][] => {
  const set = new Set([key(randInt(0, w - 1), randInt(0, h - 1))]);
  let guard = 0;
  while (set.size < n && guard++ < 500) {
    const [x, y] = parse(pick([...set]));
    const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const nx = x + dx, ny = y + dy;
    if (nx >= 0 && ny >= 0 && nx < w && ny < h) set.add(key(nx, ny));
  }
  return [...set].map(parse);
};

export const bbox = (pts: [number, number][]) => ({
  x0: Math.min(...pts.map(p => p[0])), x1: Math.max(...pts.map(p => p[0])),
  y0: Math.min(...pts.map(p => p[1])), y1: Math.max(...pts.map(p => p[1])),
});

export const shift = (pts: [number, number][], dx: number, dy: number) =>
  pts.map(([x, y]) => [x + dx, y + dy] as [number, number]);

export const toCells = (pts: [number, number][], color: (x: number, y: number) => number = () => 0): Cells =>
  Object.fromEntries(pts.map(([x, y]) => [key(x, y), color(x, y)]));

export const mapCells = (c: Cells, f: (x: number, y: number) => [number, number]): Cells =>
  Object.fromEntries(Object.entries(c).map(([k, v]) => { const [x, y] = parse(k); return [key(...f(x, y)), v]; }));

export const sameCells = (a: Cells, b: Cells) => exact(a) === exact(b);
