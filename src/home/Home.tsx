import './home.css';
import { useEffect, useState } from 'react';
import { Star, Volume2, VolumeX } from 'lucide-react';
import { isSoundOn, setSoundOn } from '../games/shared';
import { PandaFace } from '../ui/Panda';
import { getName, setName } from '../ui/profile';
import { canInstall, install, isInstalled, isIOS, onInstallChange } from '../ui/install';
import { GAMES, isPlayable, type Category } from '../world/games';
import { daysUntil, formatDate, nextExam } from '../world/exams';
import { LEVEL_TEXT, levelOf, type TopicStats } from '../world/lernstand';
import { DEUTSCH_ZETTEL } from '../deutsch/lernzettel';
import type { DeutschId } from '../deutsch/games';
import { dueItems, type DeutschSave } from '../deutsch/store';

// Der Schulhof der Panda-Klasse 3b — die Startseite ueber allen Faechern.
// Oben begruesst der Panda, in der Mitte steht die Tafel mit dem, was als
// Naechstes drankommt, darunter geht es in die Faecher.

interface Props {
  mathStickers: Record<string, string[]>;
  mathStats: TopicStats;
  deutsch: DeutschSave;
  onMathe: () => void;
  onMatheGame: (g: Category) => void;
  onDeutsch: () => void;
  onDeutschGame: (g: DeutschId) => void;
}

// Kreide-Kaestchen wie "Das kann ich schon" — auf der Tafel weiss statt lila
const ChalkBoxes = ({ level }: { level: number }) => (
  <span className="chalk-boxes" title={LEVEL_TEXT[level]} aria-label={LEVEL_TEXT[level]}>
    {[1, 2, 3, 4].map(i => <span key={i} className={i <= level ? 'filled' : ''} />)}
  </span>
);

const dayText = (days: number) => (days === 0 ? 'heute!' : days === 1 ? 'morgen!' : `in ${days} Tagen`);

// Was der Panda sagt — wechselt jeden Tag, damit es nicht immer gleich klingt.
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

