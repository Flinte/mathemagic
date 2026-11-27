import { pick, shuffle, randInt } from '../games/shared';
import type { DeutschId } from './games';
import { pickWord } from './lernwoerter';
import { past, present, IRREGULAR, PRONOUN, isHeftVerb, type Person } from './verben';
import { drawH, inSet, pickH } from './heft';
import {
  ANIMALS, ARTICLE, COMPARE, COMPOUND_ADJ, COMPOUND_NOUNS, COMPOUND_OPPOSITES, ENDING, EVENTS,
  IG_LICH, INDEF, NOUNS, OPPOSITES, PICTURE_OPPOSITES, PLURALS, VERB_ADJ, WRONG_COMPARE,
  HEFT_ANIMALS, HEFT_COMPOUNDS, HEFT_IG_LICH, HEFT_NOUNS, HEFT_SPELL, SAGE, SPELL_IG, SPELL_LICH,
  isHeftPair, isHeftRow,
} from './adjektive';

// Aufgaben fuer Deutsch. Wie in Rechenland beschreibt jede Aufgabe sich selbst
// (Text, Auswahl, Loesung, Tipp), damit Haeuser und Test sie mischen koennen.
// Geantwortet wird nur durch Antippen — keine Handy-Tastatur, die das Bild
// verschiebt, und keine Tippfehler, die als Rechtschreibfehler zaehlen.

export type DTopic =
  | 'zeitformen' | 'unregelmaessig' | 'haben-sein' | 'beschreiben' | 'gegenteil'
  | 'anpassen' | 'ig-lich' | 'vergleich' | 'zusammen' | 'rechtschreibung';

export const DTOPIC_LABEL: Record<DTopic, string> = {
  zeitformen: 'Gegenwart und Vergangenheit',
  unregelmaessig: 'Unregelmäßige Verben, Grundform',
  'haben-sein': 'haben und sein in der Vergangenheit',
  beschreiben: 'Mit Adjektiven beschreiben',
  gegenteil: 'Gegensatzpaare',
  anpassen: 'Adjektive anpassen',
  'ig-lich': 'Adjektive mit ig und lich',
  vergleich: 'Vergleichsstufen',
  zusammen: 'Zusammengesetzte Adjektive und Wörter',
  rechtschreibung: 'Lernwörter richtig schreiben',
};

// Eine Luecke in einem Text: base steht klein darunter (wie im Heft)
export interface Gap { base?: string; options: string[]; answer: string; }

export interface DTask {
  id: string;
  topic: DTopic;
  prompt: string;
  hint: string;
  solution: string;
  // Was ueber der Aufgabe steht: ein grosses Wort, ein Bild, ein paar Zeilen
  show?: { big?: string; emoji?: string; lines?: string[]; cards?: { name: string; value: string }[] };
  // Ein Satz mit Luecke — die Auswahl fuellt sie
  gap?: { before: string; after: string; base?: string; options: string[]; answer: string };
  // Nur Auswahl, ohne Satz
  choice?: { options: string[]; answer: string };
  // Ein Text mit mehreren Luecken, eine nach der anderen
  story?: { title: string; parts: (string | Gap)[] };
  // Paare finden: left[i] gehoert zu right[i]
  pairs?: { left: string[]; right: string[] };
  // In Spalten einordnen; `after` erscheint, wenn das Wort richtig liegt
  sort?: { columns: string[]; items: { word: string; col: number; after?: string }[] };
  // Aus Kaertchen ein Wort bauen
  build?: { tiles: string[]; answer: string[]; result: string };
  // Im Text die gesuchten Woerter antippen (target = gesucht)
  mark?: { title: string; tokens: { t: string; target?: boolean }[] };
  // Ein Lernwort schreiben (Diktat oder Blitzlesen) — eigene Karte, siehe SpellCard
  spell?: { word: string; art?: string; emoji?: string; group: string };
  // Kommt aus der Fehler-Kiste
  repeat?: boolean;
}

// Antwort plus Ablenker, gemischt und ohne Doppelte
const opts = (answer: string, ...wrong: string[]) =>
  shuffle([answer, ...[...new Set(wrong)].filter(w => w && w !== answer)]);

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const fill = (s: string, word: string) => s.replace('_', word);
const split = (s: string): [string, string] => { const i = s.indexOf('_'); return [s.slice(0, i), s.slice(i + 1)]; };

// Personen-Gegenstueck in der anderen Zahl — "sahen" statt "sah" ist der
// typische Fehler, wenn man nicht auf das Subjekt achtet.
const OTHER: Record<Person, Person> = { ich: 'wir', du: 'ihr', er: 'sie', wir: 'ich', ihr: 'du', sie: 'er' };

// ═══════════════════ VERBEN ═══════════════════

