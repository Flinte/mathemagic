import type { DeutschId } from './games';
import type { DTopic } from './tasks';

// Themen fuer Deutsch — abgeleitet aus den Heftseiten 26–40 (Fotos vom
// 27.11.2026). Einen Lernzettel der Lehrerin gibt es dafuer noch nicht, und
// auch keinen Termin: `date` bleibt leer, bis er bekannt ist (JJJJ-MM-TT).
// Termine nie raten — die Tafel zeigt dann "Termin noch offen".
export interface DeutschZettel {
  date: string | null;
  title: string;
  source: string;
  topics: { text: string; topic: DTopic; games: DeutschId[] }[];
}

export const DEUTSCH_ZETTEL: DeutschZettel = {
  date: '2026-12-04',   // Deutscharbeit am Freitag, 4.12.2026 (Angabe des Vaters, 29.11.)
  title: 'Verben und Adjektive',
  source: 'Deutschheft S. 26–40',
  topics: [
    { text: 'Gegenwart und Vergangenheit', topic: 'zeitformen', games: ['frueher-heute', 'geschichten'] },
    { text: 'Unregelmäßige Verben, Grundform', topic: 'unregelmaessig', games: ['verb-familie'] },
    { text: 'haben und sein in der Vergangenheit', topic: 'haben-sein', games: ['haben-sein'] },
    { text: 'Mit Adjektiven beschreiben', topic: 'beschreiben', games: ['tierraetsel'] },
    { text: 'Gegensatzpaare', topic: 'gegenteil', games: ['gegenteil'] },
    { text: 'Adjektive anpassen', topic: 'anpassen', games: ['endungen'] },
    { text: 'Adjektive mit ig und lich', topic: 'ig-lich', games: ['ig-lich'] },
    { text: 'Vergleichsstufen', topic: 'vergleich', games: ['vergleich'] },
    { text: 'Zusammengesetzte Wörter', topic: 'zusammen', games: ['baukasten'] },
  ],
};
