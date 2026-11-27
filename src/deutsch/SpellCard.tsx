import { useEffect, useRef, useState } from 'react';
import { playSound } from '../games/shared';
import { PandaTip, TeacherCheck } from '../ui/Panda';
import { canSpeak, getMode, onVoices, setMode, speak, type Mode } from './speech';
import type { OnDone } from './DeutschCard';
import type { DTask } from './tasks';

// Ein Lernwort schreiben. Zwei Wege:
//   hoeren — der Panda diktiert ("der Hund"), das Kind schreibt "Hund"
//   lesen  — das Wort blitzt drei Sekunden auf, dann schreibt das Kind es auswendig
// Geschrieben wird auf einer eigenen Buchstaben-Tastatur (die Handy-Tastatur
// wuerde das Bild verschieben); am PC geht auch die echte Tastatur.
// Gross oder klein entscheidet das Kind selbst — das gehoert zur Aufgabe.

const ROWS = [
  ['q', 'w', 'e', 'r', 't', 'z', 'u', 'i', 'o', 'p', 'ü'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä'],
  ['y', 'x', 'c', 'v', 'b', 'n', 'm', 'ß'],
];
const LETTER = /^[a-zäöüß]$/i;
const FLASH_MS = 3000;

type Phase = 'ask' | 'right' | 'reveal';

export const SpellCard = ({ task, onDone }: { task: DTask; onDone: OnDone }) => {
  const sp = task.spell!;
  const say = sp.art ? `${sp.art} ${sp.word}` : sp.word;
  const [voiceOk, setVoiceOk] = useState(canSpeak);
  useEffect(() => onVoices(() => setVoiceOk(canSpeak())), []);
  const [modePref, setModePref] = useState<Mode>(getMode);
  const mode: Mode = voiceOk ? modePref : 'lesen';

  const [typed, setTyped] = useState('');
  const [shift, setShift] = useState(false);
  const [phase, setPhase] = useState<Phase>('ask');
  const [tries, setTries] = useState(0);
  const [helped, setHelped] = useState(false);
  const [lastWrong, setLastWrong] = useState('');
  const [showing, setShowing] = useState(false);
  const timer = useRef(0);
  const flashTimer = useRef(0);
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(flashTimer.current); }, []);

  const flash = (ms = FLASH_MS) => {
    setShowing(true);
    clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setShowing(false), ms);
  };
  // Zu Beginn: vorsprechen bzw. kurz zeigen
  useEffect(() => {
    if (mode === 'hoeren') speak(say); else flash();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const switchMode = (m: Mode) => { setMode(m); setModePref(m); };

  const submit = () => {
    if (phase !== 'ask' || !typed) return;
    if (typed === sp.word) {
      playSound('correct');
      setPhase('right');
      const first = tries === 0 && !helped;
      timer.current = window.setTimeout(() => onDone(true, first), 1300);
      return;
    }
    playSound('wrong');
    setLastWrong(typed);
    setTyped('');
    const t = tries + 1;
    setTries(t);
    if (t >= 2) setPhase('reveal');
  };

  const type = (ch: string) => {
    if (phase !== 'ask' || typed.length >= 16) return;
    setTyped(v => v + (shift ? ch.toUpperCase() : ch));
    setShift(false);
  };
  const back = () => { if (phase === 'ask') setTyped(v => v.slice(0, -1)); };

  // Echte Tastatur am PC
  const handlers = useRef({ type, back, submit });
  handlers.current = { type, back, submit };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') { e.preventDefault(); handlers.current.back(); return; }
      if (e.key === 'Enter') { e.preventDefault(); handlers.current.submit(); return; }
      if (LETTER.test(e.key)) {
        e.preventDefault();
        setShift(false);
        setTyped(v => (v.length >= 16 ? v : v + e.key));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const again = () => {
    if (mode === 'hoeren') speak(say);
    else { setHelped(true); flash(2000); }
  };

  const caseOnly = lastWrong !== '' && lastWrong.toLowerCase() === sp.word.toLowerCase();
  const shown = phase !== 'ask' ? sp.word : typed;

  return (
    <div className="dk-card dk-spell">
      <div className="tk-head">
        <p className="tk-prompt">{mode === 'hoeren' ? 'Hör gut zu und schreibe das Wort.' : 'Merk dir das Wort und schreibe es dann.'}</p>
        {phase === 'right' && <TeacherCheck size={44} />}
      </div>

      {voiceOk && (
        <div className="dk-mode" role="group" aria-label="Wie geübt wird">
          <button className={mode === 'hoeren' ? 'on' : ''} onClick={() => switchMode('hoeren')}>👂 Hören</button>
          <button className={mode === 'lesen' ? 'on' : ''} onClick={() => switchMode('lesen')}>👀 Lesen</button>
        </div>
      )}

      <div className="dk-spell-stage">
        {sp.emoji && <span className="dk-emoji">{sp.emoji}</span>}
        {mode === 'lesen' && showing && phase === 'ask'
          ? <span className="dk-flash">{say}</span>
          : phase === 'ask' && (
            <button className="dk-again" onClick={again}>{mode === 'hoeren' ? '🔊 Nochmal hören' : '👀 Nochmal zeigen'}</button>
          )}
      </div>

      {/* Was geschrieben wurde — Buchstabe fuer Buchstabe */}
      <div className={`dk-typed ${phase}`}>
        {sp.art && <span className="dk-typed-art">{sp.art}</span>}
        <span className="dk-typed-word">
          {[...shown].map((c, i) => <span key={i} className="dk-letter">{c}</span>)}
          {phase === 'ask' && <span className="dk-caret" />}
        </span>
      </div>

      {/* Letzter Versuch: falsche Buchstaben markiert */}
      {lastWrong && phase !== 'right' && (
        <div className="dk-wrong-try">
          <span>Du hast geschrieben:</span>
          <span className="dk-typed-word">
            {[...lastWrong].map((c, i) => <span key={i} className={`dk-letter ${c === sp.word[i] ? '' : 'off'}`}>{c}</span>)}
          </span>
        </div>
      )}

      {phase === 'ask' && (
        <div className="dk-pad">
          {ROWS.map((row, r) => (
            <div key={r} className="dk-pad-row">
              {r === 2 && <button className={`dk-key wide ${shift ? 'on' : ''}`} onClick={() => setShift(s => !s)} aria-label="Großbuchstabe">⇧</button>}
              {row.map(ch => <button key={ch} className="dk-key" onClick={() => type(ch)}>{shift ? ch.toUpperCase() : ch}</button>)}
              {r === 2 && <button className="dk-key wide" onClick={back} aria-label="Löschen">⌫</button>}
            </div>
          ))}
          <button className="tk-next dk-check" onClick={submit} disabled={!typed}>Fertig ✓</button>
        </div>
      )}

      <div className="tk-feedback-area">
        {phase === 'right' && <div className="tk-feedback right">Richtig geschrieben! 🎉</div>}
        {phase === 'ask' && tries === 1 && (
          caseOnly
            ? <div className="tk-feedback hint">Fast! Schau auf den ersten Buchstaben: groß oder klein? Tippe ⇧ für einen Großbuchstaben.</div>
            : <PandaTip>{task.hint}</PandaTip>
        )}
        {phase === 'reveal' && (
          <div className="tk-feedback reveal">
            <span>So schreibt man es: <b>{task.solution}</b></span>
            <PandaTip>{task.hint}</PandaTip>
            <button className="tk-next" onClick={() => onDone(false, false)}>Weiter →</button>
          </div>
        )}
      </div>
    </div>
  );
};
