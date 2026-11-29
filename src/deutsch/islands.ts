import type { House } from '../iso/build';
import type { DeutschId } from './games';

// Die Wortinseln — je Lernportion aus dem Deutschheft eine Insel. Fuer eine
// neue Lernportion genuegt ein neuer Eintrag (und ein Platz in seaLayout.ts).
// Gitter wie bei den Mathe-Staedten: Zeile = r, Spalte = c.

export type IslandId = 'verben' | 'adjektive' | 'schreiben';

export interface Island {
  id: IslandId;
  name: string;
  icon: string;
  sub: string;
  ground: string[];
  houses: (House & { game?: DeutschId })[];
}

export const ISLANDS: Island[] = [
  {
    // Kleines Dorf mit Uhrturm — "frueher und heute"
    id: 'verben', name: 'Verben-Insel', icon: '⏳', sub: 'Lernportion 3 · Zeitformen der Verben',
    ground: [
      'TgggggT',
      'gpppppg',
      'gpgggpg',
      'gpgWgpg',
      'gpppppg',
      'tggpggb',
      'Tggpggt',
    ],
    houses: [
      { c: 0, r: 2, game: 'frueher-heute', floors: ['castle_tower', 'castle_window', 'castle_window'], roof: 'roof_pointBrown' },
      { c: 2, r: 0, game: 'verb-familie', floors: ['building_doorWindows', 'building_windows'], roof: 'roof_gableGreen' },
      { c: 6, r: 2, game: 'haben-sein', floors: ['building_door', 'building_windowsBeige', 'building_windowBeige'], roof: 'roof_pointPurple' },
      { c: 5, r: 5, game: 'geschichten', floors: ['building_doorWindowsBeige'], roof: 'roof_roundedBrown' },
      { c: 4, r: 0, floors: ['building_centerBeige'], roof: 'roof_slantBrown' },
    ],
  },
  {
    // Garten mit Teich, Beeten und einem Zoo-Tor
    id: 'adjektive', name: 'Adjektiv-Insel', icon: '🌈', sub: 'Lernportion 4 · Adjektive',
    ground: [
      'TgggoooT',
      'gppppoog',
      'gpggpppg',
      'gpgWgpgg',
      'gppppppg',
      'tfggpggb',
      'Tfggpggt',
      'ggggpggT',
    ],
    houses: [
      { c: 0, r: 2, game: 'tierraetsel', floors: ['castle_gateOpen'], roof: 'roof_roundedGreen' },
      { c: 2, r: 2, game: 'baukasten', floors: ['building_doorWindows', 'building_stack'], roof: 'roof_gablePurple' },
      { c: 3, r: 0, game: 'gegenteil', floors: ['building_door'], roof: 'roof_slantGreen' },
      { c: 7, r: 3, game: 'endungen', floors: ['building_doorWindowsBeige'], roof: 'roof_gableBeige' },
      { c: 2, r: 6, game: 'ig-lich', floors: ['building_door', 'building_windows'], roof: 'roof_slantBrown' },
      { c: 6, r: 6, game: 'vergleich', floors: ['castle_tower', 'castle_window', 'castle_window'], roof: 'roof_pointBeige' },
    ],
  },
  {
    // Kleine Felseninsel mit dem hohen Diktat-Turm
    id: 'schreiben', name: 'Schreib-Insel', icon: '✏️', sub: 'Rechtschreibung · Lernwörter',
    ground: [
      'TgPggT',
      'gppppg',
      'gpgRpg',
      'gpggpg',
      'gppppg',
      'tggbgP',
    ],
    houses: [
      { c: 2, r: 2, game: 'lernwoerter', floors: ['castle_tower', 'castle_window', 'castle_window', 'castle_window'], roof: 'roof_pointPurple' },
      { c: 0, r: 1, floors: ['building_doorBeige'], roof: 'roof_gableBrown' },
    ],
  },
];

export const islandOf = (game: DeutschId) => ISLANDS.find(i => i.houses.some(h => h.game === game));
export const islandById = (id: string) => ISLANDS.find(i => i.id === id);
