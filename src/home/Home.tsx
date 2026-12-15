import './home.css';
import { useEffect, useState } from 'react';
import { Star, Volume2, VolumeX } from 'lucide-react';
import { isSoundOn, setSoundOn } from '../games/shared';
import { PandaFace } from '../ui/Panda';
import { getName, setName } from '../ui/profile';
import { canInstall, install, isInstalled, isIOS, onInstallChange } from '../ui/install';
import { isPlayable, type Category } from '../world/games';
import { daysUntil, formatDate, nextExam } from '../world/exams';
import { LEVEL_TEXT, levelOf, type TopicStats } from '../world/lernstand';
import { DEUTSCH_ZETTEL } from '../deutsch/lernzettel';
import type { DeutschId } from '../deutsch/games';
import { dueItems, type DeutschSave } from '../deutsch/store';

// Die Startseite von Pandastadt. Von oben nach unten:
//   Panda mit Sprechblase (beim ersten Mal: "Wie heisst du?")
//   je angekuendigte Arbeit eine kleine Kreidetafel mit den drei schwaechsten
//     Themen — Karte → Lernzettel, Thema → direkt ins Spiel
//   die beiden Faecher (Zahlenland, Wortinseln)
//   Fehler-Kiste, wenn etwas faellig ist
// Ein dauerhaftes Menue gibt es nicht; die anderen Seiten haben ← und 🏠.

interface Props {
  mathStickers: Record<string, string[]>;
  mathStats: TopicStats;
  deutsch: DeutschSave;
  onMathe: () => void;
  onMatheGame: (g: Category) => void;
  onDeutsch: () => void;
  onDeutschGame: (g: DeutschId) => void;
  onArbeit: (fach: 'mathe' | 'deutsch') => void;
}

// Eine Zeile auf der Arbeits-Karte
interface Line { text: string; level: number; open: () => void; }
interface ExamCard { fach: 'mathe' | 'deutsch'; name: string; date: string; days: number; lines: Line[]; }

const ChalkBoxes = ({ level }: { level: number }) => (
  <span className="chalk-boxes" title={LEVEL_TEXT[level]} aria-label={LEVEL_TEXT[level]}>
    {[1, 2, 3, 4].map(i => <span key={i} className={i <= level ? 'filled' : ''} />)}
  </span>
);

const dayText = (d: number) => (d === 0 ? 'heute!' : d === 1 ? 'morgen!' : `noch ${d} Tage`);
const weekday = (iso: string) => ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][new Date(`${iso}T12:00:00`).getDay()];

// Die schwaechsten zuerst: noch nie geuebt (0) und unsicher (1) stehen oben,
// bei Gleichstand die Reihenfolge des Lernzettels.
const weakest = (lines: Line[], n = 3) =>
  lines.map((l, i) => ({ l, i })).sort((a, b) => a.l.level - b.l.level || a.i - b.i).slice(0, n).map(x => x.l);

const GREETINGS = [
  'Was üben wir heute?', 'Schön, dass du da bist!', 'Auf geht’s — ich bin bereit!',
  'Heute schon etwas gelernt?', 'Lust auf ein paar Sticker?', 'Ich habe Bambus und gute Laune dabei!',
];

const NameForm = ({ initial, onSave }: { initial: string; onSave: (n: string) => void }) => {
  const [v, setV] = useState(initial);
  return (
    <form className="home-name-form" onSubmit={e => { e.preventDefault(); onSave(v); }}>
      <input
        className="home-name-input" value={v} onChange={e => setV(e.target.value)}
        placeholder="Dein Vorname" maxLength={20} autoComplete="off" enterKeyHint="done" aria-label="Dein Vorname"
      />
      <button className="tk-next" type="submit">{v.trim() ? 'Los geht’s!' : 'Ohne Namen'}</button>
    </form>
  );
};

