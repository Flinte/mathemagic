/* eslint-disable react-refresh/only-export-components --
   Nur Aufgaben-Generatoren, die ihr Bild als JSX mitliefern. */
import type { ReactNode } from 'react';
import { pick, randInt, shuffle } from '../shared';
import type { Task } from './tasks';
import { GridField } from './GridField';
import {
  BLUE, RED, YELLOW, GREEN, blob, bbox, key, mapCells, sameCells, shift, toCells,
  type Cells, type GridSpec,
} from './geo';

// Aufgaben fuer die Mathearbeit Nr. 3 am 17.12.2026, nach der Checkliste:
// Addition/Subtraktion im Kopf und in Schritten, Zahlenraetsel, Ueberschlagen,
// Sachaufgaben, Vergroessern/Verkleinern, Symmetrie.

const hzE = (n: number) => [Math.floor(n / 100) * 100, Math.floor(n / 10) % 10 * 10, n % 10] as const;

// ── Im Kopf ──
// Nur Aufgaben, die man ohne Zwischenschritte auf Papier rechnen kann.
const kopfPaar = (): [number, number] => {
  switch (randInt(0, 5)) {
    case 0: { const a = randInt(1, 8); return [a * 100, randInt(1, 9 - a) * 100]; }          // 300 + 400
    case 1: { const a = randInt(101, 899); return [a, randInt(1, Math.floor((999 - a) / 100)) * 100]; }   // 456 + 300
    case 2: { const a = randInt(101, 939); return [a, randInt(1, Math.min(9, Math.floor((999 - a) / 10))) * 10]; }   // 456 + 30 (auch ueber den Hunderter)
    case 3: { const a = randInt(10, 98) * 10 + randInt(3, 9); return [a, randInt(10 - (a % 10), 9)]; }   // 456 + 7 mit Zehnerübergang
    case 4: { const a = randInt(1, 9) * 100 + randInt(5, 9) * 10; return [a, randInt(10 - (a % 100) / 10, 9) * 10]; }   // 370 + 50
    default: { const a = randInt(1, 6) * 100 + randInt(1, 8) * 10; const b = randInt(1, 8 - Math.floor(a / 100)) * 100 + randInt(1, 9) * 10; return [a, b]; }   // 340 + 250
  }
};
const okSum = ([a, b]: [number, number]) => a + b <= 1000 && b > 0;

export const kopfPlus = (): Task => {
  let p = kopfPaar(); while (!okSum(p)) p = kopfPaar();
  const [a, b] = p;
  return {
    id: `kp${a}+${b}`, topic: 'kopf-plus', prompt: 'Rechne im Kopf.',
    view: slot => <div className="tk-line tk-big">{a} + {b} = {slot(0)}</div>,
    answers: [String(a + b)],
    hint: 'Rechne Stelle für Stelle: Hunderter zu Hundertern, Zehner zu Zehnern, Einer zu Einern. Werden es 10 Zehner, gibt es einen Hunderter mehr.',
    solution: `${a} + ${b} = ${a + b}`,
  };
};

export const kopfMinus = (): Task => {
  let p = kopfPaar(); while (!okSum(p)) p = kopfPaar();
  const [a, b] = p;
  const c = a + b;
  return {
    id: `km${c}-${b}`, topic: 'kopf-minus', prompt: 'Rechne im Kopf.',
    view: slot => <div className="tk-line tk-big">{c} − {b} = {slot(0)}</div>,
    answers: [String(a)],
    hint: 'Nimm Stelle für Stelle weg. Reichen die Zehner oder Einer nicht, tausche einen Hunderter in 10 Zehner (oder einen Zehner in 10 Einer). Probe: Ergebnis + abgezogene Zahl = Anfangszahl.',
    solution: `${c} − ${b} = ${a}  (Probe: ${a} + ${b} = ${c})`,
  };
};

// ── In Schritten (halbschriftlich) ──
// Meist mit Zehnerübergang — genau da passieren im Heft die Fehler (270 + 348 = 608).
const schrittPaar = (minus: boolean): [number, number] => {
  for (;;) {
    const a = randInt(120, 780);
    const b = randInt(1, 4) * 100 + randInt(1, 9) * 10 + randInt(1, 9);
    if (!minus) {
      if (a + b > 999) continue;
      const ueber = (a % 10) + (b % 10) >= 10 || (a % 100) - (a % 10) + (b % 100) - (b % 10) >= 100;
      if (!ueber && Math.random() < 0.7) continue;
      return [a, b];
    }
    const c = a + b;
    if (c > 999) continue;
    const unter = (c % 10) < (b % 10) || Math.floor(c / 10) % 10 < Math.floor(b / 10) % 10;
    if (!unter && Math.random() < 0.7) continue;
    return [c, b];
  }
};

// Rechnen in Schritten wie im Heft: oben steht, wie zerlegt wird, jeder
// Schritt sagt in Worten, was passiert. Ins erste Kaestchen eines Schritts
// schreibt man das Ergebnis von oben ab — genau so wird es im Heft verlangt.
interface Step { label: string; row: ReactNode }
const Steps = ({ split, steps, result }: { split: ReactNode; steps: Step[]; result: ReactNode }) => (
  <div className="tk-steps">
    <div className="tk-split">{split}</div>
    {steps.map((st, i) => (
      <div key={i} className="tk-step">
        <span className="tk-step-label">{i + 1}. Schritt: {st.label}</span>
        <div className="tk-line">{st.row}</div>
      </div>
    ))}
    <div className="tk-step tk-step-result">
      <span className="tk-step-label">Ergebnis:</span>
      <div className="tk-line"><b>{result}</b></div>
    </div>
  </div>
);
const ABSCHREIBEN = 'Ergebnis von oben abschreiben, dann';

