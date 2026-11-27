import './deutsch.css';
import { useEffect, useRef, useState } from 'react';
import { playSound, shuffle } from '../games/shared';
import { PandaTip, TeacherCheck } from '../ui/Panda';
import type { DTask, Gap } from './tasks';

// Eine Deutsch-Aufgabe auf liniertem Heftpapier. Alles wird angetippt.
//
// Wie in Rechenland: ein Fehler bringt den Panda-Tipp, nach zwei Fehlern an
// derselben Stelle steht die Loesung da. "Beim ersten Versuch richtig" zaehlt
// nur, wenn weder ein Fehler noch die Hilfe dazwischen war — daraus waechst
// der Lernstand an der Tafel.

type Phase = 'ask' | 'right' | 'reveal';
export type OnDone = (right: boolean, firstTry: boolean) => void;

// Die Luecke im Satz: leer ein Strich, sonst das Wort in "Fueller"-Blau
const Slot = ({ word, base, state }: { word?: string; base?: string; state: '' | 'right' | 'solution' | 'active' }) => (
  <span className={`dk-slot ${state}`}>
    <span className="dk-slot-word">{word ?? ' '}</span>
    {base && <span className="dk-slot-base">{base}</span>}
  </span>
);

export const DeutschCard = ({ task, onDone }: { task: DTask; onDone: OnDone }) => {
  const [phase, setPhase] = useState<Phase>('ask');
  const [mistakes, setMistakes] = useState(0);
  const [helped, setHelped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);   // Auswahl: falsch Angetipptes
  const [shake, setShake] = useState('');
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Geschichte: welche Luecke dran ist, was schon drinsteht
  const gaps = (task.story?.parts.filter(p => typeof p !== 'string') ?? []) as Gap[];
  const [gapAt, setGapAt] = useState(0);
  const [gapMiss, setGapMiss] = useState(0);
  const [gapRevealed, setGapRevealed] = useState<number[]>([]);

  // Paare: rechte Spalte gemischt, gefundene Paare
  const [rightOrder] = useState(() => (task.pairs ? shuffle(task.pairs.right.map((_, i) => i)) : []));
  const [leftSel, setLeftSel] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);

  // Sortieren: eins nach dem anderen
  const [placed, setPlaced] = useState<number[]>([]);

  // Bauen: angetippte Kaertchen
  const [built, setBuilt] = useState<string[]>([]);

  // Antippen im Text: gefundene Woerter
  const [found, setFound] = useState<number[]>([]);
  const markTargets = task.mark?.tokens.map((x, i) => (x.target ? i : -1)).filter(i => i >= 0) ?? [];

  const firstTry = () => mistakes === 0 && !helped;
  const done = (ok: boolean) => {
    playSound('correct');
    setPhase('right');
    const ft = ok && firstTry();
    timer.current = window.setTimeout(() => onDone(true, ft), 1100);
  };
  const reveal = () => { setPhase('reveal'); };
  const miss = (key: string) => {
    playSound('wrong');
    setMistakes(m => m + 1);
    setShowHint(true);
    setShake(key);
    timer.current = window.setTimeout(() => setShake(''), 450);
  };

  // ── Auswahl und Satz mit Luecke ──
  const one = task.gap ?? task.choice;
  const choose = (o: string) => {
    if (phase !== 'ask' || !one || wrongPicks.includes(o)) return;
    if (o === one.answer) { done(true); return; }
    setWrongPicks(w => [...w, o]);
    miss(o);
    // Zwei Fehler — oder bei nur zwei Moeglichkeiten schon einer — dann steht die Loesung da.
    if (wrongPicks.length + 1 >= Math.min(2, one.options.length - 1)) reveal();
  };

  // ── Geschichte ──
  const chooseGap = (o: string) => {
    if (phase !== 'ask') return;
    const g = gaps[gapAt];
    if (o === g.answer) {
      setGapMiss(0);
      setWrongPicks([]);
      if (gapAt + 1 >= gaps.length) { if (gapRevealed.length === 0) done(true); else reveal(); }
      setGapAt(gapAt + 1);
      if (gapAt + 1 < gaps.length) playSound('correct');
      return;
    }
    if (wrongPicks.includes(o)) return;
    miss(o);
    setWrongPicks(w => [...w, o]);
    if (gapMiss + 1 >= 2) {
      // Zweimal daneben: die Luecke wird gefuellt, es geht weiter.
      setGapRevealed(r => [...r, gapAt]);
      setGapMiss(0);
      setWrongPicks([]);
      if (gapAt + 1 >= gaps.length) reveal();
      setGapAt(gapAt + 1);
    } else setGapMiss(gapMiss + 1);
  };

  // ── Paare ──
  const tapLeft = (i: number) => { if (phase === 'ask' && !matched.includes(i)) setLeftSel(i); };
  const tapRight = (i: number) => {
    if (phase !== 'ask' || matched.includes(i)) return;
    if (leftSel === null) { setShake(`l`); timer.current = window.setTimeout(() => setShake(''), 450); return; }
    if (leftSel === i) {
      const m = [...matched, i];
      setMatched(m);
      setLeftSel(null);
      if (m.length === task.pairs!.left.length) done(true); else playSound('correct');
      return;
    }
    miss(`r${i}`);
  };

  // ── Sortieren ──
  const sortItems = task.sort?.items ?? [];
  const current = sortItems[placed.length];
  const tapColumn = (col: number) => {
    if (phase !== 'ask' || !current) return;
    if (col !== current.col) { miss(`c${col}`); return; }
    const p = [...placed, placed.length];
    setPlaced(p);
    if (p.length === sortItems.length) done(true); else playSound('correct');
  };

  // ── Bauen ──
  const tapTile = (t: string) => {
    if (phase !== 'ask' || !task.build || built.includes(t)) return;
    if (t !== task.build.answer[built.length]) { miss(`t${t}`); return; }
    const b = [...built, t];
    setBuilt(b);
    if (b.length === task.build.answer.length) done(true);
  };

  // ── Im Text antippen ──
  const tapWord = (i: number) => {
    if (phase !== 'ask' || !task.mark || found.includes(i)) return;
    if (!task.mark.tokens[i].target) { miss(`w${i}`); return; }
    const f = [...found, i];
    setFound(f);
    if (f.length === markTargets.length) done(true); else playSound('correct');
  };

  // ── Hilfe: erst Tipp, dann Loesung ──
  const help = () => {
    setHelped(true);
    if (!showHint) { setShowHint(true); return; }
    if (task.story) { setGapRevealed(r => [...r, ...gaps.map((_, i) => i).filter(i => i >= gapAt)]); setGapAt(gaps.length); }
    if (task.pairs) setMatched(task.pairs.left.map((_, i) => i));
    if (task.sort) setPlaced(sortItems.map((_, i) => i));
    if (task.build) setBuilt(task.build.answer);
    if (task.mark) setFound(markTargets);
    reveal();
  };

  const solved = phase !== 'ask';
  const show = task.show;

  return (
    <div className="dk-card">
      <div className="tk-head">
        <p className="tk-prompt">{task.prompt}</p>
        {phase === 'right' && <TeacherCheck size={44} />}
      </div>

      {show && (
        <div className="dk-show">
          {show.emoji && <div className="dk-emoji">{show.emoji}</div>}
          {show.big && <div className="dk-big">{show.big}</div>}
          {show.lines?.map(l => <p key={l} className="dk-line">{l}</p>)}
          {show.cards && (
            <div className="dk-contest">
              {show.cards.map(c => (
                <div key={c.name} className="dk-contest-card">
                  <span className="handwriting">{c.name}</span>
                  <b>{c.value}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Satz mit Luecke */}
      {task.gap && (
        <p className="dk-sentence">
          {task.gap.before}
          <Slot
            word={solved ? task.gap.answer : undefined}
            base={task.gap.base}
            state={phase === 'right' ? 'right' : phase === 'reveal' ? 'solution' : 'active'}
          />
          {task.gap.after}
        </p>
      )}

      {/* Geschichte: Luecke fuer Luecke */}
      {task.story && (
        <div className="dk-story">
          <h3 className="dk-story-title">{task.story.title}</h3>
          <p>
            {(() => {
              let k = -1;
              return task.story.parts.map((p, i) => {
                if (typeof p === 'string') return <span key={i}>{p}</span>;
                k++;
                const filled = k < gapAt;
                const st = gapRevealed.includes(k) ? 'solution' : filled ? 'right' : k === gapAt ? 'active' : '';
                return <Slot key={i} word={filled ? p.answer : undefined} base={p.base} state={st} />;
              });
            })()}
          </p>
        </div>
      )}

      {/* Antwort-Knoepfe fuer Luecke, Auswahl und Geschichte */}
      {one && (
        <div className="dk-options">
          {one.options.map(o => {
            const st = solved && o === one.answer ? 'right' : wrongPicks.includes(o) ? 'wrong' : '';
            return <button key={o} className={`dk-option ${st} ${shake === o ? 'shake' : ''}`} onClick={() => choose(o)}>{o}</button>;
          })}
        </div>
      )}
      {task.story && gapAt < gaps.length && phase === 'ask' && (
        <div className="dk-options">
          {gaps[gapAt].options.map(o => (
            <button key={o} className={`dk-option ${wrongPicks.includes(o) ? 'wrong' : ''} ${shake === o ? 'shake' : ''}`} onClick={() => chooseGap(o)}>{o}</button>
          ))}
        </div>
      )}

      {/* Paare */}
      {task.pairs && (
        <div className={`dk-pairs ${shake === 'l' ? 'nudge' : ''}`}>
          <div className="dk-pair-col">
            {task.pairs.left.map((w, i) => (
              <button key={w} className={`dk-pair ${matched.includes(i) ? 'matched' : ''} ${leftSel === i ? 'selected' : ''}`} onClick={() => tapLeft(i)}>{w}</button>
            ))}
          </div>
          <div className="dk-pair-col">
            {rightOrder.map(i => (
              <button key={task.pairs!.right[i]} className={`dk-pair ${matched.includes(i) ? 'matched' : ''} ${shake === `r${i}` ? 'shake' : ''}`} onClick={() => tapRight(i)}>{task.pairs!.right[i]}</button>
            ))}
          </div>
        </div>
      )}
      {task.pairs && phase === 'ask' && <p className="dk-howto">{leftSel === null ? 'Tippe links ein Wort an …' : '… und dann rechts das passende.'}</p>}

      {/* Sortieren */}
      {task.sort && (
        <>
          {current && phase === 'ask' && (
            <div className="dk-sort-current">
              <span className="dk-howto">Wohin gehört</span>
              <span className="dk-chip big">{current.word}</span>
            </div>
          )}
          <div className="dk-columns" style={{ gridTemplateColumns: `repeat(${task.sort.columns.length}, minmax(0, 1fr))` }}>
            {task.sort.columns.map((c, col) => (
              <button key={c} className={`dk-column ${shake === `c${col}` ? 'shake' : ''}`} onClick={() => tapColumn(col)} disabled={solved}>
                <span className="dk-column-head">{c}</span>
                {placed.map(i => sortItems[i]).filter(it => it.col === col).map(it => (
                  <span key={it.word} className="dk-chip placed">{it.word}{it.after && <> → <b>{it.after}</b></>}</span>
                ))}
              </button>
            ))}
          </div>
        </>
      )}

      {/* Bauen */}
      {task.build && (
        <>
          <div className="dk-build">
            {task.build.answer.map((_, i) => (
              <span key={i} className={`dk-build-slot ${built[i] ? 'filled' : ''}`}>{built[i] ?? ' '}</span>
            )).flatMap((el, i) => (i ? [<span key={`p${i}`} className="dk-plus">+</span>, el] : [el]))}
            {built.length === task.build.answer.length && <><span className="dk-plus">=</span><span className="dk-build-result">{task.build.result}</span></>}
          </div>
          <div className="dk-tiles">
            {task.build.tiles.map(t => (
              <button key={t} className={`dk-tile ${built.includes(t) || solved ? 'used' : ''} ${shake === `t${t}` ? 'shake' : ''}`} onClick={() => tapTile(t)} disabled={built.includes(t) || solved}>{t}</button>
            ))}
          </div>
        </>
      )}

      {/* Woerter im Text antippen */}
      {task.mark && (
        <div className="dk-story dk-mark">
          <h3 className="dk-story-title">{task.mark.title}</h3>
          <p>
            {task.mark.tokens.map((x, i) => (
              <span key={i}>
                <button
                  className={`dk-word ${found.includes(i) ? (phase === 'reveal' && !x.target ? '' : 'found') : ''} ${phase === 'reveal' && x.target ? 'solution' : ''} ${shake === `w${i}` ? 'shake wrong' : ''}`}
                  onClick={() => tapWord(i)} disabled={solved}
                >{x.t}</button>{' '}
              </span>
            ))}
          </p>
          <p className="dk-howto">{found.length} von {markTargets.length} gefunden</p>
        </div>
      )}

      <div className="tk-feedback-area">
        {phase === 'right' && <div className="tk-feedback right">Richtig! 🎉</div>}
        {phase === 'ask' && showHint && <PandaTip>{task.hint}</PandaTip>}
        {phase === 'reveal' && (
          <div className="tk-feedback reveal">
            <span>So ist es richtig: <b>{task.solution}</b></span>
            <PandaTip>{task.hint}</PandaTip>
            <button className="tk-next" onClick={() => onDone(false, false)}>Weiter →</button>
          </div>
        )}
        {phase === 'ask' && <button className="tk-help" onClick={help}>{showHint ? '👀 Lösung zeigen' : '💡 Hilfe'}</button>}
      </div>
    </div>
  );
};