export const Home = ({ mathStickers, mathStats, deutsch, onMathe, onMatheGame, onDeutsch, onDeutschGame, onArbeit }: Props) => {
  const [name, setNameState] = useState(getName);
  const [asking, setAsking] = useState(() => !getName());
  const [sound, setSound] = useState(isSoundOn);
  const [installable, setInstallable] = useState(canInstall);
  useEffect(() => onInstallChange(() => setInstallable(canInstall())), []);
  const [iosHint, setIosHint] = useState(false);
  const [day] = useState(() => Math.floor(Date.now() / 86_400_000));
  const showInstall = !isInstalled() && (installable || isIOS());
  const saveName = (n: string) => { setName(n); setNameState(n.trim()); setAsking(false); };

  const mathCount = Object.values(mathStickers).flat().length;
  const deutschCount = Object.values(deutsch.stickers).flat().length;
  const boxDue = dueItems(deutsch.box).length;

  // ── Anstehende Arbeiten ──
  const exams: ExamCard[] = [];
  if (DEUTSCH_ZETTEL.date) {
    const d = daysUntil({ date: DEUTSCH_ZETTEL.date, topics: [] });
    if (d >= 0) exams.push({
      fach: 'deutsch', name: 'Deutscharbeit', date: DEUTSCH_ZETTEL.date, days: d,
      lines: DEUTSCH_ZETTEL.topics.map(t => ({ text: t.text, level: levelOf(deutsch.stats[t.topic]), open: () => onDeutschGame(t.games[0]) })),
    });
  }
  const mExam = nextExam();
  if (mExam) exams.push({
    fach: 'mathe', name: 'Mathearbeit', date: mExam.date, days: daysUntil(mExam),
    lines: mExam.topics.map(t => {
      const g = t.games.find(isPlayable);
      const level = t.topics?.length ? Math.min(...t.topics.map(x => levelOf(mathStats[x]))) : 0;
      return { text: t.text, level, open: () => (g ? onMatheGame(g) : onArbeit('mathe')) };
    }),
  });
  exams.sort((a, b) => a.date.localeCompare(b.date));

  // ── Was der Panda sagt ──
  const next = exams[0];
  const tip = next ? weakest(next.lines, 1)[0] : undefined;
  const message = next && next.days === 0 ? `Heute ist die ${next.name} — viel Glück! 🍀`
    : next && next.days === 1 ? `Morgen ist die ${next.name} — du schaffst das!`
    : next ? `Noch ${next.days} Tage bis zur ${next.name}.${tip ? ` Heute üben wir „${tip.text}“?` : ''}`
    : boxDue > 0 ? `${boxDue} ${boxDue === 1 ? 'Aufgabe wartet' : 'Aufgaben warten'} in der Fehler-Kiste auf dich.`
    : GREETINGS[day % GREETINGS.length];

  return (
    <div className="home-screen">
      <header className="home-header">
        <div className="home-brand">
          <h1 className="home-title"><PandaFace size={40} /> <span className="home-owner">Julia’s</span> Pandastadt</h1>
          <span className="home-sub">Lernakademie der Panda-Klasse 3b</span>
        </div>
        <button className="sound-btn" onClick={() => { setSoundOn(!sound); setSound(!sound); }} aria-label={sound ? 'Ton ausschalten' : 'Ton einschalten'}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </header>

      <div className="home-main">
        <div className="home-left">
          <section className="home-panda">
            <div className="home-panda-face"><PandaFace size={92} /></div>
            <div className="home-bubble">
              {asking ? (
                <>
                  <p><b>Hallo!</b> Ich bin der Klassen-Panda. Wie heißt du?</p>
                  <NameForm initial={name} onSave={saveName} />
                </>
              ) : (
                <p><b>Hallo{name ? ` ${name}` : ''}!</b> {message}</p>
              )}
            </div>
          </section>

          {exams.map(ex => (
            <section key={ex.fach} className="exam-card" aria-label={ex.name}>
              <button className="exam-card-head" onClick={() => onArbeit(ex.fach)}>
                <span className="exam-card-title">📝 {ex.name}</span>
                <span className="exam-card-date">{weekday(ex.date)} {formatDate({ date: ex.date, topics: [] }).slice(0, 6)} · <b>{dayText(ex.days)}</b></span>
                <span className="exam-card-more">Lernzettel →</span>
              </button>
              <ul>
                {ex.lines.map(l => (
                  <li key={l.text}>
                    <button className="tafel-line" onClick={l.open}>
                      <ChalkBoxes level={l.level} /><span>{l.text}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {boxDue > 0 && (
            <button className="home-box" onClick={() => onDeutschGame('wiederholen')}>
              <span>🔁</span><span>{boxDue} Fehler wiederholen</span><span className="home-box-go">→</span>
            </button>
          )}
        </div>

        <section className="home-subjects">
          <button className="subject-card mathe" onClick={onMathe}>
            <span className="subject-icon">🔢</span>
            <span className="subject-name">Mathe</span>
            <span className="subject-world">Zahlenland</span>
            <span className="subject-stars"><Star size={16} fill="#f59e0b" stroke="none" /> {mathCount}</span>
          </button>
          <button className="subject-card deutsch" onClick={onDeutsch}>
            <span className="subject-icon">📖</span>
            <span className="subject-name">Deutsch</span>
            <span className="subject-world">Wortinseln</span>
            <span className="subject-stars"><Star size={16} fill="#f59e0b" stroke="none" /> {deutschCount}</span>
          </button>
        </section>
      </div>

      <footer className="home-foot">
        {showInstall && (
          <div className="home-install">
            <button className="tk-next home-install-btn" onClick={() => (installable ? void install() : setIosHint(h => !h))}>
              📲 Als App installieren
            </button>
            {iosHint && <p className="home-install-ios">Tippe in Safari oben auf <b>Teilen</b> <span aria-hidden="true">⬆️</span> und dann auf <b>„Zum Home-Bildschirm“</b>. Danach gibt es Pandastadt als App — auch ohne Internet.</p>}
          </div>
        )}
        {!asking && <button className="home-link" onClick={() => setAsking(true)}>{name ? `Nicht ${name}? Namen ändern` : 'Namen eintragen'}</button>}
      </footer>
    </div>
  );
};