export const Home = ({ mathStickers, mathStats, deutsch, onMathe, onMatheGame, onDeutsch, onDeutschGame }: Props) => {
  const [name, setNameState] = useState(getName);
  const [asking, setAsking] = useState(() => !getName());
  const [sound, setSound] = useState(isSoundOn);
  const [installable, setInstallable] = useState(canInstall);
  useEffect(() => onInstallChange(() => setInstallable(canInstall())), []);
  const [iosHint, setIosHint] = useState(false);
  const showInstall = !isInstalled() && (installable || isIOS());
  const saveName = (n: string) => { setName(n); setNameState(n.trim()); setAsking(false); };

  const mathCount = Object.values(mathStickers).flat().length;
  const deutschCount = Object.values(deutsch.stickers).flat().length;
  const exam = nextExam();
  // Einmal beim Oeffnen festgelegt, nicht bei jedem Zeichnen neu
  const [day] = useState(() => Math.floor(Date.now() / 86_400_000));
  const greeting = deutschCount === 0 && !asking
    ? 'Neu: der Wörterwald! Dort üben wir Verben und Adjektive.'
    : GREETINGS[day % GREETINGS.length];

  // Deutsch-Zeilen mit Lernstand; die schwaechste geuebte (oder erste
  // ungeuebte) Zeile bekommt "Heute üben".
  const dLevels = DEUTSCH_ZETTEL.topics.map(t => levelOf(deutsch.stats[t.topic]));
  const dToday = dLevels.some(l => l < 4) ? dLevels.indexOf(Math.min(...dLevels)) : -1;

  // Mathe-Zeilen: nur, wenn eine Arbeit ansteht
  const mLevels = exam?.topics.map(t => (t.topics?.length ? Math.min(...t.topics.map(x => levelOf(mathStats[x]))) : null)) ?? [];

  const boxDue = dueItems(deutsch.box).length;
  const dDays = DEUTSCH_ZETTEL.date ? daysUntil({ date: DEUTSCH_ZETTEL.date, topics: [] }) : null;

  return (
    <div className="home-screen">
      <header className="home-header">
        <h1 className="home-title"><PandaFace size={40} /> Panda-Klasse 3b</h1>
        <button className="sound-btn" onClick={() => { setSoundOn(!sound); setSound(!sound); }} aria-label={sound ? 'Ton ausschalten' : 'Ton einschalten'}>
          {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </header>

      <section className="home-panda">
        <div className="home-panda-face"><PandaFace size={92} /></div>
        <div className="home-bubble">
          {asking ? (
            <>
              <p><b>Hallo!</b> Ich bin der Klassen-Panda. Wie heißt du?</p>
              <NameForm initial={name} onSave={saveName} />
            </>
          ) : (
            <p><b>Hallo{name ? ` ${name}` : ''}!</b> {greeting}</p>
          )}
        </div>
      </section>

      {/* Faecher zuerst — auf dem Handy sind sie sonst unter der Tafel versteckt.
          Ab Tablet-Breite steht die Tafel links, die Faecher rechts daneben. */}
      <div className="home-main">
        {/* ── Faecher ── */}
        <section className="home-subjects">
          <button className="subject-card mathe" onClick={onMathe}>
            <span className="subject-icon">🏝️</span>
            <span className="subject-name">Mathe</span>
            <span className="subject-world">Panda-Rechenland</span>
            <span className="subject-stars"><Star size={16} fill="#f59e0b" stroke="none" /> {mathCount} Sticker</span>
          </button>
          <button className="subject-card deutsch" onClick={onDeutsch}>
            {deutschCount === 0 && <span className="subject-new">neu!</span>}
            <span className="subject-icon">🌳</span>
            <span className="subject-name">Deutsch</span>
            <span className="subject-world">Wörterwald</span>
            <span className="subject-stars"><Star size={16} fill="#f59e0b" stroke="none" /> {deutschCount} Sticker</span>
          </button>
        </section>

        {/* ── Die Tafel ── */}
        <section className="tafel" aria-label="Tafel">
          <div className="tafel-board">
            <h2 className="tafel-heading">Das kommt dran</h2>

            <div className="tafel-cols">
              <div className="tafel-col">
                <h3>Deutsch <span className="tafel-date">{dDays === null ? 'Termin noch offen' : `Arbeit ${dayText(dDays)}`}</span></h3>
                <p className="tafel-sub">{DEUTSCH_ZETTEL.title} · {DEUTSCH_ZETTEL.source}</p>
                <ul>
                  {DEUTSCH_ZETTEL.topics.map((t, k) => (
                    <li key={t.topic}>
                      <button className={`tafel-line ${k === dToday ? 'today' : ''}`} onClick={() => onDeutschGame(t.games[0])}>
                        <span>{t.text}</span>
                        <ChalkBoxes level={dLevels[k]} />
                        {k === dToday && <span className="tafel-today">← heute üben</span>}
                      </button>
                    </li>
                  ))}
                  {boxDue > 0 && (
                    <li>
                      <button className="tafel-line today" onClick={() => onDeutschGame('wiederholen')}>
                        <span>🔁 {boxDue} {boxDue === 1 ? 'Aufgabe' : 'Aufgaben'} aus der Fehler-Kiste</span>
                      </button>
                    </li>
                  )}
                </ul>
              </div>

              <div className="tafel-col">
                <h3>Mathe {exam && <span className="tafel-date">Arbeit am {formatDate(exam).slice(0, 6)} · {dayText(daysUntil(exam))}</span>}</h3>
                {exam ? (
                  <ul>
                    {exam.topics.map((t, k) => {
                      const g = t.games.find(isPlayable);
                      return (
                        <li key={t.text}>
                          <button className="tafel-line" onClick={() => (g ? onMatheGame(g) : onMathe())}>
                            <span>{t.text}</span>
                            {mLevels[k] !== null && <ChalkBoxes level={mLevels[k]!} />}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <>
                    <p className="tafel-sub">Gerade ist keine Mathearbeit angekündigt.</p>
                    <ul>
                      <li><button className="tafel-line" onClick={() => onMatheGame('probearbeit')}><span>{GAMES.probearbeit.icon} Zahlenraum 1000 wiederholen</span></button></li>
                      <li><button className="tafel-line" onClick={() => onMatheGame('einmaleins-gross')}><span>{GAMES['einmaleins-gross'].icon} Einmaleins fit halten</span></button></li>
                    </ul>
                  </>
                )}
              </div>
            </div>
            <p className="tafel-legend"><ChalkBoxes level={4} /> sicher · <ChalkBoxes level={1} /> noch unsicher</p>
          </div>
          <div className="tafel-ledge" aria-hidden="true"><span className="tafel-chalk" /><span className="tafel-sponge" /></div>
        </section>

      </div>

      <footer className="home-foot">
        {showInstall && (
          <div className="home-install">
            <button className="tk-next home-install-btn" onClick={() => (installable ? void install() : setIosHint(h => !h))}>
              📲 Als App auf den Startbildschirm
            </button>
            {iosHint && <p className="home-install-ios">Tippe in Safari oben auf <b>Teilen</b> <span aria-hidden="true">⬆️</span> und dann auf <b>„Zum Home-Bildschirm“</b>. Danach gibt es den Panda als App — auch ohne Internet.</p>}
          </div>
        )}
        {!asking && <button className="home-link" onClick={() => setAsking(true)}>{name ? `Nicht ${name}? Namen ändern` : 'Namen eintragen'}</button>}
        <span>Alles bleibt auf diesem Gerät — kein Konto, keine Daten im Internet.</span>
      </footer>
    </div>
  );
};
