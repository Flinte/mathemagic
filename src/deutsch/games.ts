// Die Spiele im Woerterwald — Name, Zeichen, Farbe und auf welcher Insel sie
// stehen. Wie in Rechenland ist jedes Spiel nur hier beschrieben.

export type DeutschId =
  // Verben-Dorf — Lernportion 3: Zeitformen der Verben
  | 'frueher-heute' | 'verb-familie' | 'haben-sein' | 'geschichten'
  // Adjektiv-Garten — Lernportion 4: Adjektive
  | 'tierraetsel' | 'gegenteil' | 'endungen' | 'ig-lich' | 'vergleich' | 'baukasten'
  | 'lernwoerter'    // Rechtschreibung: Grundwortschatz mit Diktat
  | 'deutsch-test' | 'wiederholen';

export interface DeutschGameInfo { label: string; icon: string; color: string; heft: string; }

export const DEUTSCH_GAMES: Record<DeutschId, DeutschGameInfo> = {
  'frueher-heute': { label: 'Früher-Heute-Haus', icon: '🕰️', color: '#8d6e63', heft: 'S. 26, 29' },
  'verb-familie':  { label: 'Verben-Familie',    icon: '👪', color: '#7e57c2', heft: 'S. 27' },
  'haben-sein':    { label: 'Haben-Sein-Turm',   icon: '🎩', color: '#5c6bc0', heft: 'S. 28' },
  geschichten:     { label: 'Geschichten-Mühle', icon: '📜', color: '#a1887f', heft: 'S. 29, 30' },
  tierraetsel:     { label: 'Tierrätsel-Zoo',    icon: '🦓', color: '#43a047', heft: 'S. 31' },
  gegenteil:       { label: 'Gegenteil-Brücke',  icon: '↔️', color: '#00897b', heft: 'S. 32' },
  endungen:        { label: 'Endungs-Laden',     icon: '🎁', color: '#f4511e', heft: 'S. 33' },
  'ig-lich':       { label: 'ig-lich-Werkstatt', icon: '🔧', color: '#fb8c00', heft: 'S. 34, 35' },
  vergleich:       { label: 'Siegertreppchen',   icon: '🏆', color: '#f9a825', heft: 'S. 36, 37' },
  baukasten:       { label: 'Wort-Baukasten',    icon: '🧱', color: '#e53935', heft: 'S. 39, 40' },
  lernwoerter:     { label: 'Diktat-Turm',       icon: '✏️', color: '#0277bd', heft: 'Lernwörter' },
  'deutsch-test':  { label: 'Probearbeit Deutsch',      icon: '📝', color: '#c62828', heft: 'S. 26–40' },
  wiederholen:     { label: 'Fehler-Kiste',      icon: '🔁', color: '#6d4c41', heft: 'Wiederholen' },
};

export const DEUTSCH_IDS = Object.keys(DEUTSCH_GAMES) as DeutschId[];

// Kurzbezeichnung fuer Listen: "Heft S. 31" oder z. B. "Lernwörter"
export const heftLabel = (id: DeutschId) => {
  const h = DEUTSCH_GAMES[id].heft;
  return h.startsWith('S.') ? `Heft ${h}` : h;
};
