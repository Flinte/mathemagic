import './deutsch.css';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { IsoScene, type At } from '../iso/IsoScene';
import { HomeButton } from '../ui/HomeButton';
import { daysUntil } from '../world/exams';
import type { DeutschId } from './games';
import { ISLANDS, type IslandId } from './islands';
import { DEUTSCH_ZETTEL } from './lernzettel';
import { seaLayout } from './seaLayout';
import { dueItems, type BoxItem } from './store';

// Die Wortinseln: dasselbe Prinzip wie das Zahlenland — Inseln antippen,
// dann die Haeuser der Insel. Nur liegt hier alles im Meer.
// Oben (wenn noetig) ein Band zur naechsten Deutscharbeit und die Fehler-Kiste.

interface Props {
  stickers: Partial<Record<DeutschId, string[]>>;
  box: Record<string, BoxItem>;
  onIsland: (id: IslandId) => void;
  onPlay: (g: DeutschId) => void;
  onArbeit: () => void;
  onBack: () => void;
}

export const DeutschWorld = ({ stickers, box, onIsland, onPlay, onArbeit, onBack }: Props) => {
  const total = Object.values(stickers).flat().length;
  const due = dueItems(box).length;
  const examDays = DEUTSCH_ZETTEL.date ? daysUntil({ date: DEUTSCH_ZETTEL.date, topics: [] }) : -1;

  const frameRef = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(0);
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setAspect(e.contentRect.width / Math.max(1, e.contentRect.height)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const layout = aspect ? seaLayout(aspect) : null;

  const islandAt = (at: At) => layout?.islands.find(t => {
    const [c, r] = at(0);
    return c >= t.c && c < t.c + t.size && r >= t.r && r < t.r + t.size;
  });
  const [hover, setHover] = useState<IslandId | null>(null);
  const [pressed, setPressed] = useState<IslandId | null>(null);
  const press = (id: IslandId) => {
    setPressed(id);
    window.setTimeout(() => { setPressed(null); onIsland(id); }, 140);
  };

  // Jede Insel schaukelt etwas anders — nicht im Gleichschritt
  const delay = (i: number) => `${-i * 0.9}s`;
  const layers = useMemo(() => (layout?.layers ?? []).map((l, i) => ({
    key: l.id,
    pieces: l.pieces,
    className: `island-layer ${hover === l.id ? 'hover' : ''} ${pressed === l.id ? 'pressed' : ''}`,
    style: { animationDelay: delay(i) },
  })), [layout, hover, pressed]);
  const starsOf = (id: IslandId) =>
    ISLANDS.find(i => i.id === id)!.houses.reduce((n, h) => n + (h.game ? stickers[h.game]?.length ?? 0 : 0), 0);

  return (
    <div className="sea-screen">
      <header className="world-header">
        <button className="back-button-small world-home" onClick={onBack} aria-label="Zurück"><ArrowLeft size={20} /></button>
        <HomeButton />
        <div>
          <h1 className="village-title world-title sea-title">Wortinseln</h1>
          <div className="world-subtitle sea-subtitle">🐼 Deutsch in Pandastadt</div>
        </div>
        <div className="world-score"><Star size={14} fill="#f59e0b" stroke="none" style={{ verticalAlign: 'middle' }} />&nbsp;{total}</div>
      </header>

      {/* Der Lernzettel mit Probearbeit ist immer erreichbar — vor einer Arbeit mit Countdown */}
      <div className="sea-bands">
          <button className="sea-band exam" onClick={onArbeit}>
            {examDays >= 0
              ? <>📝 Deutscharbeit {examDays === 0 ? 'heute!' : examDays === 1 ? 'morgen!' : `in ${examDays} Tagen`} <span>Lernzettel →</span></>
              : <>📝 Lernzettel und Probearbeit <span>→</span></>}
          </button>
          {due > 0 && (
            <button className="sea-band box" onClick={() => onPlay('wiederholen')}>
              🔁 {due} Fehler wiederholen
            </button>
          )}
        </div>

      <main className="world-map sea-map" ref={frameRef}>
        {layout && (
          <IsoScene
            pieces={layout.pieces}
            maxScale={0.62}
            canvas
            layers={layers}
            className={hover ? 'over-town' : ''}
            onPick={at => { const t = islandAt(at); if (t) press(t.id); }}
            onHover={at => { const id = at ? islandAt(at)?.id ?? null : null; if (id !== hover) setHover(id); }}
            overlay={place => layout.islands.map((t, i) => {
              const isl = ISLANDS.find(x => x.id === t.id)!;
              // Fahne ueber der Inselmitte, Schild am vorderen Strand
              const flag = place(t.c + t.size / 2 - 0.5, t.r + t.size / 2 - 0.5, 3.6);
              const sign = place(t.c + t.size - 0.5, t.r + t.size - 0.5, 0);
              const n = starsOf(t.id);
              return (
                <span key={t.id}>
                  <span className="town-flag island-flag" style={{ left: flag.left, top: flag.top, animationDelay: delay(i) }} aria-hidden="true">
                    <span className="town-flag-cloth">{isl.icon}</span>
                  </span>
                  <button className="inselschild" style={{ left: sign.left, top: sign.top }} onClick={() => press(t.id)}>
                    <span className="inselschild-board">
                      {isl.name}
                      {n > 0 && <span className="ortsschild-stars"><Star size={10} fill="#f59e0b" stroke="none" />{n}</span>}
                    </span>
                    <span className="inselschild-post" />
                  </button>
                </span>
              );
            })}
          />
        )}
      </main>
    </div>
  );
};
