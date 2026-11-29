import './deutsch.css';
import { useMemo } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { IsoScene } from '../iso/IsoScene';
import { buildScene } from '../iso/build';
import { HomeButton } from '../ui/HomeButton';
import { DEUTSCH_GAMES, DEUTSCH_IDS, heftLabel, type DeutschId } from './games';
import type { Island } from './islands';

// Eine Wortinsel: oben bzw. links die Insel (mit Strand), daneben die Liste
// ihrer Haeuser in der Reihenfolge der Heftseiten — wie eine Stadt im Zahlenland.

interface Props {
  island: Island;
  stickers: Partial<Record<DeutschId, string[]>>;
  onPlay: (g: DeutschId) => void;
  onBack: () => void;
}

// Strandrand aus Erde rund um das Inselgitter
const withBeach = (ground: string[]) => {
  const w = ground[0].length + 2;
  return ['d'.repeat(w), ...ground.map(row => `d${row}d`), 'd'.repeat(w)];
};

export const IslandView = ({ island, stickers, onPlay, onBack }: Props) => {
  const pieces = useMemo(() => buildScene({
    ground: withBeach(island.ground),
    houses: island.houses.map(h => ({ ...h, c: h.c + 1, r: h.r + 1 })),
  }), [island]);
  const games = island.houses.flatMap(h => (h.game ? [h.game] : []))
    .sort((a, b) => DEUTSCH_IDS.indexOf(a) - DEUTSCH_IDS.indexOf(b));

  return (
    <div className="town-screen sea-island-screen">
      <header className="town-header">
        <button className="back-button-small" onClick={onBack} aria-label="Zurück zu den Wortinseln"><ArrowLeft size={20} /></button>
        <HomeButton />
        <span className="town-title">{island.icon} {island.name}</span>
      </header>
      <p className="sea-island-sub">{island.sub}</p>

      <div className="town-body">
        <div className="town-island">
          <IsoScene
            pieces={pieces}
            maxScale={0.75}
            overlay={place => island.houses.filter(h => h.game).map(h => {
              const g = DEUTSCH_GAMES[h.game!];
              const { left, top } = place(h.c + 1, h.r + 1, h.floors.length + (h.roof ? 1 : 0.2));
              return (
                <button key={h.game} className="house-sign" style={{ left, top, borderColor: g.color }} onClick={() => onPlay(h.game!)} title={g.label}>
                  {g.icon}
                </button>
              );
            })}
          />
        </div>

        <ul className="town-games">
          {games.map(id => {
            const g = DEUTSCH_GAMES[id];
            const n = stickers[id]?.length ?? 0;
            return (
              <li key={id}>
                <button className="game-card" style={{ borderLeftColor: g.color }} onClick={() => onPlay(id)}>
                  <span className="game-card-icon">{g.icon}</span>
                  <span className="game-card-label">{g.label}</span>
                  <span className="game-card-klasse">{heftLabel(id)}</span>
                  <span className="game-card-stars"><Star size={14} fill={n ? '#f59e0b' : 'none'} stroke={n ? 'none' : '#cbd5e1'} />{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