// Saetze "Heute … / Frueher …" (S. 26) — p ist die Person des Subjekts.
// heft: Saetze von S. 26 und S. 29/30 (Baustelle, Schule frueher)
const FH: { v: string; p: Person; heute: string; frueher: string; heft?: true }[] = [
  { v: 'hören', p: 'sie', heute: 'Heute _ viele Menschen Musik im Internet.', frueher: 'Früher _ viele Menschen Musik auf Schallplatten.', heft: true },
  { v: 'nutzen', p: 'sie', heute: 'Heute _ viele Menschen das Auto.', frueher: 'Früher _ die Menschen Kutsche und Pferd.', heft: true },
  { v: 'schicken', p: 'sie', heute: 'Heute _ viele Menschen Nachrichten als E-Mail.', frueher: 'Früher _ die Menschen Nachrichten als Brief.', heft: true },
  { v: 'suchen', p: 'sie', heute: 'Heute _ die Menschen Informationen im Internet.', frueher: 'Früher _ die Menschen Informationen im Lexikon.', heft: true },
  { v: 'schreiben', p: 'sie', heute: 'Heute _ die Kinder in Hefte.', frueher: 'Früher _ die Kinder auf Schiefertafeln.', heft: true },
  { v: 'tragen', p: 'sie', heute: 'Heute _ die Jungen lange Hosen.', frueher: 'Früher _ die Jungen kurze Hosen.', heft: true },
  { v: 'müssen', p: 'sie', heute: 'Heute _ nicht mehr alle beim Hausbau anpacken.', frueher: 'Früher _ alle beim Hausbau anpacken.', heft: true },
  { v: 'transportieren', p: 'er', heute: 'Heute _ ein Kran die Materialien.', frueher: 'Früher _ ein Pferdewagen die Materialien.', heft: true },
  { v: 'kochen', p: 'er', heute: 'Heute _ Oma auf dem Herd.', frueher: 'Früher _ Oma über dem Feuer.' },
  { v: 'fahren', p: 'sie', heute: 'Heute _ die Bauarbeiter den Sand mit dem Muldenkipper.', frueher: 'Früher _ die Bauarbeiter die Steine mit der Schubkarre.', heft: true },
  { v: 'ziehen', p: 'er', heute: 'Heute _ ein Kran die Balken auf das Dach.', frueher: 'Früher _ ein Pferd die Balken auf die Baustelle.' },
  { v: 'telefonieren', p: 'er', heute: 'Heute _ Mama mit dem Handy.', frueher: 'Früher _ Mama mit einem Telefon mit Kabel.' },
  { v: 'lesen', p: 'er', heute: 'Heute _ Opa die Zeitung auf dem Tablet.', frueher: 'Früher _ Opa die Zeitung auf Papier.' },
  { v: 'gehen', p: 'sie', heute: 'Heute _ Mädchen und Jungen in eine Klasse.', frueher: 'Früher _ Mädchen und Jungen oft in getrennte Klassen.', heft: true },
  { v: 'sitzen', p: 'sie', heute: 'Heute _ die Kinder an Tischen.', frueher: 'Früher _ die Kinder in langen Schulbänken.', heft: true },
  { v: 'waschen', p: 'er', heute: 'Heute _ die Waschmaschine die Wäsche.', frueher: 'Früher _ man die Wäsche mit der Hand.' },
  { v: 'spielen', p: 'sie', heute: 'Heute _ viele Kinder am Computer.', frueher: 'Früher _ die Kinder mit Murmeln.' },
  { v: 'bauen', p: 'sie', heute: 'Heute _ große Maschinen die Häuser.', frueher: 'Früher _ die Menschen alles mit der Hand.' },
  { v: 'sein', p: 'er', heute: 'Heute _ die Straße aus Asphalt.', frueher: 'Früher _ die Straße aus Pflastersteinen.' },
  { v: 'haben', p: 'er', heute: 'Heute _ fast jedes Kind ein Fahrrad.', frueher: 'Früher _ kaum ein Kind ein Fahrrad.' },
  { v: 'schlafen', p: 'ich', heute: 'Heute _ ich in einem Hochbett.', frueher: 'Als Baby _ ich in einer Wiege.' },
  { v: 'trinken', p: 'wir', heute: 'Heute _ wir Kakao.', frueher: 'Gestern _ wir Tee.' },
  { v: 'helfen', p: 'du', heute: 'Heute _ du beim Kochen.', frueher: 'Gestern _ du beim Backen.' },
  { v: 'kommen', p: 'ihr', heute: 'Heute _ ihr mit dem Bus.', frueher: 'Gestern _ ihr mit dem Fahrrad.' },
];

const isH = (x: { heft?: true }) => !!x.heft;

const toPast = (): DTask => {
  const s = pickH(FH, isH);
  const answer = past(s.v, s.p);
  const [before, after] = split(s.frueher);
  return {
    id: `fh-p-${s.v}`, topic: 'zeitformen',
    prompt: 'Setze das Verb in der Vergangenheit ein.',
    show: { lines: [fill(s.heute, present(s.v, s.p))] },
    gap: { before, after, base: s.v, answer, options: opts(answer, present(s.v, s.p), past(s.v, OTHER[s.p])) },
    hint: `Früher, gestern, als Baby — das ist vorbei. Dann steht das Verb in der Vergangenheit. Achte auch darauf, wer etwas tut: ${s.p === 'sie' ? 'viele (Mehrzahl)' : s.p === 'er' ? 'einer (Einzahl)' : s.p}.`,
    solution: fill(s.frueher, answer),
  };
};

const toPresent = (): DTask => {
  const s = pickH(FH, isH);
  const answer = present(s.v, s.p);
  const [before, after] = split(s.heute);
  return {
    id: `fh-g-${s.v}`, topic: 'zeitformen',
    prompt: 'Und heute? Setze das Verb in der Gegenwart ein.',
    show: { lines: [fill(s.frueher, past(s.v, s.p))] },
    gap: { before, after, base: s.v, answer, options: opts(answer, past(s.v, s.p), present(s.v, OTHER[s.p])) },
    hint: 'Heute, jetzt, gerade — das passiert jetzt. Dann steht das Verb in der Gegenwart.',
    solution: fill(s.heute, answer),
  };
};

const whichTense = (): DTask => {
  const s = pickH(FH, isH);
  const isPast = Math.random() < 0.5;
  const sentence = isPast ? fill(s.frueher, past(s.v, s.p)) : fill(s.heute, present(s.v, s.p));
  const answer = isPast ? 'Vergangenheit' : 'Gegenwart';
  return {
    id: `fh-w-${s.v}-${isPast}`, topic: 'zeitformen',
    prompt: 'In welcher Zeitform steht der Satz?',
    show: { lines: [sentence] },
    choice: { options: ['Gegenwart', 'Vergangenheit'], answer },
    hint: 'Gegenwart = heute, jetzt. Vergangenheit = früher, gestern, schon vorbei.',
    solution: `${answer}: ${sentence}`,
  };
};

const sortTenses = (): DTask => {
  const vs = drawH(FH.filter(s => s.v !== 'sein' && s.v !== 'haben'), isH, 6);
  const items = vs.map((s, i) => {
    const p = pick(['ich', 'du', 'er', 'wir', 'ihr', 'sie'] as Person[]);
    const isPast = i % 2 === 0;
    return { word: `${PRONOUN[p]} ${isPast ? past(s.v, p) : present(s.v, p)}`, col: isPast ? 1 : 0 };
  });
  return {
    id: `fh-s-${vs.map(v => v.v).join()}`, topic: 'zeitformen',
    prompt: 'Gegenwart oder Vergangenheit? Ordne die Verben ein.',
    sort: { columns: ['Gegenwart (heute)', 'Vergangenheit (früher)'], items: shuffle(items) },
    hint: 'Sag den Satz mit „heute“ und mit „gestern“: Heute spiele ich. Gestern spielte ich.',
    solution: items.map(i => `${i.word} → ${i.col ? 'Vergangenheit' : 'Gegenwart'}`).join(' · '),
  };
};