export const schrittPlus = (): Task => {
  const [a, b] = schrittPaar(false);
  const [h, z, e] = hzE(b);
  const s1 = a + h, s2 = s1 + z, s3 = s2 + e;
  return {
    id: `sp${a}+${b}`, topic: 'schritt-plus', prompt: `Rechne in Schritten: ${a} + ${b}`,
    view: slot => <Steps
      split={<>Zerlege {b} = {h} + {z} + {e}</>}
      steps={[
        { label: `die ${h} dazu`, row: <>{a} + {h} = {slot(0)}</> },
        { label: `${ABSCHREIBEN} die ${z} dazu`, row: <>{slot(1)} + {z} = {slot(2)}</> },
        { label: `${ABSCHREIBEN} die ${e} dazu`, row: <>{slot(3)} + {e} = {slot(4)}</> },
      ]}
      result={<>{a} + {b} = {slot(5)}</>} />,
    answers: [s1, s1, s2, s2, s3, s3].map(String),
    hint: `Erst die Hunderter dazu, dann die Zehner, dann die Einer. Das Ergebnis einer Zeile ist der Anfang der nächsten. Achtung beim Zehnerübergang: ${Math.floor(s1 / 10) % 10} Zehner + ${z / 10} Zehner = ${Math.floor(s1 / 10) % 10 + z / 10} Zehner.`,
    solution: `${a} + ${h} = ${s1}, ${s1} + ${z} = ${s2}, ${s2} + ${e} = ${s3}`,
  };
};

export const schrittMinus = (): Task => {
  const [a, b] = schrittPaar(true);
  const [h, z, e] = hzE(b);
  const s1 = a - h, s2 = s1 - z, s3 = s2 - e;
  return {
    id: `sm${a}-${b}`, topic: 'schritt-minus', prompt: `Rechne in Schritten: ${a} − ${b}`,
    view: slot => <Steps
      split={<>Zerlege {b} = {h} + {z} + {e}</>}
      steps={[
        { label: `die ${h} weg`, row: <>{a} − {h} = {slot(0)}</> },
        { label: `${ABSCHREIBEN} die ${z} weg`, row: <>{slot(1)} − {z} = {slot(2)}</> },
        { label: `${ABSCHREIBEN} die ${e} weg`, row: <>{slot(3)} − {e} = {slot(4)}</> },
      ]}
      result={<>{a} − {b} = {slot(5)}</>} />,
    answers: [s1, s1, s2, s2, s3, s3].map(String),
    hint: 'Erst die Hunderter weg, dann die Zehner, dann die Einer. Das Ergebnis einer Zeile ist der Anfang der nächsten. Reichen die Einer nicht, rechne über den Zehner: erst bis zur glatten Zehnerzahl, dann den Rest.',
    solution: `${a} − ${h} = ${s1}, ${s1} − ${z} = ${s2}, ${s2} − ${e} = ${s3}`,
  };
};

// Der Weg aus dem Heft: von der ersten Zahl die Einer abtrennen, die zweite
// Zahl ganz dazu, dann die Einer nachholen (273 + 348: 270 + 348, dann + 3).
export const wegHeftPlus = (): Task => {
  const [a, b] = schrittPaar(false);
  const e = a % 10 || 3;
  const a0 = a - (a % 10);
  const a1 = a0 + e;
  if (a1 + b > 999) return wegHeftPlus();
  const s1 = a0 + b, s2 = s1 + e;
  return {
    id: `wh${a1}+${b}`, topic: 'schritt-plus', prompt: `Rechne in zwei Schritten: ${a1} + ${b}`,
    view: slot => <Steps
      split={<>Zerlege {a1} = {a0} + {e}</>}
      steps={[
        { label: `erst ${a0} + ${b}`, row: <>{a0} + {b} = {slot(0)}</> },
        { label: `${ABSCHREIBEN} die ${e} Einer dazu`, row: <>{slot(1)} + {e} = {slot(2)}</> },
      ]}
      result={<>{a1} + {b} = {slot(3)}</>} />,
    answers: [s1, s1, s2, s2].map(String),
    hint: `${a1} ist ${a0} und ${e}. Rechne erst ${a0} + ${b}: ${a0} + ${Math.floor(b / 100) * 100} = ${a0 + Math.floor(b / 100) * 100}, dann + ${b % 100}. Pass auf den Zehnerübergang auf! Zum Schluss kommen die ${e} Einer dazu.`,
    solution: `${a0} + ${b} = ${s1}, ${s1} + ${e} = ${s2}`,
  };
};

export const wegHeftMinus = (): Task => {
  const [a, b] = schrittPaar(true);
  const big = b - (b % 10), e = b % 10;
  const s1 = a - big, s2 = s1 - e;
  return {
    id: `wm${a}-${b}`, topic: 'schritt-minus', prompt: `Rechne in zwei Schritten: ${a} − ${b}`,
    view: slot => <Steps
      split={<>Zerlege {b} = {big} + {e}</>}
      steps={[
        { label: `erst die ${big} weg`, row: <>{a} − {big} = {slot(0)}</> },
        { label: `${ABSCHREIBEN} die ${e} Einer weg`, row: <>{slot(1)} − {e} = {slot(2)}</> },
      ]}
      result={<>{a} − {b} = {slot(3)}</>} />,
    answers: [s1, s1, s2, s2].map(String),
    hint: `Erst die glatte Zahl ${big} wegnehmen (Hunderter, dann Zehner), dann die ${e} Einer.`,
    solution: `${a} − ${big} = ${s1}, ${s1} − ${e} = ${s2}`,
  };
};

