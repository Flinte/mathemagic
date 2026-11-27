import { useEffect, useState } from 'react';
import { shuffle } from '../games/shared';
import type { DeutschId } from './games';
import { PRACTICE_IN, type DTask, type DTopic } from './tasks';

// Spielstand fuer Deutsch — eigener Schluessel, damit der Rechenland-Spielstand
// ('mathemagic-save') unberuehrt bleibt. Wie dort nur auf diesem Geraet.
const KEY = 'panda-deutsch';
const KEEP = 10;

// ── Fehler-Kiste ──
// Was beim ersten Versuch nicht klappt, kommt in die Kiste: gleich in
// derselben Runde noch einmal (nach zwei anderen Aufgaben), dann am naechsten
// Tag. Zweimal hintereinander richtig — dann darf es raus.
export interface BoxItem {
  task: DTask;
  game: DeutschId;   // in welchem Haus es geuebt wird
  due: number;       // ab wann es wieder dran ist (ms)
  streak: number;    // richtige Wiederholungen in Folge
}
const DONE_AFTER = 2;
const MAX_BOX = 40;

export interface DeutschSave {
  stickers: Partial<Record<DeutschId, string[]>>;
  stats: Partial<Record<DTopic, boolean[]>>;
  box: Record<string, BoxItem>;
}

const empty = (): DeutschSave => ({ stickers: {}, stats: {}, box: {} });

export const loadDeutsch = (): DeutschSave => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const p = JSON.parse(raw);
    return { stickers: p.stickers ?? {}, stats: p.stats ?? {}, box: p.box ?? {} };
  } catch { return empty(); }
};

const persist = (s: DeutschSave) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* privater Modus */ } };

export const resetDeutsch = () => { try { localStorage.removeItem(KEY); } catch { /* egal */ } };

export const deutschStickerCount = (s: DeutschSave) => Object.values(s.stickers).flat().length;

const tomorrow = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + 1); return d.getTime(); };

export const dueItems = (box: Record<string, BoxItem>, game?: DeutschId, now = Date.now()) =>
  Object.values(box).filter(b => b.due <= now && (!game || b.game === game));

// Eine gespeicherte Aufgabe neu mischen, damit die richtige Antwort nicht
// wieder an derselben Stelle steht.
export const refresh = (t: DTask): DTask => ({
  ...t,
  repeat: true,
  gap: t.gap && { ...t.gap, options: shuffle(t.gap.options) },
  choice: t.choice && { ...t.choice, options: shuffle(t.choice.options) },
  story: t.story && { ...t.story, parts: t.story.parts.map(p => (typeof p === 'string' ? p : { ...p, options: shuffle(p.options) })) },
  sort: t.sort && { ...t.sort, items: shuffle(t.sort.items) },
  build: t.build && { ...t.build, tiles: shuffle(t.build.tiles) },
});

// Haelt den Stand im Speicher und schreibt jede Aenderung sofort weg.
export const useDeutschSave = () => {
  const [save, setSave] = useState(loadDeutsch);
  useEffect(() => { persist(save); }, [save]);
  const addSticker = (id: DeutschId, sticker: string) =>
    setSave(s => ({ ...s, stickers: { ...s.stickers, [id]: [...(s.stickers[id] ?? []), sticker] } }));
  // Lernstand je Thema und Fehler-Kiste in einem Schritt
  const addResult = (task: DTask, ok: boolean) =>
    setSave(s => {
      const stats = { ...s.stats, [task.topic]: [...(s.stats[task.topic] ?? []), ok].slice(-KEEP) };
      const box = { ...s.box };
      const old = box[task.id];
      const clean: DTask = { ...task, repeat: undefined };
      if (!ok) {
        box[task.id] = { task: clean, game: PRACTICE_IN[task.topic], due: Date.now(), streak: 0 };
        // Kiste nicht endlos wachsen lassen: die aeltesten fliegen raus
        const keys = Object.keys(box);
        if (keys.length > MAX_BOX) keys.sort((a, b) => box[a].due - box[b].due).slice(0, keys.length - MAX_BOX).forEach(k => delete box[k]);
      } else if (old) {
        if (old.streak + 1 >= DONE_AFTER) delete box[task.id];
        else box[task.id] = { ...old, streak: old.streak + 1, due: tomorrow() };
      }
      return { ...s, stats, box };
    });
  return { save, addSticker, addResult };
};