// ── Verben-Familie (S. 27): Grundform, Gegenwart, Vergangenheit ──
const anyPerson = () => pick(['ich', 'du', 'er', 'wir', 'ihr', 'sie'] as Person[]);

const findInfinitive = (): DTask => {
  const v = pickH(IRREGULAR, isHeftVerb);
  const p = anyPerson();
  const form = `${p === 'er' ? pick(['er', 'sie', 'es']) : PRONOUN[p]} ${past(v, p)}`;
  return {
    id: `vf-i-${v}`, topic: 'unregelmaessig',
    prompt: 'Wie heißt die Grundform?',
    show: { big: form },
    choice: { options: opts(v, past(v, 'wir'), present(v, 'er')), answer: v },
    hint: 'Die Grundform steht im Wörterbuch. Sie endet auf -en und passt zu „wir … jetzt“: wir helfen, wir sehen.',
    solution: `${form} → ${v}`,
  };
};

const makePast = (): DTask => {
  const v = pickH(IRREGULAR, isHeftVerb);
  const p = anyPerson();
  const answer = past(v, p);
  return {
    id: `vf-p-${v}-${p}`, topic: 'unregelmaessig',
    prompt: 'Setze in die Vergangenheit.',
    show: { lines: [`heute: ${PRONOUN[p]} ${present(v, p)}`] },
    gap: { before: `gestern: ${PRONOUN[p]} `, after: '', base: v, answer, options: opts(answer, past(v, OTHER[p]), present(v, p)) },
    hint: `Bei ${v} ändert sich in der Vergangenheit der Wortstamm: er ${present(v, 'er')} – er ${past(v, 'er')}.`,
    solution: `${PRONOUN[p]} ${answer}`,
  };
};

const sortFamily = (): DTask => {
  const vs = drawH(IRREGULAR, isHeftVerb, 2);
  const items = vs.flatMap(v => {
    const [p1, p2] = shuffle(['ich', 'du', 'er', 'wir', 'ihr', 'sie'] as Person[]);
    return [
      { word: v, col: 0 },
      { word: `${PRONOUN[p1]} ${present(v, p1)}`, col: 1 },
      { word: `${PRONOUN[p2]} ${past(v, p2)}`, col: 2 },
    ];
  });
  return {
    id: `vf-s-${vs.join()}`, topic: 'unregelmaessig',
    prompt: 'Immer drei Verbformen gehören zusammen. Ordne sie ein.',
    sort: { columns: ['Grundform', 'Gegenwart', 'Vergangenheit'], items: shuffle(items) },
    hint: 'Die Grundform hat kein Wort davor. Gegenwart: heute. Vergangenheit: gestern.',
    solution: vs.map(v => `${v} – er ${present(v, 'er')} – er ${past(v, 'er')}`).join(' · '),
  };
};

const pairFamily = (): DTask => {
  const vs = drawH(IRREGULAR, isHeftVerb, 4);
  const left = vs.map(v => { const p = anyPerson(); return `${PRONOUN[p]} ${past(v, p)}`; });
  return {
    id: `vf-pa-${vs.join()}`, topic: 'unregelmaessig',
    prompt: 'Welche Grundform gehört dazu? Finde die Paare.',
    pairs: { left, right: vs },
    hint: 'Sag laut: „gestern … – heute …“. Dann hörst du die Grundform: ich stand – stehen.',
    solution: vs.map((v, i) => `${left[i]} – ${v}`).join(' · '),
  };
};

// ── haben und sein (S. 28) ──
const HS: { v: 'sein' | 'haben'; p: Person; s: string }[] = [
  { v: 'sein', p: 'ich', s: 'Gestern _ ich im Zoo.' },
  { v: 'sein', p: 'du', s: 'Wo _ du in den Ferien?' },
  { v: 'sein', p: 'er', s: 'Opa _ früher Bäcker.' },
  { v: 'sein', p: 'sie', s: 'Die Kinder _ nach dem Ausflug sehr müde.' },
  { v: 'sein', p: 'wir', s: 'Letzte Woche _ wir am Meer.' },
  { v: 'sein', p: 'ihr', s: 'Wann _ ihr im Kino?' },
  { v: 'sein', p: 'er', s: 'Der Panda _ gestern ganz verschlafen.' },
  { v: 'haben', p: 'ich', s: 'Gestern _ ich Bauchweh.' },
  { v: 'haben', p: 'du', s: 'Du _ einen tollen Geburtstag.' },
  { v: 'haben', p: 'er', s: 'Paul _ früher einen Hamster.' },
  { v: 'haben', p: 'wir', s: 'Im Urlaub _ wir viel Spaß.' },
  { v: 'haben', p: 'ihr', s: 'Beim Sportfest _ ihr Glück.' },
  { v: 'haben', p: 'sie', s: 'Nach dem Turnen _ die Kinder großen Hunger.' },
  { v: 'haben', p: 'er', s: 'Die Klasse 3b _ gestern einen Ausflug.' },
];

const haveBeGap = (): DTask => {
  const s = pick(HS);
  const answer = past(s.v, s.p);
  const [before, after] = split(s.s);
  return {
    id: `hs-${s.s}`, topic: 'haben-sein',
    prompt: `Setze ${s.v} in der Vergangenheit ein.`,
    gap: { before, after, base: s.v, answer, options: opts(answer, past(s.v, OTHER[s.p]), present(s.v, s.p)) },
    hint: s.v === 'sein'
      ? 'sein in der Vergangenheit: ich war, du warst, er war, wir waren, ihr wart, sie waren.'
      : 'haben in der Vergangenheit: ich hatte, du hattest, er hatte, wir hatten, ihr hattet, sie hatten.',
    solution: fill(s.s, answer),
  };
};