// ── Zahlenraetsel ──
export const denkZahl = (): Task => {
  const plus = Math.random() < 0.5;
  const x = randInt(110, 690);
  const d = pick([randInt(1, 3) * 100, randInt(2, 9) * 10, randInt(1, 2) * 100 + randInt(1, 9) * 10, randInt(101, 299)]);
  const y = plus ? x + d : x - d;
  if (y < 1 || y > 999) return denkZahl();
  return {
    id: `dz${x}${plus ? '+' : '-'}${d}`, topic: 'zahlenraetsel', prompt: 'Zahlenrätsel',
    view: slot => (
      <div className="tk-story">
        <p>Ich denke mir eine Zahl. Wenn ich {d} {plus ? 'addiere' : 'subtrahiere'}, erhalte ich {y}.</p>
        <div className="tk-line">Meine Zahl ist {slot(0)}.</div>
      </div>
    ),
    answers: [String(x)],
    hint: plus ? `Rechne rückwärts: ${y} − ${d}.` : `Rechne rückwärts: ${y} + ${d}.`,
    solution: `${plus ? `${y} − ${d}` : `${y} + ${d}`} = ${x}`,
  };
};

export const platzhalter = (): Task => {
  const a = randInt(110, 600), b = pick([randInt(1, 3) * 100, randInt(1, 3) * 100 + randInt(1, 9) * 10, randInt(101, 380)]);
  const c = a + b;
  const kind = randInt(0, 3);
  const [line, ans, hint] = [
    [<>{a} + ▢ = {c}</>, b, `Wie viel fehlt von ${a} bis ${c}? Rechne ${c} − ${a}.`],
    [<>▢ + {b} = {c}</>, a, `Rechne rückwärts: ${c} − ${b}.`],
    [<>{c} − ▢ = {a}</>, b, `Wie viel muss man von ${c} wegnehmen, um auf ${a} zu kommen? Rechne ${c} − ${a}.`],
    [<>▢ − {b} = {a}</>, c, `Rechne rückwärts: ${a} + ${b}.`],
  ][kind] as [ReactNode, number, string];
  return {
    id: `ph${kind}-${a}-${b}`, topic: 'zahlenraetsel', prompt: 'Welche Zahl gehört in das Kästchen?',
    view: slot => <><div className="tk-line tk-big">{line}</div><div className="tk-line">▢ = {slot(0)}</div></>,
    answers: [String(ans)], hint, solution: `▢ = ${ans}`,
  };
};

export const ziffernRaetsel = (): Task => {
  const h = randInt(1, 4), z = randInt(0, 9), e = 2 * h;
  const n = h * 100 + z * 10 + e;
  const v = randInt(0, 1);
  const text = v === 0
    ? [`Meine Zahl liegt zwischen ${h * 100} und ${h * 100 + 100}.`, `Die Zehnerziffer ist ${z}.`, 'Die Einerziffer ist doppelt so groß wie die Hunderterziffer.']
    : [`Meine Zahl hat ${h} Hunderter.`, `Die Einerziffer ist doppelt so groß wie die Hunderterziffer.`, `Die Zehnerziffer ist ${z === 0 ? 'null' : z}.`];
  return {
    id: `zr${n}`, topic: 'zahlenraetsel', prompt: 'Zahlenrätsel: Welche Zahl ist gemeint?',
    view: slot => <div className="tk-story">{text.map(t => <p key={t}>{t}</p>)}<div className="tk-line">Die Zahl heißt {slot(0)}.</div></div>,
    answers: [String(n)],
    hint: 'Schreibe dir H, Z und E auf und trage jede Ziffer ein, die du schon weißt.',
    solution: `${h} H, ${z} Z, ${e} E → ${n}`,
  };
};

// Eddas Päckchen: eine Zahl bleibt, die andere waechst immer um gleich viel.
export const paeckchen = (): Task => {
  const step = pick([10, 10, 100, 1, 20]);
  const a = randInt(110, 500), b = randInt(11, 150);
  const minus = Math.random() < 0.35;
  const rows = [0, 1, 2, 3].map(i => b + i * step);
  const res = rows.map(r => (minus ? a + 400 - r : a + r));
  const A = minus ? a + 400 : a;
  if (res.some(r => r > 999 || r < 0)) return paeckchen();
  const op = minus ? '−' : '+';
  return {
    id: `pk${A}${op}${b}s${step}`, topic: 'zahlenraetsel', prompt: 'Setze das Päckchen fort.',
    view: slot => (
      <div className="tk-steps">
        <div className="tk-line">{A} {op} {rows[0]} = {res[0]}</div>
        <div className="tk-line">{A} {op} {rows[1]} = {res[1]}</div>
        <div className="tk-line">{A} {op} {rows[2]} = {slot(0)}</div>
        <div className="tk-line">{A} {op} {slot(1)} = {slot(2)}</div>
      </div>
    ),
    answers: [res[2], rows[3], res[3]].map(String),
    hint: `Die erste Zahl bleibt gleich. Die zweite Zahl wird immer um ${step} größer. Deshalb wird das Ergebnis immer um ${step} ${minus ? 'kleiner' : 'größer'}.`,
    solution: `${A} ${op} ${rows[2]} = ${res[2]}, ${A} ${op} ${rows[3]} = ${res[3]}`,
  };
};

// ── Ueberschlagen ──
// Zahlen, deren Zehnerziffer nicht 5 ist — sonst streitet man, wie gerundet wird.
const rundbar = () => { for (;;) { const n = randInt(110, 880); const z = Math.floor(n / 10) % 10; if (z !== 5 && n % 100 !== 0) return n; } };
const r100 = (n: number) => Math.round(n / 100) * 100;

export const ueberschlagRechnen = (): Task => {
  const minus = Math.random() < 0.45;
  let a = rundbar(), b = rundbar();
  if (minus && a < b) [a, b] = [b, a];
  if (!minus && a + b > 999) return ueberschlagRechnen();
  if (minus && r100(a) - r100(b) <= 0) return ueberschlagRechnen();
  const ra = r100(a), rb = r100(b), rr = minus ? ra - rb : ra + rb;
  const op = minus ? '−' : '+';
  return {
    id: `ue${a}${op}${b}`, topic: 'ueberschlag', prompt: 'Mache einen Überschlag. Runde dazu beide Zahlen auf Hunderter.',
    view: slot => (
      <div className="tk-steps">
        <div className="tk-line tk-big">{a} {op} {b}</div>
        <div className="tk-line">Ü: {slot(0)} {op} {slot(1)} = {slot(2)}</div>
      </div>
    ),
    answers: [ra, rb, rr].map(String),
    hint: 'Runde jede Zahl auf den nächsten Hunderter: Schau auf die Zehnerziffer. 0 bis 4: abrunden, 5 bis 9: aufrunden. Dann rechne mit den glatten Hundertern.',
    solution: `${a} ≈ ${ra}, ${b} ≈ ${rb}, Ü: ${ra} ${op} ${rb} = ${rr}`,
  };
};

