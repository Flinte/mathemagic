import { useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { HomeButton } from '../ui/HomeButton';
import { LEVEL_TEXT, levelOf } from '../world/lernstand';
import { daysUntil } from '../world/exams';
import { DEUTSCH_GAMES, type DeutschId } from './games';
import { DEUTSCH_ZETTEL } from './lernzettel';
import { dueItems, type DeutschSave } from './store';
import { heftOnly, setHeftOnly } from './heft';

// Der Lernzettel der Deutscharbeit — gleich aufgebaut wie der Mathe-Lernzettel
// in der Schule: jede Zeile mit Lernstand und den passenden Spielen, unten die
// Probearbeit.

interface Props {
  save: DeutschSave;
  onPlay: (g: DeutschId) => void;
  onBack: () => void;
}

const LevelBoxes = ({ level }: { level: number }) => (
  <span className={`level-boxes level-${level}`} title={LEVEL_TEXT[level]} aria-label={LEVEL_TEXT[level]}>
    {[1, 2, 3, 4].map(i => <span key={i} className={i <= level ? 'filled' : ''} />)}
  </span>
);

const Chip = ({ id, n, onPlay }: { id: DeutschId; n: number; onPlay: (g: DeutschId) => void }) => {
  const g = DEUTSCH_GAMES[id];
  return (
    <button className="topic-chip" style={{ background: g.color }} onClick={() => onPlay(id)}>
      {g.icon} {g.label}
      {n > 0 && <span className="topic-chip-stars"><Star size={11} fill="#fff" stroke="none" />{n}</span>}
    </button>
  );
};

const formatDE = (iso: string) => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };

export const DeutschZettel = ({ save, onPlay, onBack }: Props) => {
  const z = DEUTSCH_ZETTEL;
  const days = z.date ? daysUntil({ date: z.date, topics: [] }) : null;
  const levels = z.topics.map(t => levelOf(save.stats[t.topic]));
  const weakest = levels.some(l => l < 4) ? levels.indexOf(Math.min(...levels)) : -1;
  const due = dueItems(save.box).length;
  const count = (id: DeutschId) => save.stickers[id]?.length ?? 0;
  const [onlyHeft, setOnlyHeft] = useState(heftOnly);
  const toggle = () => { setHeftOnly(!onlyHeft); setOnlyHeft(!onlyHeft); };

  return (
    <div className="school-screen">
      <header className="town-header">
        <button className="back-button-small" onClick={onBack} aria-label="Zurück"><ArrowLeft size={20} /></button>
        <HomeButton />
        <span className="town-title">📝 Deutscharbeit</span>
      </header>

      <div className="school-body">
        <section className="lernzettel">
          <h2>Themen für die Deutscharbeit{z.date ? ` am ${formatDE(z.date)}` : ''}</h2>
          {days !== null && days >= 0 && (
            <p className="lernzettel-days">
              {days === 0 ? 'Heute ist die Arbeit — viel Glück! 🍀' : days === 1 ? 'Morgen ist es so weit!' : `Noch ${days} Tage zum Üben`}
            </p>
          )}
          <p className="dk-zettel-source">{z.title} · {z.source}</p>
          <div className="dk-heft-switch">
            <label>
              <input type="checkbox" checked={onlyHeft} onChange={toggle} />
              📒 Nur Wörter aus dem Heft
            </label>
            <span className="note">{onlyHeft ? 'Kurz vor der Arbeit: nur Wörter von den Heftseiten.' : 'Meist Heft-Wörter, ab und zu neue — so lernt man die Regel.'}</span>
          </div>
          <ul className="topic-list">
            {z.topics.map((t, k) => (
              <li key={t.topic} className={k === weakest ? 'today' : ''}>
                <span className="topic-text">{t.text}<LevelBoxes level={levels[k]} /></span>
                {k === weakest && <span className="topic-today">👉 Heute üben</span>}
                <span className="topic-games">{t.games.map(id => <Chip key={id} id={id} n={count(id)} onPlay={onPlay} />)}</span>
              </li>
            ))}
          </ul>
          <p className="level-legend">
            <LevelBoxes level={4} /> sicher <LevelBoxes level={3} /> kann vieles <LevelBoxes level={2} /> kann etwas <LevelBoxes level={1} /> noch unsicher
          </p>
          <div className="lernzettel-probe">
            <Chip id="deutsch-test" n={count('deutsch-test')} onPlay={onPlay} />
            <span>Alle Themen gemischt — wie in der echten Arbeit.</span>
          </div>
          {due > 0 && (
            <div className="lernzettel-probe">
              <Chip id="wiederholen" n={0} onPlay={onPlay} />
              <span>{due} {due === 1 ? 'Aufgabe' : 'Aufgaben'} aus der Fehler-Kiste wiederholen.</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
