// Verben fuer Lernportion 3 "Zeitformen der Verben" (Deutschheft S. 26–30).
//
// Jedes Verb kennt nur, was sich nicht aus Regeln ergibt: die Vergangenheits-
// form fuer ich/er (bei regelmaessigen Verben entsteht sie aus -te) und die
// Gegenwart fuer du/er, wenn sich der Vokal aendert (sehen → du siehst).
// Daraus werden alle sechs Personen gebildet. Was davon abweicht (sein, haben,
// wissen), steht ausgeschrieben in FULL.

export type Person = 'ich' | 'du' | 'er' | 'wir' | 'ihr' | 'sie';
export const PERSONS: Person[] = ['ich', 'du', 'er', 'wir', 'ihr', 'sie'];
// Was im Satz vor dem Verb steht. "sie" ist hier immer die Mehrzahl, fuer die
// Einzahl steht "er" (bzw. ein Name oder "es").
export const PRONOUN: Record<Person, string> = { ich: 'ich', du: 'du', er: 'er', wir: 'wir', ihr: 'ihr', sie: 'sie' };

export interface Verb {
  inf: string;              // Grundform
  heft?: true;              // kommt im Deutschheft vor (S. 26–30) — wird oefter gefragt
  past?: string;            // ich/er-Form der Vergangenheit, wenn unregelmaessig (sah)
  te?: string;              // ich/er-Form mit -te, wenn sie nicht aus dem Stamm folgt (wusste, brachte)
  pres?: [string, string];  // Gegenwart du/er, wenn sich der Stamm aendert
}

const V = (inf: string, past?: string, pres?: [string, string]): Verb => ({ inf, past, pres });

// Was im Heft steht, wird markiert und ist dreimal so oft dran wie die
// Ergaenzungen (siehe heft.ts).
const HEFT_VERBS = new Set([
  'sehen', 'kommen', 'schreiben', 'schreien', 'sprechen', 'rufen', 'gießen', 'essen', 'helfen', 'stehen',
  'schwimmen', 'lassen', 'liegen', 'fahren', 'bekommen', 'bleiben', 'sitzen', 'trinken', 'gehen', 'lesen',
  'tragen', 'ziehen', 'binden', 'singen', 'schlafen', 'geben', 'schlagen', 'wissen', 'müssen',
  'hören', 'nutzen', 'schicken', 'suchen', 'spielen', 'sagen', 'kratzen', 'glauben', 'fragen', 'machen',
  'tanzen', 'arbeiten', 'decken', 'transportieren',
]);

export const VERBS: Verb[] = [
  // unregelmaessig — aus dem Heft S. 27/28 und ein paar haeufige dazu
  V('sehen', 'sah', ['siehst', 'sieht']),
  V('kommen', 'kam'),
  V('schreiben', 'schrieb'),
  V('schreien', 'schrie'),
  V('sprechen', 'sprach', ['sprichst', 'spricht']),
  V('rufen', 'rief'),
  V('gießen', 'goss', ['gießt', 'gießt']),
  V('essen', 'aß', ['isst', 'isst']),
  V('helfen', 'half', ['hilfst', 'hilft']),
  V('stehen', 'stand'),
  V('schwimmen', 'schwamm'),
  V('lassen', 'ließ', ['lässt', 'lässt']),
  V('liegen', 'lag'),
  V('fahren', 'fuhr', ['fährst', 'fährt']),
  V('bekommen', 'bekam'),
  V('bleiben', 'blieb'),
  V('sitzen', 'saß', ['sitzt', 'sitzt']),
  V('trinken', 'trank'),
  V('gehen', 'ging'),
  V('lesen', 'las', ['liest', 'liest']),
  V('tragen', 'trug', ['trägst', 'trägt']),
  V('ziehen', 'zog'),
  V('binden', 'band', ['bindest', 'bindet']),
  V('singen', 'sang'),
  V('schlafen', 'schlief', ['schläfst', 'schläft']),
  V('geben', 'gab', ['gibst', 'gibt']),
  V('schlagen', 'schlug', ['schlägst', 'schlägt']),
  V('finden', 'fand', ['findest', 'findet']),
  V('laufen', 'lief', ['läufst', 'läuft']),
  V('fliegen', 'flog'),
  V('fallen', 'fiel', ['fällst', 'fällt']),
  V('waschen', 'wusch', ['wäschst', 'wäscht']),
  V('backen', 'backte'),   // heute meist regelmaessig: er backte
  // regelmaessig
  V('hören'), V('nutzen'), V('schicken'), V('suchen'), V('spielen'), V('sagen'),
  V('kratzen'), V('glauben'), V('fragen'), V('machen'), V('tanzen'), V('arbeiten'),
  V('decken'), V('lachen'), V('malen'), V('kaufen'), V('wohnen'), V('bauen'),
  V('kochen'), V('feiern'), V('klettern'), V('telefonieren'), V('basteln'), V('turnen'),
  V('putzen'), V('holen'), V('zeigen'), V('warten'), V('transportieren'),
];
// Verben mit -te, deren Stamm sich trotzdem aendert
VERBS.push(
  { inf: 'wissen', te: 'wusste' }, { inf: 'bringen', te: 'brachte' }, { inf: 'denken', te: 'dachte' },
  { inf: 'rennen', te: 'rannte' }, { inf: 'müssen', te: 'musste' },
);
for (const v of VERBS) if (HEFT_VERBS.has(v.inf)) v.heft = true;
export const isHeftVerb = (inf: string) => HEFT_VERBS.has(inf);