export const ueberschlagWaehlen = (): Task => {
  const minus = Math.random() < 0.4;
  let a = rundbar(), b = rundbar();
  if (minus && a < b) [a, b] = [b, a];
  if (!minus && a + b > 899) return ueberschlagWaehlen();
  if (minus && a - b < 150) return ueberschlagWaehlen();
  const exact = minus ? a - b : a + b;
  const op = minus ? '−' : '+';
  const opts = shuffle([exact, exact + 100, exact - 100]).map(String);
  return {
    id: `uw${a}${op}${b}`, topic: 'ueberschlag', prompt: `Welches Ergebnis kann stimmen? Überschlage: ${a} ${op} ${b}`,
    choice: { options: opts, correct: opts.indexOf(String(exact)) },
    hint: `Runde auf Hunderter: ${r100(a)} ${op} ${r100(b)} = ${minus ? r100(a) - r100(b) : r100(a) + r100(b)}. Welches Ergebnis liegt am nächsten daran? Schau auch auf die Einer!`,
    solution: `${a} ${op} ${b} = ${exact}`,
  };
};

// ── Sachaufgaben bis 1000 ──
const NAMES = ['Julia', 'Lena', 'Mia', 'Ben', 'Emma', 'Paul', 'Nele', 'Max', 'Anna', 'Lukas'];
type Story = { text: string[]; q: string; unit: string; ans: number; rech: string };
const STORIES: (() => Story)[] = [
  () => { const a = randInt(4, 9) * 100 + randInt(10, 90), b = randInt(120, 380); return { text: [`In der Bücherei stehen ${a} Bücher.`, `${b} Bücher sind ausgeliehen.`], q: 'Wie viele Bücher stehen noch im Regal?', unit: 'Bücher', ans: a - b, rech: `${a} − ${b} = ${a - b}` }; },
  () => { const a = randInt(150, 450), b = randInt(120, 380); return { text: [`Im Zug sitzen ${a} Fahrgäste.`, `Am Bahnhof steigen ${b} Fahrgäste ein.`], q: 'Wie viele Fahrgäste sind jetzt im Zug?', unit: 'Fahrgäste', ans: a + b, rech: `${a} + ${b} = ${a + b}` }; },
  () => { const a = randInt(160, 260), b = randInt(150, 260); return { text: [`An der Schule gehen ${a} Mädchen und ${b} Jungen.`], q: 'Wie viele Kinder sind es zusammen?', unit: 'Kinder', ans: a + b, rech: `${a} + ${b} = ${a + b}` }; },
  () => { const n = pick(NAMES), a = randInt(2, 4) * 100 + randInt(10, 90), b = randInt(120, a - 40); return { text: [`Das Buch von ${n} hat ${a} Seiten.`, `${n} hat schon ${b} Seiten gelesen.`], q: 'Wie viele Seiten muss sie noch lesen?'.replace('sie', ['Ben', 'Paul', 'Max', 'Lukas'].includes(n) ? 'er' : 'sie'), unit: 'Seiten', ans: a - b, rech: `${a} − ${b} = ${a - b}` }; },
  () => { const a = randInt(6, 9) * 100, b = randInt(150, 300), c = randInt(120, 280); return { text: [`Im Stadion sind ${a} Plätze.`, `${b} Erwachsene und ${c} Kinder sitzen schon.`], q: 'Wie viele Plätze sind noch frei?', unit: 'Plätze', ans: a - b - c, rech: `${b} + ${c} = ${b + c}, ${a} − ${b + c} = ${a - b - c}` }; },
  () => { const n = pick(NAMES), a = randInt(300, 600), b = randInt(110, 290); return { text: [`${n} hat ${a} Sticker.`, `Tim hat ${b} Sticker weniger.`], q: 'Wie viele Sticker hat Tim?', unit: 'Sticker', ans: a - b, rech: `${a} − ${b} = ${a - b}` }; },
  () => { const a = randInt(230, 480), b = randInt(150, 400); return { text: ['Familie Berg fährt in den Urlaub.', `Am ersten Tag fahren sie ${a} km, am zweiten Tag ${b} km.`], q: 'Wie viele Kilometer sind sie insgesamt gefahren?', unit: 'km', ans: a + b, rech: `${a} + ${b} = ${a + b}` }; },
  () => { const a = randInt(7, 9) * 100 + randInt(1, 9) * 10, b = randInt(250, 500); return { text: [`Der Weg nach Italien ist ${a} km lang.`, `Familie Berg ist schon ${b} km gefahren.`], q: 'Wie viele Kilometer sind es noch?', unit: 'km', ans: a - b, rech: `${a} − ${b} = ${a - b}` }; },
  () => { const n = pick(NAMES), a = randInt(3, 8) * 100 + randInt(1, 9) * 10, b = randInt(110, a - 60); return { text: [`${n} hat ${a} € gespart.`, `Das Fahrrad kostet ${b} €.`], q: 'Wie viel Geld bleibt übrig?', unit: '€', ans: a - b, rech: `${a} − ${b} = ${a - b}` }; },
  () => { const a = randInt(120, 300), b = randInt(100, 250), c = randInt(90, 200); return { text: ['Beim Schulfest werden Lose verkauft.', `Am Vormittag ${a} Lose, am Mittag ${b} Lose und am Nachmittag ${c} Lose.`], q: 'Wie viele Lose wurden verkauft?', unit: 'Lose', ans: a + b + c, rech: `${a} + ${b} + ${c} = ${a + b + c}` }; },
];

