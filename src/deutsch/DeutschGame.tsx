import { useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { StarProgress } from '../games/GameChrome';
import { drawFresh, pick, playSound, shuffle, STICKERS } from '../games/shared';
import { PandaStamp } from '../ui/Panda';
import { HomeButton } from '../ui/HomeButton';
import { DeutschCard, type OnDone } from './DeutschCard';
import { SpellCard } from './SpellCard';
import { DEUTSCH_GAMES, type DeutschId } from './games';
import { DEUTSCH_TASKS, DTOPIC_LABEL, PRACTICE_IN, TEST_PLAN, type DTask, type DTopic, type PlayId } from './tasks';
import { dueItems, refresh, type BoxItem } from './store';

interface Props {
  game: DeutschId;
  box: Record<string, BoxItem>;
  onBack: () => void;
  onSticker: (sticker: string) => void;
  onResult: (task: DTask, firstTry: boolean) => void;
  onPlay: (game: DeutschId) => void;
}

// Lernwoerter haben ihre eigene Karte mit Buchstaben-Tastatur
const Card = ({ task, onDone }: { task: DTask; onDone: OnDone }) => (
  <>
    {task.repeat && <div className="dk-repeat-badge">🔁 Wiederholung</div>}
    {task.spell ? <SpellCard task={task} onDone={onDone} /> : <DeutschCard task={task} onDone={onDone} />}
  </>
);

const Header = ({ game, onBack }: { game: DeutschId; onBack: () => void }) => {
  const g = DEUTSCH_GAMES[game];
  return (
    <div className="game-header" style={{ background: g.color }}>
      <button className="back-button-small" onClick={onBack} aria-label="Zurück"><ArrowLeft size={20} /></button>
      <HomeButton />
      <span className="game-header-icon">{g.icon}</span>
      <span className="game-header-title">{g.label}</span>
      <span className="dk-heft-ref">{g.heft.startsWith('S.') ? `Heft ${g.heft}` : g.heft}</span>
    </div>
  );
};

const Win = ({ game, sticker, text, title = 'Super gemacht! 🎉', sub, onNext }: { game: DeutschId; sticker: string; text: string; title?: string; sub?: string; onNext: () => void }) => {
  const g = DEUTSCH_GAMES[game];
  return (
    <div className="win-screen" style={{ background: `linear-gradient(135deg, ${g.color}66 0%, ${g.color}22 100%)` }}>
      <div className="win-card">
        <div className="win-sticker">{sticker}</div>
        <h2 className="win-title">{title}</h2>
        <p className="win-subtitle">{g.icon} {g.label}{sub && <><br />{sub}</>}</p>
        <PandaStamp text={text} />
        <button className="win-btn" onClick={onNext}>Weiter →</button>
      </div>
    </div>
  );
};

// Geschichten sind lang — da reichen drei fuer einen Sticker. Lernwoerter kurz.
const ROUND: Partial<Record<PlayId, number>> = { geschichten: 3, lernwoerter: 8 };

const Practice = ({ game, box, onBack, onSticker, onResult }: Props & { game: PlayId }) => {
  const total = ROUND[game] ?? 6;
  // Die letzten zwei Aufgaben — eine Wiederholung kommt fruehestens danach
  const recent = useRef<string[]>([]);
  const roll = (exclude: string[]): DTask => {
    const due = dueItems(box, game).filter(b => !exclude.includes(b.task.id));
    return due.length && Math.random() < 0.5
      ? refresh(pick(due).task)
      : drawFresh(`de-${game}`, 6, () => pick(DEUTSCH_TASKS[game])(), x => x.id);
  };
  const [task, setTask] = useState<DTask>(() => roll([]));
  const [count, setCount] = useState(0);
  const [solved, setSolved] = useState(0);
  const [won, setWon] = useState<string | null>(null);

  const done = (ok: boolean, firstTry: boolean) => {
    onResult(task, firstTry);
    const s = solved + (ok ? 1 : 0);
    setSolved(s);
    if (s >= total) { setWon(pick(STICKERS)); return; }
    recent.current = [task.id, ...recent.current].slice(0, 2);
    setTask(roll(recent.current));
    setCount(c => c + 1);
  };

  if (won) return <Win game={game} sticker={won} text="Super!" onNext={() => { onSticker(won); onBack(); }} />;

  return (
    <div className="game-page dk-page" style={{ background: `linear-gradient(160deg, ${DEUTSCH_GAMES[game].color}28 0%, #fbf7ef 100%)` }}>
      <Header game={game} onBack={onBack} />
      <div className="game-container tk-container">
        <StarProgress solved={solved} total={total} />
        <Card key={count} task={task} onDone={done} />
      </div>
    </div>
  );
};

// Fehler-Kiste: nur Faelliges aus allen Haeusern. Was wieder nicht klappt,
// kommt am Ende der Runde noch einmal.
const Repeat = ({ box, onBack, onSticker, onResult }: Props) => {
  const [queue, setQueue] = useState<DTask[]>(() => shuffle(dueItems(box)).slice(0, 8).map(b => refresh(b.task)));
  const [at, setAt] = useState(0);
  const [won, setWon] = useState<string | null>(null);
  const [again] = useState(() => new Set<string>());

  const done = (_ok: boolean, firstTry: boolean) => {
    const t = queue[at];
    onResult(t, firstTry);
    let q = queue;
    if (!firstTry && !again.has(t.id)) { again.add(t.id); q = [...queue, refresh(t)]; setQueue(q); }
    if (at + 1 >= q.length) { setWon(pick(STICKERS)); return; }
    setAt(at + 1);
  };

  if (won) return <Win game="wiederholen" sticker={won} title="Kiste geleert! 🎉" text="Super!" onNext={() => { onSticker(won); onBack(); }} />;

  return (
    <div className="game-page dk-page" style={{ background: 'linear-gradient(160deg, #6d4c4128 0%, #fbf7ef 100%)' }}>
      <Header game="wiederholen" onBack={onBack} />
      <div className="game-container tk-container">
        {queue.length === 0
          ? <div className="dk-card"><p className="tk-prompt">Die Kiste ist leer — gerade gibt es nichts zu wiederholen. 🎉</p><button className="tk-next" onClick={onBack}>Zurück</button></div>
          : <>
              <div className="dk-test-count">Aufgabe {at + 1} von {queue.length}</div>
              <Card key={at} task={queue[at]} onDone={done} />
            </>}
      </div>
    </div>
  );
};

const verdict = (score: number, total: number) =>
  score === total ? 'Toll, 0 Fehler!' : score >= total * 0.85 ? 'Super!' : score >= total * 0.6 ? 'Gut gemacht!' : 'Weiter üben!';

// Der Test: jede Aufgabe einmal, Hilfe gibt es auch hier — aber nur, was
// gleich beim ersten Mal sitzt, zaehlt als Punkt.
const Test = ({ onBack, onSticker, onResult, onPlay }: Props) => {
  const [tasks] = useState(() => TEST_PLAN.map(g => g()));
  const [at, setAt] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [won, setWon] = useState(false);

  const done = (_ok: boolean, firstTry: boolean) => {
    onResult(tasks[at], firstTry);
    const r = [...results, firstTry];
    setResults(r);
    setAt(at + 1);
    if (r.length === tasks.length) playSound(r.filter(Boolean).length >= tasks.length * 0.6 ? 'correct' : 'wrong');
  };

  if (won) {
    const sc = results.filter(Boolean).length;
    return <Win game="deutsch-test" sticker="📝" title="Test geschafft! 🎉" sub={`${sc} von ${tasks.length} gleich richtig`} text={verdict(sc, tasks.length)} onNext={() => { onSticker('📝'); onBack(); }} />;
  }

  const finished = at >= tasks.length;
  const score = results.filter(Boolean).length;
  const weak = [...new Set(tasks.filter((_, k) => !results[k]).map(t => t.topic))];

  return (
    <div className="game-page dk-page" style={{ background: '#efe9dd' }}>
      <Header game="deutsch-test" onBack={onBack} />
      <div className="game-container tk-container">
        {!finished ? (
          <>
            <div className="dk-test-count">Aufgabe {at + 1} von {tasks.length}</div>
            <Card key={at} task={tasks[at]} onDone={done} />
          </>
        ) : (
          <div className="dk-card dk-test-result">
            <PandaStamp text={verdict(score, tasks.length)} />
            <p className="exam-score">{score} von {tasks.length} gleich richtig</p>
            {weak.length > 0 && (
              <div className="dk-weak">
                <p>Das kannst du noch üben:</p>
                {weak.map((t: DTopic) => (
                  <button key={t} className="topic-chip" style={{ background: DEUTSCH_GAMES[PRACTICE_IN[t]].color }} onClick={() => onPlay(PRACTICE_IN[t])}>
                    {DEUTSCH_GAMES[PRACTICE_IN[t]].icon} {DTOPIC_LABEL[t]}
                  </button>
                ))}
              </div>
            )}
            <button className="tk-next" onClick={() => setWon(true)}>Sticker abholen 📝</button>
          </div>
        )}
      </div>
    </div>
  );
};

export const DeutschGame = (props: Props) =>
  props.game === 'deutsch-test' ? <Test {...props} />
  : props.game === 'wiederholen' ? <Repeat {...props} />
  : <Practice {...props} game={props.game} />;