type Table = Record<Person, string>;
const FULL: Record<string, { pres: Table; past: Table }> = {
  sein: {
    pres: { ich: 'bin', du: 'bist', er: 'ist', wir: 'sind', ihr: 'seid', sie: 'sind' },
    past: { ich: 'war', du: 'warst', er: 'war', wir: 'waren', ihr: 'wart', sie: 'waren' },
  },
  haben: {
    pres: { ich: 'habe', du: 'hast', er: 'hat', wir: 'haben', ihr: 'habt', sie: 'haben' },
    past: { ich: 'hatte', du: 'hattest', er: 'hatte', wir: 'hatten', ihr: 'hattet', sie: 'hatten' },
  },
  müssen: {
    pres: { ich: 'muss', du: 'musst', er: 'muss', wir: 'müssen', ihr: 'müsst', sie: 'müssen' },
    past: { ich: 'musste', du: 'musstest', er: 'musste', wir: 'mussten', ihr: 'musstet', sie: 'mussten' },
  },
  wissen: {
    pres: { ich: 'weiß', du: 'weißt', er: 'weiß', wir: 'wissen', ihr: 'wisst', sie: 'wissen' },
    past: { ich: 'wusste', du: 'wusstest', er: 'wusste', wir: 'wussten', ihr: 'wusstet', sie: 'wussten' },
  },
};

export const verb = (inf: string): Verb => {
  const v = VERBS.find(x => x.inf === inf);
  if (v) return v;
  if (inf in FULL) return { inf };
  throw new Error(`Verb fehlt: ${inf}`);
};

// Stamm: spielen → spiel, feiern → feier, basteln → bastel
const stem = (inf: string) => (inf.endsWith('ern') || inf.endsWith('eln') ? inf.slice(0, -1) : inf.slice(0, -2));
// Stamm auf d/t (arbeit-, bind-) braucht ein e dazwischen: du arbeitest, er arbeitete
const needsE = (s: string) => /[dt]$/.test(s);
// Stamm auf s, ß, z, x: du sitzt (nicht sitzst)
const sibilant = (s: string) => /(s|ß|z|x)$/.test(s);

const presentOf = (v: Verb): Table => {
  if (FULL[v.inf]) return FULL[v.inf].pres;
  const s = stem(v.inf);
  const e = needsE(s) ? 'e' : '';
  const du = v.pres?.[0] ?? s + e + (sibilant(s) ? 't' : 'st');
  const er = v.pres?.[1] ?? s + e + 't';
  const ich = v.inf.endsWith('eln') ? s.slice(0, -2) + 'le' : s + 'e';   // basteln → ich bastle
  const wir = v.inf;
  return { ich, du, er, wir, ihr: s + e + 't', sie: wir };
};

const pastOf = (v: Verb): Table => {
  if (FULL[v.inf]) return FULL[v.inf].past;
  // -te-Formen: ich spielte, du spieltest, wir spielten, ihr spieltet
  const teForm = v.te ?? (v.past?.endsWith('te') ? v.past : undefined)
    ?? (v.past ? undefined : (() => { const s = stem(v.inf); return s + (needsE(s) ? 'ete' : 'te'); })());
  if (teForm) return { ich: teForm, du: teForm + 'st', er: teForm, wir: teForm + 'n', ihr: teForm + 't', sie: teForm + 'n' };
  // unregelmaessig: ich sah, du sahst, wir sahen, ihr saht
  const p = v.past!;
  const dt = /[dt]$/.test(p);
  const wir = p + (p.endsWith('e') ? 'n' : 'en');           // schrie → schrien
  const du = p + (dt || sibilant(p) ? 'est' : 'st');        // standest, aßest, sahst
  const ihr = p + (dt ? 'et' : 't');                        // standet, saht, aßt
  return { ich: p, du, er: p, wir, ihr, sie: wir };
};

export const present = (inf: string, p: Person) => presentOf(verb(inf))[p];
export const past = (inf: string, p: Person) => pastOf(verb(inf))[p];
// Unregelmaessig heisst im Heft: der Wortstamm aendert sich in der Vergangenheit.
export const isIrregular = (inf: string) => {
  const v = verb(inf);
  return (!!v.past && !v.past.endsWith('te')) || !!v.te || inf in FULL;
};

// Vergangenheit, deren Stamm sich aendert — fuer "Verben-Familien"
export const IRREGULAR = VERBS.filter(v => v.past && !v.past.endsWith('te')).map(v => v.inf);
export const REGULAR = VERBS.filter(v => !v.past && !v.te).map(v => v.inf);