const haveBePairs = (): DTask => {
  const ps = shuffle(['ich', 'du', 'er', 'wir', 'ihr'] as Person[]).slice(0, 4);
  const vs = ps.map(() => pick(['sein', 'haben'] as const));
  const left = ps.map((p, i) => `${PRONOUN[p]} ${present(vs[i], p)}`);
  const right = ps.map((p, i) => `${PRONOUN[p]} ${past(vs[i], p)}`);
  return {
    id: `hs-pa-${left.join()}`, topic: 'haben-sein',
    prompt: 'Heute und gestern: Finde die Paare.',
    pairs: { left, right },
    hint: 'ich bin → ich war, ich habe → ich hatte. Das Wort davor bleibt gleich.',
    solution: left.map((l, i) => `${l} – ${right[i]}`).join(' · '),
  };
};

// ── Geschichten (S. 29/30): ein ganzer Text in der Vergangenheit ──
type VGap = { v: string; p: Person };
// heft: die beiden Texte von S. 29/30 (nacherzaehlt) und der Kindergeburtstag (S. 30 ②)
const STORIES: { title: string; parts: (string | VGap)[]; heft?: true }[] = [
  { title: 'Schule vor hundert Jahren', parts: [
    'Vor hundert Jahren ', { v: 'gehen', p: 'sie' }, ' die Kinder zu Fuß zur Schule. Sie ',
    { v: 'tragen', p: 'sie' }, ' oft Holzschuhe. Im Klassenzimmer ', { v: 'stehen', p: 'er' },
    ' ein großer Ofen. Die Kinder ', { v: 'schreiben', p: 'sie' }, ' auf kleinen Schiefertafeln. Mädchen und Jungen ',
    { v: 'sitzen', p: 'sie' }, ' getrennt. Der Lehrer ', { v: 'sein', p: 'er' }, ' sehr streng.'], heft: true },
  { title: 'Auf der Baustelle damals', parts: [
    'Früher ', { v: 'geben', p: 'er' }, ' es kaum Maschinen. Die Menschen ', { v: 'arbeiten', p: 'sie' },
    ' zusammen. Beim Hausbau ', { v: 'müssen', p: 'sie' }, ' alle anpacken. Auch die Nachbarn ',
    { v: 'helfen', p: 'sie' }, ' mit. Kein Kran ', { v: 'transportieren', p: 'er' }, ' die Steine. Die Zimmerleute ',
    { v: 'ziehen', p: 'sie' }, ' die Balken von Hand auf das Dach. Dann ', { v: 'schlagen', p: 'sie' },
    ' sie Holznägel ein und ', { v: 'decken', p: 'sie' }, ' das Dach mit Schieferplatten.'], heft: true },
  { title: 'Lenas Geburtstag', parts: [
    'Am Samstag ', { v: 'feiern', p: 'er' }, ' Lena Geburtstag. Alle Kinder ', { v: 'essen', p: 'sie' },
    ' Kuchen und ', { v: 'trinken', p: 'sie' }, ' Limo. Danach ', { v: 'singen', p: 'sie' },
    ' sie Lieder und ', { v: 'tanzen', p: 'sie' }, ' im Garten. Lena ', { v: 'bekommen', p: 'er' },
    ' viele Geschenke. Am Abend ', { v: 'sein', p: 'sie' }, ' alle müde.'], heft: true },
  { title: 'Ausflug in den Zoo', parts: [
    'Am Montag ', { v: 'fahren', p: 'er' }, ' die Klasse 3b in den Zoo. Zuerst ', { v: 'sehen', p: 'sie' },
    ' die Kinder die Pandas. Ein Panda ', { v: 'schlafen', p: 'er' }, ' in der Sonne. Max ',
    { v: 'lachen', p: 'er' }, ' laut. Mittags ', { v: 'essen', p: 'sie' }, ' alle ihre Brote. Dann ',
    { v: 'laufen', p: 'sie' }, ' sie zu den Affen. Der Tag ', { v: 'sein', p: 'er' }, ' viel zu kurz.'] },
  { title: 'Ein Tag im Schnee', parts: [
    'In der Nacht ', { v: 'fallen', p: 'er' }, ' viel Schnee. Am Morgen ', { v: 'ziehen', p: 'sie' },
    ' Emma und Jonas ihre Stiefel an. Sie ', { v: 'bauen', p: 'sie' }, ' einen großen Schneemann. Jonas ',
    { v: 'holen', p: 'er' }, ' eine Möhre für die Nase. Danach ', { v: 'trinken', p: 'sie' },
    ' sie heißen Kakao. Ihre Hände ', { v: 'sein', p: 'sie' }, ' eiskalt.'] },
];

const story = (): DTask => {
  const st = pickH(STORIES, isH);
  const parts = st.parts.map(x => {
    if (typeof x === 'string') return x;
    const answer = past(x.v, x.p);
    return { base: x.v, answer, options: opts(answer, present(x.v, x.p), past(x.v, OTHER[x.p])) };
  });
  return {
    id: `st-${st.title}`, topic: 'zeitformen',
    prompt: 'Setze die Verben in der Vergangenheit ein.',
    story: { title: st.title, parts },
    hint: 'Die Geschichte ist schon vorbei. Darum steht jedes Verb in der Vergangenheit. Unter der Lücke steht die Grundform.',
    solution: parts.map(x => (typeof x === 'string' ? x : x.answer)).join(''),
  };
};

// ═══════════════════ ADJEKTIVE ═══════════════════

const opposite = (w: string) => { const p = OPPOSITES.find(([a, b]) => a === w || b === w); return p ? (p[0] === w ? p[1] : p[0]) : undefined; };

const findOpposite = (): DTask => {
  const [a, b] = shuffle(pickH(OPPOSITES, isHeftPair));
  const others = shuffle(OPPOSITES.filter(p => !p.includes(a))).slice(0, 2).map(p => pick(p));
  return {
    id: `ge-${a}`, topic: 'gegenteil',
    prompt: 'Suche das Gegenteil.',
    gap: { before: `Das Gegenteil von ${a} ist `, after: '.', answer: b, options: opts(b, ...others) },
    hint: `Was ist ganz anders als ${a}? Stell dir zwei Dinge vor, die so verschieden wie möglich sind.`,
    solution: `${a} – ${b}`,
  };
};

