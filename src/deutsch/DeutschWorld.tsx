import './deutsch.css';
import { useMemo, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { IsoScene } from '../iso/IsoScene';
import { HomeButton } from '../ui/HomeButton';
import { buildScene, type House } from '../iso/build';
import { DEUTSCH_GAMES, DEUTSCH_IDS, type DeutschId } from './games';
import { heftOnly, setHeftOnly } from './heft';
import { dueItems, type BoxItem } from './store';
import { GROUPS } from './lernwoerter';

// Der Woerterwald: zwei Inseln wie in Rechenland, je eine Lernportion aus dem
// Deutschheft. Daneben die Liste — auf dem Handy sind die Haeuser klein.

interface Island {
  id: string;
  name: string;
  icon: string;
  sub: string;
  ground: string[];
  houses: (House & { game?: DeutschId })[];
}

const ISLANDS: Island[] = [
  {
    // Kleines Dorf mit Uhrturm — "frueher und heute"
    id: 'verben', name: 'Verben-Dorf', icon: '⏳', sub: 'Lernportion 3 · Zeitformen der Verben',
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
    id: 'adjektive', name: 'Adjektiv-Garten', icon: '🌈', sub: 'Lernportion 4 · Adjektive',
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
];

interface Props {
  stickers: Partial<Record<DeutschId, string[]>>;
  box: Record<string, BoxItem>;
  onPlay: (g: DeutschId) => void;
  onBack: () => void;
}

const GameCard = ({ id, n, onPlay }: { id: DeutschId; n: number; onPlay: (g: DeutschId) => void }) => {
  const g = DEUTSCH_GAMES[id];
  return (
    <button className="game-card" style={{ borderLeftColor: g.color }} onClick={() => onPlay(id)}>
      <span className="game-card-icon">{g.icon}</span>
      <span className="game-card-label">{g.label}</span>
      <span className="game-card-klasse">{g.heft.startsWith('S.') ? `Heft ${g.heft}` : g.heft}</span>
      <span className="game-card-stars"><Star size={14} fill={n ? '#f59e0b' : 'none'} stroke={n ? 'none' : '#cbd5e1'} />{n}</span>
    </button>
  );
};

export const DeutschWorld = ({ stickers, box, onPlay, onBack }: Props) => {
  const due = dueItems(box).length;
  const waiting = Object.keys(box).length - due;
  const pieces = useMemo(() => Object.fromEntries(ISLANDS.map(i => [i.id, buildScene({ ground: i.ground, houses: i.houses })])), []);
  const count = (id: DeutschId) => stickers[id]?.length ?? 0;
  const total = Object.values(stickers).flat().length;
  const [onlyHeft, setOnlyHeft] = useState(heftOnly);
  const toggle = () => { setHeftOnly(!onlyHeft); setOnlyHeft(!onlyHeft); };

  return (
    <div className="town-screen dk-world">
      <header className="town-header">
        <button className="back-button-small" onClick={onBack} aria-label="Zurück"><ArrowLeft size={20} /></button>
        <HomeButton />
        <span className="town-title">🏝️ Wortinseln</span>
        <span className="world-score dk-world-score"><Star size={14} fill="#f59e0b" stroke="none" /> {total}</span>
      </header>

      <div className="dk-heft-switch">
        <label>
          <input type="checkbox" checked={onlyHeft} onChange={toggle} />
          📒 Nur Wörter aus dem Heft
        </label>
        <span className="note">{onlyHeft ? 'Kurz vor der Arbeit: nur Wörter von den Heftseiten.' : 'Meist Heft-Wörter, ab und zu neue — so lernt man die Regel.'}</span>
      </div>

      {due > 0 ? (
        <section className="dk-island dk-box-teaser">
          <button className="game-card dk-box-card" style={{ borderLeftColor: DEUTSCH_GAMES.wiederholen.color }} onClick={() => onPlay('wiederholen')}>
            <span className="game-card-icon">🔁</span>
            <span className="game-card-label">Fehler-Kiste<small>{due} {due === 1 ? 'Aufgabe wartet' : 'Aufgaben warten'} auf dich</small></span>
            <span className="dk-box-count">{due}</span>
          </button>
        </section>
      ) : waiting > 0 && (
        <p className="dk-box-later">🔁 {waiting} {waiting === 1 ? 'Aufgabe kommt' : 'Aufgaben kommen'} morgen noch einmal dran.</p>
      )}

      {ISLANDS.map(isl => (
        <section key={isl.id} className="dk-island">
          <h2 className="dk-island-title">{isl.icon} {isl.name}<small>{isl.sub}</small></h2>
          <div className="town-body">
            <div className="town-island dk-island-scene">
              <IsoScene
                pieces={pieces[isl.id]}
                maxScale={0.7}
                overlay={place => isl.houses.filter(h => h.game).map(h => {
                  const g = DEUTSCH_GAMES[h.game!];
                  const { left, top } = place(h.c, h.r, h.floors.length + (h.roof ? 1 : 0.2));
                  return (
                    <button key={h.game} className="house-sign" style={{ left, top, borderColor: g.color }} onClick={() => onPlay(h.game!)} title={g.label}>
                      {g.icon}
                    </button>
                  );
                })}
              />
            </div>
            <ul className="town-games">
              {/* Liste in der Reihenfolge der Heftseiten, nicht der Haeuser */}
              {isl.houses.flatMap(h => (h.game ? [h.game] : [])).sort((a, b) => DEUTSCH_IDS.indexOf(a) - DEUTSCH_IDS.indexOf(b))
                .map(id => <li key={id}><GameCard id={id} n={count(id)} onPlay={onPlay} /></li>)}
            </ul>
          </div>
        </section>
      ))}

      <section className="dk-island">
        <h2 className="dk-island-title">✏️ Rechtschreibung<small>Lernwörter · nicht aus dem Heft</small></h2>
        <div className="dk-test-teaser dk-spell-teaser">
          <GameCard id="lernwoerter" n={count('lernwoerter')} onPlay={onPlay} />
          <p>{GROUPS.length} Gruppen: {GROUPS.map(g => g.name).join(' · ')}</p>
        </div>
      </section>

      <section className="dk-island dk-test-teaser">
        <GameCard id="deutsch-test" n={count('deutsch-test')} onPlay={onPlay} />
        <p>Alle Themen gemischt — 13 Aufgaben wie in einer Arbeit.</p>
      </section>
    </div>
  );
};