export const sach1000 = (): Task => {
  const s = pick(STORIES)();
  if (s.ans < 1 || s.ans > 1000) return sach1000();
  return {
    id: `sa${s.text.join('')}`, topic: 'sach', prompt: 'Sachaufgabe',
    view: slot => (
      <div className="tk-story">
        {s.text.map(t => <p key={t}>{t}</p>)}
        <p><b>{s.q}</b></p>
        <div className="tk-line">Antwort: {slot(0)} {s.unit}</div>
      </div>
    ),
    answers: [String(s.ans)],
    hint: 'Lies genau: Kommt etwas dazu (plus) oder geht etwas weg (minus)? Schreib dir die Rechnung auf und mache einen Überschlag.',
    solution: `${s.rech} — Antwort: ${s.ans} ${s.unit}`,
  };
};

// ── Geometrie ──

const twoColors = (pts: [number, number][]) => {
  // Farbe in Bändern wie im Heft (oben rot, unten blau o. ae.)
  const { y0, y1 } = bbox(pts);
  const cut = randInt(y0, y1);
  const flip = Math.random() < 0.5;
  return (_x: number, y: number) => ((y <= cut) !== flip ? 0 : 1);
};

const gridTask = (t: Omit<Task, 'grid'> & { grid: GridSpec }): Task => t;

export const symErgaenzen = (): Task => {
  // Erst mit senkrechter Achse bauen, bei Bedarf um 90° drehen.
  const W = 10, H = 8;
  let pts = blob(4, 6, randInt(7, 10));
  const b = bbox(pts);
  pts = shift(pts, 4 - b.x1, 1);   // an die Achse schieben
  const given = toCells(pts, twoColors(pts));
  const target = mapCells(given, (x, y) => [W - 1 - x, y]);
  const horiz = Math.random() < 0.4;
  const rot = (c: Cells) => mapCells(c, (x, y) => [y, x]);
  const spec: GridSpec = horiz
    ? { w: H, h: W, colors: [RED, BLUE], given: rot(given), target: rot(target), area: { x0: 0, y0: 5, x1: H - 1, y1: W - 1 }, axes: { h: [5] } }
    : { w: W, h: H, colors: [RED, BLUE], given, target, area: { x0: 5, y0: 0, x1: W - 1, y1: H - 1 }, axes: { v: [5] } };
  return gridTask({
    id: `se${JSON.stringify(given)}${horiz}`, topic: 'symmetrie', prompt: 'Ergänze symmetrisch. Male auf der anderen Seite der roten Achse.',
    grid: spec,
    hint: 'Jedes Kästchen hat auf der anderen Seite einen Zwilling: genauso weit von der Achse weg, in derselben Farbe. Zähle die Kästchen von der Achse aus.',
    solution: 'Das Spiegelbild steht jetzt im Gitter.',
  });
};

export const zweiAchsen = (): Task => {
  const N = 10;
  let pts = blob(4, 4, randInt(5, 7));
  const b = bbox(pts);
  pts = shift(pts, 4 - b.x1, 4 - b.y1);
  const given = toCells(pts, twoColors(pts));
  const mx = mapCells(given, (x, y) => [N - 1 - x, y]);
  const my = mapCells(given, (x, y) => [x, N - 1 - y]);
  const mxy = mapCells(given, (x, y) => [N - 1 - x, N - 1 - y]);
  return gridTask({
    id: `za${JSON.stringify(given)}`, topic: 'symmetrie', prompt: 'Spiegele nacheinander an beiden Symmetrieachsen.',
    grid: { w: N, h: N, colors: [RED, BLUE], given, target: { ...mx, ...my, ...mxy }, axes: { v: [5], h: [5] } },
    hint: 'Spiegele zuerst nach rechts an der senkrechten Achse. Dann spiegelst du beide Teile nach unten an der waagerechten Achse.',
    solution: 'Alle vier Teile stehen jetzt im Gitter.',
  });
};

export const vergroessern = (): Task => {
  let pts = blob(3, 3, randInt(3, 6));
  const b = bbox(pts);
  pts = shift(pts, 1 - b.x0, 2 - b.y0);
  const big = pts.flatMap(([x, y]) => [[2 * x, 2 * y], [2 * x + 1, 2 * y], [2 * x, 2 * y + 1], [2 * x + 1, 2 * y + 1]] as [number, number][]);
  const bb = bbox(big);
  const target = toCells(shift(big, 7 - bb.x0, 1 - bb.y0));
  return gridTask({
    id: `vg${JSON.stringify(pts)}`, topic: 'vergroessern', prompt: 'Vergrößere die Figur. Jede Linie wird doppelt so lang. Male rechts.',
    grid: { w: 15, h: 8, colors: [BLUE], given: toCells(pts), target, area: { x0: 6, y0: 0, x1: 14, y1: 7 }, divider: 5, free: true },
    hint: 'Aus jedem Kästchen werden 4 Kästchen: 2 nach rechts und 2 nach unten. Die Figur wird doppelt so breit und doppelt so hoch.',
    solution: 'Die doppelt so große Figur steht jetzt rechts.',
  });
};

export const verkleinern = (): Task => {
  let pts = blob(3, 3, randInt(3, 6));
  const b = bbox(pts);
  pts = shift(pts, -b.x0, -b.y0);
  const big = pts.flatMap(([x, y]) => [[2 * x, 2 * y], [2 * x + 1, 2 * y], [2 * x, 2 * y + 1], [2 * x + 1, 2 * y + 1]] as [number, number][]);
  return gridTask({
    id: `vk${JSON.stringify(pts)}`, topic: 'vergroessern', prompt: 'Verkleinere die Figur. Jede Linie wird halb so lang. Male rechts.',
    grid: { w: 15, h: 8, colors: [GREEN], given: toCells(shift(big, 1, 1)), target: toCells(shift(pts, 10, 2)), area: { x0: 9, y0: 0, x1: 14, y1: 7 }, divider: 8, free: true },
    hint: 'Aus 4 Kästchen (2 breit, 2 hoch) wird 1 Kästchen. Die Figur wird halb so breit und halb so hoch.',
    solution: 'Die halb so große Figur steht jetzt rechts.',
  });
};