const pictureOpposite = (): DTask => {
  const pr = pickH(PICTURE_OPPOSITES, isH);
  const [x, y] = Math.random() < 0.5 ? [pr.a, pr.b] : [pr.b, pr.a];
  const other = pick(OPPOSITES.filter(p => !p.includes(x[2]) && !p.includes(y[2])));
  return {
    id: `gp-${y[1]}`, topic: 'gegenteil',
    prompt: 'Ergänze das passende Adjektiv.',
    show: { lines: [`${x[0]} ${x[1]} ist ${x[2]}.`] },
    gap: { before: `${y[0]} ${y[1]} ist `, after: '.', answer: y[2], options: opts(y[2], x[2], pick(other)) },
    hint: `Hier passt das Gegenteil von „${x[2]}“.`,
    solution: `${y[1]} ist ${y[2]}.`,
  };
};

const pairOpposites = (): DTask => {
  const ps = drawH(OPPOSITES, isHeftPair, 4).map(p => shuffle(p));
  return {
    id: `gpa-${ps.map(p => p[0]).join()}`, topic: 'gegenteil',
    prompt: 'Finde die Gegensatzpaare.',
    pairs: { left: ps.map(p => p[0]), right: ps.map(p => p[1]) },
    hint: 'Nimm ein Wort und frag: Was ist das Gegenteil? Dann such es auf der anderen Seite.',
    solution: ps.map(p => `${p[0]} – ${p[1]}`).join(' · '),
  };
};

// ── Tierraetsel (S. 31) ──
const animalRiddle = (): DTask => {
  for (let tries = 0; tries < 40; tries++) {
    const t = pickH(ANIMALS, a => HEFT_ANIMALS.has(a.name));
    const a1 = pick(t.adj);
    const a2 = pick(t.adj.filter(a => a !== a1));
    // Ablenker teilen am liebsten das erste Adjektiv — dann braucht man das zweite.
    const wrong = ANIMALS.filter(o => o !== t && !o.adj.includes(a2));
    const sharing = shuffle(wrong.filter(o => o.adj.includes(a1)));
    const picked = [...sharing, ...shuffle(wrong.filter(o => !o.adj.includes(a1)))].slice(0, 2);
    if (sharing.length === 0 || picked.length < 2) continue;
    const label = (x: typeof t) => `${x.emoji} ${x.name}`;
    return {
      id: `tr-${t.name}-${a1}-${a2}`, topic: 'beschreiben',
      prompt: 'Tierrätsel: Welches Tier ist gemeint?',
      show: { lines: [`Das Tier ist ${a1}.`, `Es ist auch ${a2}.`] },
      choice: { options: opts(label(t), ...picked.map(label)), answer: label(t) },
      hint: `Mehrere Tiere sind ${a1}. Welches davon ist auch ${a2}?`,
      solution: `${label(t)}: ${a1} und ${a2}`,
    };
  }
  return findOpposite();
};

// Ablenker: erst Gegenteile der echten Eigenschaften (Elefant – leicht), dann
// Muster, die sicher nicht passen. Farben wie "grau" waeren beim Igel strittig.
const PATTERN_POOL = ['bunt', 'gestreift', 'stachelig'];
const describeAnimal = (): DTask => {
  const t = pickH(ANIMALS, a => HEFT_ANIMALS.has(a.name));
  const answer = pick(t.adj);
  const wrong = [
    ...shuffle(t.adj.map(opposite).filter((x): x is string => !!x && !t.adj.includes(x))),
    ...shuffle(PATTERN_POOL.filter(c => !t.adj.includes(c))),
  ].slice(0, 2);
  const art = ['Biene', 'Maus', 'Schnecke', 'Schildkröte', 'Giraffe', 'Eule'].includes(t.name) ? 'Die' : ['Nashorn', 'Zebra'].includes(t.name) ? 'Das' : 'Der';
  return {
    id: `td-${t.name}-${answer}`, topic: 'beschreiben',
    prompt: 'Welches Adjektiv passt zum Tier?',
    show: { emoji: t.emoji },
    gap: { before: `${art} ${t.name} ist `, after: '.', answer, options: opts(answer, ...wrong) },
    hint: 'Adjektive sagen, wie etwas ist. Schau dir das Tier genau an: Farbe, Größe, wie schnell?',
    solution: `${art} ${t.name} ist ${answer}.`,
  };
};

// ── Adjektive anpassen (S. 33) ──
// leise + es = leises, nicht leisees
const inflect = (a: string, end: string) => (a.endsWith('e') ? a + end.slice(1) : a + end);

const fitEnding = (): DTask => {
  const n = pickH(NOUNS, isH);
  const a = pick(n.adj);
  const answer = inflect(a, ENDING[n.g]);
  return {
    id: `en-${n.noun}-${a}`, topic: 'anpassen',
    prompt: 'Das Adjektiv verändert sich. Welche Form passt?',
    gap: { before: `Das ist ${INDEF[n.g]} `, after: ` ${n.noun}.`, base: a, answer, options: opts(answer, ...['er', 'es', 'e'].map(e => inflect(a, e))) },
    hint: `Es heißt ${ARTICLE[n.g]} ${n.noun}. der → ein …er (ein runder Ball), das → ein …es (ein tolles Buch), die → eine …e (eine süße Mandarine).`,
    solution: `${INDEF[n.g]} ${answer} ${n.noun}`,
  };
};

const fitPhrase = (): DTask => {
  const n = pickH(NOUNS, isH);
  const a = pick(n.adj);
  const answer = `${INDEF[n.g]} ${inflect(a, ENDING[n.g])} ${n.noun}`;
  const wrong = (['m', 'n', 'f'] as const).filter(g => g !== n.g).map(g => `${INDEF[g]} ${inflect(a, ENDING[g])} ${n.noun}`);
  return {
    id: `ep-${n.noun}-${a}`, topic: 'anpassen',
    prompt: 'Welche Wortgruppe ist richtig?',
    choice: { options: opts(answer, ...wrong), answer },
    hint: `Frag: der, die oder das ${n.noun}? Es heißt ${ARTICLE[n.g]} ${n.noun}.`,
    solution: answer,
  };
};

