import type { Piece } from '../iso/IsoScene';
import { addGrid, buildCells, cellKey, type Cells, type House } from '../iso/build';
import { HALF_H, HALF_W } from '../iso/tiles';
import { ISLANDS, type IslandId } from './islands';

// Die Karte der Wortinseln: dasselbe Prinzip wie das Zahlenland (Inseln zum
// Antippen, die sanft schaukeln), aber Meer statt Wiese — so sieht man sofort,
// in welchem Fach man ist. Wie die Inseln liegen, haengt vom Bildschirm ab.

type Kind = 'tall' | 'square' | 'wide';

// Plaetze in "Insel-Schritten": i nach rechts, j nach unten (auf dem Bildschirm)
const SLOTS: Record<Kind, [IslandId, number, number][]> = {
  tall: [['verben', 0, 0], ['adjektive', 0.7, 1.3], ['schreiben', 0, 2.6]],
  square: [['verben', 0, 0], ['adjektive', 1, 0.4], ['schreiben', 0.5, 1.3]],
  wide: [['verben', 0, 0], ['adjektive', 1, 0], ['schreiben', 2, 0]],
};
const kindFor = (aspect: number): Kind => (aspect < 0.75 ? 'tall' : aspect < 1.5 ? 'square' : 'wide');

const STEP = 10;
const PAD = 2;     // Meer rund um die Inseln
const BEACH = 1;   // Sandrand (Erde) um jede Insel

export interface PlacedIsland { id: IslandId; c: number; r: number; size: number; }
export interface SeaLayout {
  pieces: Piece[];
  layers: { id: IslandId; pieces: Piece[] }[];
  islands: PlacedIsland[];
}

const noise = (c: number, r: number) => {
  let h = Math.imul(c * 374761393 + r * 668265263, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const build = (kind: Kind, aspect: number): SeaLayout => {
  // 1. Inseln platzieren (mit Strand, darum die groessere Grundflaeche)
  const islands: PlacedIsland[] = SLOTS[kind].map(([id, i, j]) => {
    const size = ISLANDS.find(x => x.id === id)!.ground.length + 2 * BEACH;
    const off = Math.floor((10 - size) / 2);
    return { id, c: Math.round((i + j) * STEP) + off, r: Math.round((j - i) * STEP) + off, size };
  });
  const minC = Math.min(...islands.map(t => t.c)) - PAD;
  const minR = Math.min(...islands.map(t => t.r)) - PAD;
  for (const t of islands) { t.c -= minC; t.r -= minR; }
  const dist = (c: number, r: number) => Math.min(...islands.map(t =>
    Math.max(t.c - c, c - (t.c + t.size - 1), t.r - r, r - (t.r + t.size - 1), 0)));

  // 2. Meer: auf dem Bildschirm ein Rechteck im Seitenverhaeltnis des Bildschirms
  const corners = islands.flatMap(t => [[t.c, t.r], [t.c + t.size - 1, t.r], [t.c, t.r + t.size - 1], [t.c + t.size - 1, t.r + t.size - 1]]);
  let u0 = Math.min(...corners.map(([c, r]) => c - r)) - PAD, u1 = Math.max(...corners.map(([c, r]) => c - r)) + PAD;
  let v0 = Math.min(...corners.map(([c, r]) => c + r)) - PAD, v1 = Math.max(...corners.map(([c, r]) => c + r)) + PAD;
  const widthPx = () => (u1 - u0) * HALF_W + 2 * HALF_W;
  const heightPx = () => (v1 - v0) * HALF_H + 2 * HALF_H + 2 * 101;
  if (widthPx() / heightPx() < aspect) {
    const extra = Math.ceil((aspect * heightPx() - widthPx()) / HALF_W / 2);
    u0 -= extra; u1 += extra;
  } else {
    const extra = Math.ceil((widthPx() / aspect - heightPx()) / HALF_H / 2);
    v0 -= extra; v1 += extra;
  }
  const cells: Cells = new Map();
  for (let u = u0; u <= u1; u++) for (let v = v0; v <= v1; v++) {
    if ((u + v) % 2 !== 0) continue;
    const c = (u + v) / 2, r = (v - u) / 2;
    // Hier und da ein Felsen oder ein Inselchen mit Baum — weit weg von den Inseln
    const n = noise(c, r);
    const far = dist(c, r) >= 3 && u > u0 + 1 && u < u1 - 1 && v > v0 + 1 && v < v1 - 2;
    cells.set(cellKey(c, r), { ch: far && n < 0.006 ? 't' : far && n < 0.01 ? 'R' : 'o', h: 0 });
  }

  // 3. Inseln: Strandrand aus Erde, darauf die Insel
  const houses: House[] = [];
  for (const t of islands) {
    const isl = ISLANDS.find(x => x.id === t.id)!;
    for (let dc = 0; dc < t.size; dc++) for (let dr = 0; dr < t.size; dr++) cells.set(cellKey(t.c + dc, t.r + dr), { ch: 'd', h: 0 });
    addGrid(cells, isl.ground, 0, t.c + BEACH, t.r + BEACH);
    for (const h of isl.houses) houses.push({ ...h, c: h.c + t.c + BEACH, r: h.r + t.r + BEACH });
  }

  const all = buildCells(cells, houses);
  const islandAt = (p: Piece) => islands.find(t => p.c >= t.c && p.c < t.c + t.size && p.r >= t.r && p.r < t.r + t.size && p.z >= 0);
  const layers = islands.map(t => ({ id: t.id, pieces: [] as Piece[] }));
  const pieces: Piece[] = [];
  for (const p of all) {
    const t = islandAt(p);
    if (t) layers.find(l => l.id === t.id)!.pieces.push(p);
    else pieces.push(p);
  }
  return { pieces, layers, islands };
};

const cache = new Map<string, SeaLayout>();
export const seaLayout = (aspect: number) => {
  const kind = kindFor(aspect);
  const key = `${kind}:${Math.round(aspect * 10) / 10}`;
  if (!cache.has(key)) cache.set(key, build(kind, Math.round(aspect * 10) / 10));
  return cache.get(key)!;
};