// Wachsende Muster: Quadrate, Rechtecke, Treppen.
const MUSTER = [
  { name: 'Quadrat', fig: (k: number) => Array.from({ length: k * k }, (_, i) => [i % k, Math.floor(i / k)] as [number, number]), count: (k: number) => k * k },
  { name: 'Rechteck', fig: (k: number) => Array.from({ length: k * (k + 1) }, (_, i) => [i % k, Math.floor(i / k)] as [number, number]), count: (k: number) => k * (k + 1) },
  { name: 'Treppe', fig: (k: number) => { const o: [number, number][] = []; for (let y = 0; y < k; y++) for (let x = 0; x <= y; x++) o.push([x, y]); return o; }, count: (k: number) => (k * (k + 1)) / 2 },
];
const musterGiven = (m: typeof MUSTER[number], H: number) => {
  let x = 0; const out: [number, number][] = [];
  for (let k = 1; k <= 3; k++) {
    const f = m.fig(k); const b = bbox(f);
    out.push(...shift(f, x, H - 1 - b.y1));
    x += b.x1 + 2;
  }
  return out;
};

export const musterBauen = (): Task => {
  const m = pick(MUSTER), H = 6;
  const f4 = m.fig(4); const b4 = bbox(f4);
  return gridTask({
    id: `mb${m.name}`, topic: 'muster', prompt: 'Setze das Muster fort. Male rechts die 4. Figur.',
    grid: { w: 16, h: H, colors: [YELLOW], given: toCells(musterGiven(m, H)), target: toCells(shift(f4, 11, H - 1 - b4.y1)), area: { x0: 10, y0: 0, x1: 15, y1: H - 1 }, divider: 9, free: true },
    hint: 'Vergleiche die 1., 2. und 3. Figur: Um wie viel wird sie jedes Mal breiter und höher?',
    solution: `Die 4. Figur hat ${m.count(4)} Kästchen.`,
  });
};

export const musterZaehlen = (): Task => {
  const m = pick(MUSTER), H = 6, k = pick([4, 5]);
  const spec: GridSpec = { w: 9, h: H, colors: [YELLOW], given: toCells(musterGiven(m, H)), target: {} };
  return {
    id: `mz${m.name}${k}`, topic: 'muster', prompt: `Wie viele Kästchen hat die ${k}. Figur?`,
    view: slot => <><GridField spec={spec} /><div className="tk-line">Die {k}. Figur hat {slot(0)} Kästchen.</div></>,
    answers: [String(m.count(k))],
    hint: `Zähle: Die 1. Figur hat ${m.count(1)}, die 2. hat ${m.count(2)}, die 3. hat ${m.count(3)} Kästchen. Male dir die nächste Figur im Kopf oder auf einem Zettel.`,
    solution: `Die ${k}. Figur hat ${m.count(k)} Kästchen.`,
  };
};

export const bandornament = (): Task => {
  const U = 3, H = 4;
  let cells: Cells;
  do {
    cells = {};
    for (let x = 0; x < U; x++) for (let y = 0; y < H; y++) if (Math.random() < 0.5) cells[key(x, y)] = randInt(0, 1);
  } while (Object.keys(cells).length < 4);
  const unit = (i: number) => mapCells(cells, (x, y) => [x + i * U, y]);
  const gap = Math.random() < 0.5 ? 3 : 2;
  const given: Cells = {};
  for (let i = 0; i < 4; i++) if (i !== gap) Object.assign(given, unit(i));
  return gridTask({
    id: `bo${JSON.stringify(cells)}${gap}`, topic: 'muster', prompt: gap === 3 ? 'Erkenne das Grundmuster. Setze das Bandornament fort.' : 'Ergänze die Lücke im Bandornament.',
    grid: { w: 4 * U, h: H, colors: [RED, BLUE], given, target: unit(gap), area: { x0: gap * U, y0: 0, x1: gap * U + U - 1, y1: H - 1 } },
    hint: `Das Grundmuster ist ${U} Kästchen breit und wiederholt sich immer wieder genau gleich. Schau dir einen Teil an und male ihn Kästchen für Kästchen ab.`,
    solution: 'Das Grundmuster steht jetzt im gelben Bereich.',
  });
};

// ── Symmetrieachsen: Formen, Zeichen, Buchstaben ──
type Pt = [number, number];
const poly = (pts: Pt[], fill = '#90caf9') => <polygon points={pts.map(p => p.join(',')).join(' ')} fill={fill} stroke="#37474f" strokeWidth={3} strokeLinejoin="round" />;
const strokes = (segs: [Pt, Pt][]) => <g stroke="#37474f" strokeWidth={12} strokeLinecap="round">{segs.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)}</g>;
const octagon = (): Pt[] => Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + (i * Math.PI) / 4; return [60 + 48 * Math.cos(a), 60 + 48 * Math.sin(a)]; });
const heart = <path d="M60 104 C 20 74, 8 48, 26 28 C 40 14, 56 22, 60 36 C 64 22, 80 14, 94 28 C 112 48, 100 74, 60 104 Z" fill="#ef9a9a" stroke="#37474f" strokeWidth={3} />;