const fitPlural = (): DTask => {
  const pl = pick(PLURALS);
  const a = pick(pl.adj);
  const answer = inflect(a, 'e');
  return {
    id: `pl-${pl.noun}-${a}`, topic: 'anpassen',
    prompt: 'Was siehst du im Bild? Setze das Adjektiv passend ein.',
    show: { emoji: `${pl.emoji}${pl.emoji}${pl.emoji}` },
    gap: { before: 'Im Bild sehe ich ', after: ` ${pl.noun}.`, base: a, answer, options: opts(answer, inflect(a, 'er'), inflect(a, 'es')) },
    hint: 'Bei mehreren Dingen ohne Begleiter endet das Adjektiv auf -e: schwarze Vögel, rote Boote.',
    solution: `Im Bild sehe ich ${answer} ${pl.noun}.`,
  };
};

// ── ig und lich (S. 34/35) ──
const isIg = (x: { adj: string }) => x.adj.endsWith('ig');
const igLichWrong = (x: { adj: string; plain?: string }) => {
  const root = x.adj.replace(/(ig|lich)$/, '');
  const swapped = root + (isIg(x) ? 'lich' : 'ig');
  // ig und ich hoert man fast gleich — der haeufigste Schreibfehler
  const sound = isIg(x) ? root + 'ich' : root + 'lig';
  return [x.plain ?? sound, swapped];
};

const isHeftIg = (x: { adj: string }) => HEFT_IG_LICH.has(x.adj);
const igLich = (): DTask => {
  const x = pickH(IG_LICH, isHeftIg);
  return {
    id: `il-${x.adj}`, topic: 'ig-lich',
    prompt: 'Bilde aus dem Nomen ein Adjektiv.',
    show: { big: `${x.noun} →` },
    choice: { options: opts(x.adj, ...igLichWrong(x)), answer: x.adj },
    hint: x.plain
      ? 'Hier ändert sich der Vokal im Wortstamm: a wird zu ä, u wird zu ü (der Tag – täglich).'
      : 'Häng ig oder lich an den Wortstamm. Sprich das Wort deutlich: Hörst du „-lich“? Am Ende von -ig steht ein g, auch wenn es wie „ich“ klingt — verlängere: mutig → mutige.',
    solution: `${x.noun} → ${x.adj}`,
  };
};

const sortIgLich = (): DTask => {
  const ig = drawH(IG_LICH.filter(isIg), isHeftIg, 3);
  const lich = drawH(IG_LICH.filter(x => !isIg(x)), isHeftIg, 3);
  const items = shuffle([...ig, ...lich]).map(x => ({ word: x.noun, col: isIg(x) ? 0 : 1, after: x.adj }));
  return {
    id: `ils-${items.map(i => i.word).join()}`, topic: 'ig-lich',
    prompt: 'Mit ig oder mit lich? Ordne die Nomen ein.',
    sort: { columns: ['-ig', '-lich'], items },
    hint: 'Probier beide aus und hör genau hin: mutig oder mutlich? Was klingt wie ein echtes Wort?',
    solution: items.map(i => `${i.word} → ${i.after}`).join(' · '),
  };
};

// Am Wortende hoert man bei -ig oft "ich". Verlaengern hilft: schwierig → schwierige.
const spellIg = (): DTask => {
  const word = pickH([...SPELL_IG, ...SPELL_LICH], inSet(HEFT_SPELL));
  const ig = word.endsWith('ig');
  const root = word.replace(/(ig|lich)$/, '');
  const wrong = ig ? [root + 'ich', root + 'lich'] : [root + 'lig', root + 'ig'];
  return {
    id: `sp-${word}`, topic: 'ig-lich',
    prompt: 'Wie schreibt man das Wort richtig?',
    choice: { options: opts(word, ...wrong), answer: word },
    hint: ig
      ? `Verlängere das Wort: ${word} → ${word}e. Jetzt hörst du das g!`
      : 'Hörst du am Ende deutlich „-lich“? Dann schreibst du -lich.',
    solution: ig ? `${word} (verlängert: ${word}e)` : word,
  };
};

const IG_STORY: (string | [string, string])[] = [
  'Heute ist es ', ['die Sonne', 'sonnig'], '. Paul ist sehr ', ['der Hunger', 'hungrig'],
  '. Die Kirschen im Baum sind ', ['der Saft', 'saftig'], '. Paul ist ', ['der Sport', 'sportlich'],
  ' und klettert hinauf. Er isst viele Kirschen und ist ', ['das Glück', 'glücklich'],
  '. Doch dann knackt ein Ast! Paul wird ', ['die Angst', 'ängstlich'], '. Ist es jetzt ', ['die Gefahr', 'gefährlich'],
  '? Er klettert ganz ', ['die Vorsicht', 'vorsichtig'], ' hinunter. Unten wartet Nele. Sie ist ',
  ['die Neugier', 'neugierig'], ' und lacht ', ['der Freund', 'freundlich'], '.',
];

const igStory = (): DTask => {
  const parts = IG_STORY.map(x => {
    if (typeof x === 'string') return x;
    const entry = IG_LICH.find(e => e.adj === x[1]) ?? { adj: x[1] };
    return { base: x[0], answer: x[1], options: opts(x[1], ...igLichWrong(entry)) };
  });
  return {
    id: 'ils-story', topic: 'ig-lich',
    prompt: 'Bilde aus den Nomen Adjektive mit ig oder lich.',
    story: { title: 'Paul im Kirschbaum', parts },
    hint: 'Unter jeder Lücke steht ein Nomen. Mach daraus ein Adjektiv: die Sonne → sonnig.',
    solution: parts.map(x => (typeof x === 'string' ? x : x.answer)).join(''),
  };
};

