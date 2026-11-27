import { useEffect, useState } from 'react';
import type { DeutschId } from './games';
import type { DTopic } from './tasks';

// Spielstand fuer Deutsch — eigener Schluessel, damit der Rechenland-Spielstand
// ('mathemagic-save') unberuehrt bleibt. Wie dort nur auf diesem Geraet.
const KEY = 'panda-deutsch';
const KEEP = 10;

export interface DeutschSave {
  stickers: Partial<Record<DeutschId, string[]>>;
  stats: Partial<Record<DTopic, boolean[]>>;
}

const empty = (): DeutschSave => ({ stickers: {}, stats: {} });

export const loadDeutsch = (): DeutschSave => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const p = JSON.parse(raw);
    return { stickers: p.stickers ?? {}, stats: p.stats ?? {} };
  } catch { return empty(); }
};

const persist = (s: DeutschSave) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* privater Modus */ } };

export const resetDeutsch = () => { try { localStorage.removeItem(KEY); } catch { /* egal */ } };

export const deutschStickerCount = (s: DeutschSave) => Object.values(s.stickers).flat().length;

// Haelt den Stand im Speicher und schreibt jede Aenderung sofort weg.
export const useDeutschSave = () => {
  const [save, setSave] = useState(loadDeutsch);
  useEffect(() => { persist(save); }, [save]);
  const addSticker = (id: DeutschId, sticker: string) =>
    setSave(s => ({ ...s, stickers: { ...s.stickers, [id]: [...(s.stickers[id] ?? []), sticker] } }));
  const addResult = (topic: DTopic, ok: boolean) =>
    setSave(s => ({ ...s, stats: { ...s.stats, [topic]: [...(s.stats[topic] ?? []), ok].slice(-KEEP) } }));
  return { save, addSticker, addResult };
};