interface Shape { name: string; pic: ReactNode; count: number; axes?: [Pt, Pt][]; fakes?: [Pt, Pt][] }
const SHAPES: Shape[] = [
  { name: 'Quadrat', pic: poly([[20, 20], [100, 20], [100, 100], [20, 100]]), count: 4, axes: [[[60, 5], [60, 115]], [[10, 10], [110, 110]]], fakes: [[[40, 5], [80, 115]]] },
  { name: 'Rechteck', pic: poly([[8, 32], [112, 32], [112, 88], [8, 88]]), count: 2, axes: [[[60, 18], [60, 102]], [[2, 60], [118, 60]]], fakes: [[[8, 32], [112, 88]]] },
  { name: 'Raute', pic: poly([[60, 8], [100, 60], [60, 112], [20, 60]]), count: 2, axes: [[[60, 2], [60, 118]], [[10, 60], [110, 60]]], fakes: [[[34, 28], [86, 92]]] },
  { name: 'gleichseitiges Dreieck', pic: poly([[60, 14], [106, 94], [14, 94]], '#ffe082'), count: 3, axes: [[[60, 4], [60, 104]]], fakes: [[[4, 60], [116, 60]]] },
  { name: 'Dreieck', pic: poly([[60, 8], [94, 108], [26, 108]], '#ffe082'), count: 1, axes: [[[60, 2], [60, 116]]], fakes: [[[10, 70], [110, 70]]] },
  { name: 'Parallelogramm', pic: poly([[38, 30], [112, 30], [82, 90], [8, 90]], '#a5d6a7'), count: 0, fakes: [[[60, 18], [60, 102]], [[2, 60], [118, 60]]] },
  { name: 'Achteck', pic: poly(octagon(), '#ce93d8'), count: 8 },
  { name: 'Herz', pic: heart, count: 1, axes: [[[60, 6], [60, 114]]], fakes: [[[4, 60], [116, 60]]] },
  { name: 'Drachen', pic: poly([[60, 8], [96, 44], [60, 112], [24, 44]], '#80cbc4'), count: 1, axes: [[[60, 2], [60, 118]]], fakes: [[[14, 44], [106, 44]]] },
  { name: 'Pfeil', pic: poly([[10, 45], [70, 45], [70, 25], [110, 60], [70, 95], [70, 75], [10, 75]], '#ffcc80'), count: 1, axes: [[[2, 60], [118, 60]]], fakes: [[[60, 10], [60, 110]]] },
  { name: 'schiefes Dreieck', pic: poly([[20, 20], [20, 100], [110, 100]], '#ffe082'), count: 0, fakes: [[[20, 100], [70, 50]]] },
  { name: 'halbes Quadrat', pic: poly([[20, 20], [20, 100], [100, 100]], '#ffe082'), count: 1, axes: [[[8, 112], [80, 40]]], fakes: [[[60, 8], [60, 112]]] },
  // Verkehrszeichen wie im Heft
  { name: 'Halteverbot', pic: <g><circle cx={60} cy={60} r={50} fill="#d32f2f" /><circle cx={60} cy={60} r={38} fill="#1e88e5" /><line x1={33} y1={33} x2={87} y2={87} stroke="#d32f2f" strokeWidth={10} /><line x1={87} y1={33} x2={33} y2={87} stroke="#d32f2f" strokeWidth={10} /></g>, count: 4 },
  { name: 'Achtung', pic: <g>{poly([[60, 10], [112, 102], [8, 102]], '#fff')}<polygon points="60,10 112,102 8,102" fill="none" stroke="#d32f2f" strokeWidth={10} strokeLinejoin="round" /><line x1={60} y1={44} x2={60} y2={74} stroke="#222" strokeWidth={9} strokeLinecap="round" /><circle cx={60} cy={88} r={5} fill="#222" /></g>, count: 1 },
  { name: 'Vorfahrtstraße', pic: <g>{poly([[60, 6], [114, 60], [60, 114], [6, 60]], '#fff')}{poly([[60, 26], [94, 60], [60, 94], [26, 60]], '#fbc02d')}</g>, count: 4 },
  { name: 'Einfahrt verboten', pic: <g><circle cx={60} cy={60} r={50} fill="#d32f2f" /><rect x={24} y={51} width={72} height={18} fill="#fff" /></g>, count: 2 },
  { name: 'Vorfahrt gewähren', pic: <g><polygon points="8,16 112,16 60,106" fill="#fff" stroke="#d32f2f" strokeWidth={10} strokeLinejoin="round" /></g>, count: 3 },
  // Buchstaben aus Strichen — die Achsen haengen so nicht von der Schrift ab
  { name: 'H', pic: strokes([[[30, 15], [30, 105]], [[90, 15], [90, 105]], [[30, 60], [90, 60]]]), count: 2 },
  { name: 'A', pic: strokes([[[60, 12], [25, 105]], [[60, 12], [95, 105]], [[40, 70], [80, 70]]]), count: 1 },
  { name: 'T', pic: strokes([[[20, 15], [100, 15]], [[60, 15], [60, 105]]]), count: 1 },
  { name: 'E', pic: strokes([[[35, 15], [35, 105]], [[35, 15], [90, 15]], [[35, 60], [80, 60]], [[35, 105], [90, 105]]]), count: 1 },
  { name: 'F', pic: strokes([[[35, 15], [35, 105]], [[35, 15], [90, 15]], [[35, 60], [80, 60]]]), count: 0 },
  { name: 'N', pic: strokes([[[30, 105], [30, 15]], [[30, 15], [90, 105]], [[90, 105], [90, 15]]]), count: 0 },
  { name: 'M', pic: strokes([[[25, 105], [25, 15]], [[25, 15], [60, 65]], [[60, 65], [95, 15]], [[95, 15], [95, 105]]]), count: 1 },
  { name: 'L', pic: strokes([[[35, 15], [35, 105]], [[35, 105], [90, 105]]]), count: 0 },
  { name: 'X', pic: strokes([[[30, 15], [90, 105]], [[90, 15], [30, 105]]]), count: 2 },
];