// ── Vergleichsstufen (S. 36/37) ──
const STUFE = ['Grundstufe', '1. Vergleichsstufe', '2. Vergleichsstufe'];
const missingForm = (): DTask => {
  const row = pickH(COMPARE, isHeftRow);
  const k = randInt(1, 2);
  const answer = row[k];
  const wrong = WRONG_COMPARE[row[0]];
  const shown = row.map((f, i) => (i === k ? '___' : f)).join(' – ');
  return {
    id: `vg-${row[0]}-${k}`, topic: 'vergleich',
    prompt: `Welche Form fehlt? (${STUFE[k]})`,
    show: { big: shown },
    choice: { options: opts(answer, ...(wrong ? [wrong[k - 1]] : []), row[3 - k], row[0]), answer },
    hint: row[0] === 'gut' || row[0] === 'viel' || row[0] === 'gern'
      ? `${row[0]} ist besonders: Es ändert sich ganz. Merke: ${row.join(' – ')}.`
      : `1. Vergleichsstufe mit -er (… als), 2. Vergleichsstufe mit am …sten. ${wrong ? 'Achtung: Hier kommen Pünktchen dazu (Umlaut)!' : ''}`,
    solution: row.join(' – '),
  };
};

const NAMES = ['Lena', 'Max', 'Mia', 'Paul', 'Emma', 'Jonas', 'Nele', 'Ben'];
const deNum = (n: number, unit: string) => `${unit === 'm' ? n.toFixed(2).replace('.', ',') : n} ${unit}`;

const contest = (): DTask => {
  const ev = pickH(EVENTS, e => e.name !== 'Hochsprung');
  const kids = shuffle(NAMES).slice(0, 3);
  const vals = shuffle([...ev.values]).slice(0, 3);
  const cards = kids.map((name, i) => ({ name, value: deNum(vals[i], ev.unit) }));
  // Rangfolge: wer ist am besten?
  const order = [0, 1, 2].sort((a, b) => (ev.higherWins ? vals[b] - vals[a] : vals[a] - vals[b]));
  const row = COMPARE.find(r => r[0] === ev.adj)!;
  if (Math.random() < 0.5) {
    const [x, y] = [order[0], order[2]];
    const answer = row[1];
    return {
      id: `wk-${ev.name}-${kids.join()}-c`, topic: 'vergleich',
      prompt: `Wettkampfkarten: ${ev.name}. Ergänze den Vergleich.`,
      show: { cards },
      gap: { before: `${kids[x]} ${ev.verb} `, after: ` als ${kids[y]}.`, answer, options: opts(answer, row[2], row[0]) },
      hint: `Wenn man zwei vergleicht, sagt man „…er als“: ${row[1]} als.`,
      solution: `${kids[x]} ${ev.verb} ${answer} als ${kids[y]}.`,
    };
  }
  const best = order[0];
  const answer = row[2];
  return {
    id: `wk-${ev.name}-${kids.join()}-s`, topic: 'vergleich',
    prompt: `Wettkampfkarten: ${ev.name}. Wer ist auf dem Siegertreppchen ganz oben?`,
    show: { cards },
    gap: { before: `${kids[best]} ${ev.verb} `, after: '.', answer, options: opts(answer, row[1], row[0]) },
    hint: `Der oder die Beste von allen: „am …sten“. ${ev.higherWins ? 'Die größte Zahl gewinnt.' : 'Beim Laufen gewinnt die kleinste Zeit!'}`,
    solution: `${kids[best]} ${ev.verb} ${answer}.`,
  };
};

const goodBetter = (): DTask => {
  const [a, b, c] = shuffle(NAMES).slice(0, 3);
  const thing = pick(['im Lesen', 'im Rechnen', 'im Malen', 'im Schwimmen', 'im Turnen']);
  const step = randInt(1, 2);
  const lines = [`${a} ist gut ${thing}.`, step === 2 ? `${b} ist noch besser.` : ''].filter(Boolean);
  const answer = step === 1 ? 'besser' : 'am besten';
  return {
    id: `gut-${a}-${step}`, topic: 'vergleich',
    prompt: 'gut – besser – am besten: Ergänze.',
    show: { lines },
    gap: step === 1
      ? { before: `${b} ist noch `, after: '.', answer, options: opts(answer, 'guter', 'am besten') }
      : { before: `${c} ist `, after: '.', answer, options: opts(answer, 'am gutesten', 'besser') },
    hint: 'gut ändert sich ganz: gut – besser – am besten. „guter“ und „am gutesten“ gibt es nicht.',
    solution: step === 1 ? `${b} ist noch besser.` : `${c} ist am besten.`,
  };
};

const sortStufen = (): DTask => {
  const rows = drawH(COMPARE, isHeftRow, 6);
  const items = rows.map((r, i) => ({ word: r[i % 3], col: i % 3 }));
  return {
    id: `vs-${items.map(i => i.word).join()}`, topic: 'vergleich',
    prompt: 'Ordne die Adjektive den Stufen zu.',
    sort: { columns: ['Grundstufe', '1. Vergleichsstufe', '2. Vergleichsstufe'], items: shuffle(items) },
    hint: 'Grundstufe: groß. 1. Vergleichsstufe: größer (als). 2. Vergleichsstufe: am größten.',
    solution: items.map(i => `${i.word} → ${STUFE[i.col]}`).join(' · '),
  };
};

// ── Zusammensetzen (S. 39/40) ──
const buildAdjective = (): DTask => {
  const verbal = Math.random() < 0.3;
  const pool = verbal ? VERB_ADJ : COMPOUND_ADJ;
  const c = pickH(pool, x => verbal || HEFT_COMPOUNDS.has(x.join));
  const other = pick(pool.filter(o => o !== c && o.parts[0] !== c.parts[0] && o.parts[1] !== c.parts[1]));
  return {
    id: `bk-${c.join}`, topic: 'zusammen',
    prompt: `Baue ein Wort: ${c.meaning}.`,
    build: { tiles: shuffle([...c.parts, ...other.parts]), answer: [...c.parts], result: c.join },
    hint: verbal
      ? 'Erst das Verb, dann das Adjektiv. Vom Verb bleibt nur der Stamm: tropfen + nass = tropfnass.'
      : 'Erst das Nomen, dann das Adjektiv. Zusammengesetzte Adjektive schreibt man klein: kugelrund.',
    solution: `${c.parts.join(' + ')} = ${c.join}`,
  };
};

const smallOrCapital = (): DTask => {
  const c = pickH(COMPOUND_ADJ.filter(x => x.thing), x => HEFT_COMPOUNDS.has(x.join));
  return {
    id: `kl-${c.join}`, topic: 'zusammen',
    prompt: 'Groß oder klein? Wähle die richtige Schreibweise.',
    gap: { before: `${c.thing} ist `, after: '.', answer: c.join, options: opts(c.join, cap(c.join)) },
    hint: 'Auch wenn vorne ein Nomen steckt: Zusammengesetzte Adjektive schreibt man immer klein.',
    solution: `${c.thing} ist ${c.join}.`,
  };
};

const compoundOpposites = (): DTask => {
  const ps = shuffle(COMPOUND_OPPOSITES).slice(0, 4);
  return {
    id: `kg-${ps.map(p => p[0]).join()}`, topic: 'zusammen',
    prompt: 'Finde die Gegensatzpaare.',
    pairs: { left: ps.map(p => p[0]), right: ps.map(p => p[1]) },
    hint: 'Schau auf das Ende des Wortes: staubtrocken – regennass, weil trocken und nass Gegenteile sind.',
    solution: ps.map(p => `${p[0]} – ${p[1]}`).join(' · '),
  };
};

const compoundNoun = (): DTask => {
  const c = pickH(COMPOUND_NOUNS, x => HEFT_NOUNS.has(x.word));
  const o = pick(COMPOUND_NOUNS.filter(x => x.adj !== c.adj && x.noun !== c.noun));
  return {
    id: `kn-${c.word}`, topic: 'zusammen',
    prompt: `Baue das Nomen: ${INDEF[c.g]} ${c.noun}, ${ARTICLE[c.g]} ${c.adj} ist.`,
    show: { emoji: c.emoji },
    build: { tiles: shuffle([c.adj, c.noun, o.adj, o.noun]), answer: [c.adj, c.noun], result: c.word },
    hint: 'Erst das Adjektiv, dann das Nomen. Das neue Wort ist ein Nomen — darum schreibt man es groß.',
    solution: `${c.adj} + ${c.noun} = ${c.word}`,
  };
};

// Die Sage von der Burg Reußenstein: zusammengesetzte Nomen oder Adjektive antippen
const sage = (): DTask => {
  const want = Math.random() < 0.5 ? 'N' : 'A';
  const tokens = SAGE.text.split(/(\[[NA]:[^\]]+\]|\s+)/).filter(t => t && !/^\s+$/.test(t)).map(t => {
    const m = /^\[([NA]):(.+)\]$/.exec(t);
    return m ? { t: m[2], target: m[1] === want } : { t };
  });
  const targets = tokens.filter(x => x.target).map(x => x.t);
  const what = want === 'N' ? 'zusammengesetzten Nomen' : 'zusammengesetzten Adjektive';
  return {
    id: `sage-${want}`, topic: 'zusammen',
    prompt: `Tippe alle ${what} an (${targets.length} Stück).`,
    mark: { title: SAGE.title, tokens },
    hint: want === 'N'
      ? 'Zusammengesetzte Nomen schreibt man groß und bestehen aus zwei Wörtern: Aussicht + Turm = Aussichtsturm.'
      : 'Zusammengesetzte Adjektive schreibt man klein und bestehen aus zwei Wörtern: Baum + lang = baumlang.',
    solution: targets.join(', '),
  };
};

// ── Lernwoerter (Grundwortschatz) ──
const spellWord = (): DTask => {
  const { word, art, emoji, group } = pickWord();
  return {
    id: `lw-${word}`, topic: 'rechtschreibung',
    prompt: 'Schreibe das Wort.',
    spell: { word, art, emoji, group: group.id },
    hint: group.rule + (art ? ' Es ist ein Nomen — darum schreibt man es groß.' : ''),
    solution: art ? `${art} ${word}` : word,
  };
};

// ═══════════════════ HAEUSER ═══════════════════

type Gen = () => DTask;
// Gewichtung durch Wiederholung in der Liste: Lueckensaetze oefter als Sortieren
export type PlayId = Exclude<DeutschId, 'deutsch-test' | 'wiederholen'>;
export const DEUTSCH_TASKS: Record<PlayId, Gen[]> = {
  'frueher-heute': [toPast, toPast, toPresent, whichTense, sortTenses],
  'verb-familie': [findInfinitive, makePast, makePast, sortFamily, pairFamily],
  'haben-sein': [haveBeGap, haveBeGap, haveBeGap, haveBePairs],
  geschichten: [story],
  tierraetsel: [animalRiddle, animalRiddle, describeAnimal],
  gegenteil: [findOpposite, pictureOpposite, pictureOpposite, pairOpposites],
  endungen: [fitEnding, fitEnding, fitPhrase, fitPlural],
  'ig-lich': [igLich, igLich, igLich, spellIg, spellIg, sortIgLich, igStory],
  vergleich: [missingForm, missingForm, contest, contest, goodBetter, sortStufen],
  baukasten: [buildAdjective, buildAdjective, smallOrCapital, compoundOpposites, compoundNoun, sage],
  lernwoerter: [spellWord],
};

// Der Test: von jedem Thema eine kurze Aufgabe (ohne lange Geschichten)
export const TEST_PLAN: Gen[] = [
  toPast, whichTense, findInfinitive, makePast, haveBeGap, animalRiddle, findOpposite,
  fitEnding, igLich, spellIg, missingForm, contest, buildAdjective,
];

// Welches Haus uebt ein Thema — fuer "Noch üben" und die Tafel
export const PRACTICE_IN: Record<DTopic, PlayId> = {
  zeitformen: 'frueher-heute', unregelmaessig: 'verb-familie', 'haben-sein': 'haben-sein',
  beschreiben: 'tierraetsel', gegenteil: 'gegenteil', anpassen: 'endungen', 'ig-lich': 'ig-lich',
  vergleich: 'vergleich', zusammen: 'baukasten', rechtschreibung: 'lernwoerter',
};