const ShapePic = ({ s, line }: { s: Shape; line?: [Pt, Pt] }) => (
  <svg className="shape-pic" viewBox="0 0 120 120">
    {s.pic}
    {line && <line x1={line[0][0]} y1={line[0][1]} x2={line[1][0]} y2={line[1][1]} stroke="#d32f2f" strokeWidth={4} strokeDasharray="8 5" />}
  </svg>
);

export const achsenZaehlen = (): Task => {
  const s = pick(SHAPES);
  const others = shuffle([0, 1, 2, 3, 4, 8].filter(n => n !== s.count)).slice(0, 3);
  const opts = [s.count, ...others].sort((a, b) => a - b).map(String);
  return {
    id: `ac${s.name}`, topic: 'symmetrie', prompt: 'Wie viele Symmetrieachsen hat die Figur?',
    view: () => <ShapePic s={s} />,
    choice: { options: opts, correct: opts.indexOf(String(s.count)) },
    hint: 'Eine Symmetrieachse teilt die Figur in zwei gleiche Hälften. Wenn du die Figur an der Linie faltest, liegen beide Hälften genau aufeinander. Probiere senkrecht, waagerecht und schräg!',
    solution: `${s.name}: ${s.count === 0 ? 'keine Symmetrieachse' : s.count === 1 ? '1 Symmetrieachse' : `${s.count} Symmetrieachsen`}`,
  };
};

export const istAchse = (): Task => {
  const s = pick(SHAPES.filter(x => x.axes || x.fakes));
  const yes = !!s.axes && (!s.fakes || Math.random() < 0.5);
  const line = pick(yes ? s.axes! : s.fakes!);
  const opts = ['Ja', 'Nein'];
  return {
    id: `ia${s.name}${line.join()}`, topic: 'symmetrie', prompt: 'Ist die rote Linie eine Symmetrieachse?',
    view: () => <ShapePic s={s} line={line} />,
    choice: { options: opts, correct: yes ? 0 : 1 },
    hint: 'Stell dir vor, du faltest die Figur an der roten Linie. Liegen beide Hälften genau aufeinander? Vorsicht: Die Diagonale beim Rechteck ist keine Symmetrieachse!',
    solution: yes ? 'Ja, beim Falten liegen beide Hälften genau aufeinander.' : 'Nein, beim Falten liegen die Hälften nicht aufeinander.',
  };
};

// Faltschnitt: Was entsteht beim Aufklappen?
export const faltschnitt = (): Task => {
  for (let tries = 0; tries < 50; tries++) {
    let half = blob(3, 6, randInt(6, 9));
    const b = bbox(half);
    half = shift(half, 2 - b.x1, 0);   // die Figur haengt am Falz
    const S = toCells(half);
    const mirror = (c: Cells) => mapCells(c, (x, y) => [5 - x, y]);
    const right = { ...S, ...mirror(S) };
    const copy = { ...S, ...mapCells(S, (x, y) => [x + 3, y]) };
    // Falsch 2: am falschen Rand aufgeklappt
    const wrongSide = { ...mapCells(S, (x, y) => [x + 3, y]), ...mapCells(S, (x, y) => [2 - x, y]) };
    const all = [right, copy, wrongSide];
    if (sameCells(right, copy) || sameCells(right, wrongSide) || sameCells(copy, wrongSide)) continue;
    const order = shuffle([0, 1, 2]);
    const names = ['A', 'B', 'C'];
    const pics = order.map(i => <GridField spec={{ w: 6, h: 6, colors: [BLUE], given: all[i], target: {} }} small />);
    return {
      id: `fs${JSON.stringify(S)}`, topic: 'symmetrie', prompt: 'Das Blatt wurde an der roten Linie gefaltet und ausgeschnitten. Welche Figur entsteht beim Aufklappen?',
      view: () => <div className="fold-pic"><GridField spec={{ w: 3, h: 6, colors: [BLUE], given: S, target: {}, axes: { v: [3] } }} small /><span>✂️ Falz →</span></div>,
      choice: { options: names, correct: order.indexOf(0), pics },
      hint: 'Beim Aufklappen wird die Figur am Falz gespiegelt: Was am Falz hängt, bleibt in der Mitte zusammen. Die zweite Hälfte ist das Spiegelbild, nicht eine Kopie.',
      solution: `Figur ${names[order.indexOf(0)]} ist richtig — sie ist an der Mitte gespiegelt.`,
    };
  }
  return achsenZaehlen();
};

// ── Was in welchem Haus geuebt wird ──
export const ARBEIT3_TASKS = {
  'kopf-1000': [kopfPlus, kopfPlus, kopfMinus, kopfMinus],
  rechenwege: [schrittPlus, schrittPlus, wegHeftPlus, schrittMinus, schrittMinus, wegHeftMinus],
  ueberschlag: [ueberschlagRechnen, ueberschlagRechnen, ueberschlagWaehlen],
  'raetsel-1000': [denkZahl, denkZahl, platzhalter, platzhalter, ziffernRaetsel, paeckchen, paeckchen],
  'sach-1000': [sach1000],
  lupe: [vergroessern, vergroessern, verkleinern, verkleinern, musterBauen, musterZaehlen, bandornament, bandornament],
  spiegel: [symErgaenzen, symErgaenzen, zweiAchsen, achsenZaehlen, achsenZaehlen, istAchse, istAchse, faltschnitt, faltschnitt],
} as const;

// Probearbeit: in der Reihenfolge der Checkliste
export const ARBEIT3_PLAN: (() => Task)[][] = [
  [kopfPlus],
  [schrittPlus, wegHeftPlus],
  [kopfMinus],
  [schrittMinus, wegHeftMinus],
  [denkZahl, platzhalter, paeckchen],
  [ueberschlagRechnen, ueberschlagWaehlen],
  [sach1000],
  [vergroessern, verkleinern],
  [musterBauen, bandornament],
  [symErgaenzen, zweiAchsen],
  [achsenZaehlen, istAchse, faltschnitt],
];
