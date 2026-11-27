// Woerter fuer Lernportion 4 "Adjektive" (Deutschheft S. 31–40).
//
// Was auf den Heftseiten steht, ist in den HEFT_…-Mengen vermerkt und kommt
// dreimal so oft dran wie die Ergaenzungen (siehe heft.ts).

// ── Gegensatzpaare (S. 32) ──
// Jedes Wort kommt nur in einem Paar vor — sonst haette "alt" zwei richtige
// Gegenteile (jung, neu) und die Auswahl waere ungerecht.
export const OPPOSITES: [string, string][] = [
  ['groß', 'klein'], ['leicht', 'schwer'], ['weich', 'hart'], ['warm', 'kalt'],
  ['schnell', 'langsam'], ['sauber', 'schmutzig'], ['lang', 'kurz'], ['hell', 'dunkel'],
  ['weit', 'eng'], ['bunt', 'einfarbig'], ['laut', 'leise'], ['nass', 'trocken'],
  ['dick', 'dünn'], ['voll', 'leer'], ['fröhlich', 'traurig'], ['stark', 'schwach'],
  ['früh', 'spät'], ['teuer', 'billig'], ['gesund', 'krank'], ['richtig', 'falsch'],
  ['alt', 'jung'], ['mutig', 'ängstlich'], ['glatt', 'rau'], ['viel', 'wenig'],
];
// S. 32: die Hosen von Can und Paul und "Was leicht ist, ist nicht …"
export const HEFT_OPPOSITES = new Set(['leicht', 'weich', 'warm', 'schnell', 'sauber', 'lang', 'hell', 'weit', 'bunt']);
export const isHeftPair = (p: readonly [string, string]) => HEFT_OPPOSITES.has(p[0]);

// Bild-Saetze: "Die Schnecke ist langsam. Der Gepard ist ___."
// heft: Bilder und Woerter wie auf S. 32 (Stein, Schnecke, Schneeflocke …)
export const PICTURE_OPPOSITES: { a: [string, string, string]; b: [string, string, string]; heft?: true }[] = [
  { a: ['🐌', 'Die Schnecke', 'langsam'], b: ['🐆', 'Der Gepard', 'schnell'], heft: true },
  { a: ['🐘', 'Der Elefant', 'schwer'], b: ['🪶', 'Die Feder', 'leicht'], heft: true },
  { a: ['🪨', 'Der Stein', 'hart'], b: ['🧸', 'Der Teddy', 'weich'], heft: true },
  { a: ['☀️', 'Der Sommer', 'warm'], b: ['❄️', 'Der Winter', 'kalt'], heft: true },
  { a: ['🌙', 'Die Nacht', 'dunkel'], b: ['🌞', 'Der Tag', 'hell'], heft: true },
  { a: ['🧼', 'Die frisch gewaschene Hose', 'sauber'], b: ['🤸', 'Die Hose nach dem Spielen', 'schmutzig'], heft: true },
  { a: ['🦒', 'Die Giraffe', 'groß'], b: ['🐭', 'Die Maus', 'klein'] },
  { a: ['🥁', 'Die Trommel', 'laut'], b: ['🤫', 'Das Flüstern', 'leise'] },
  { a: ['🛁', 'Das Badewasser', 'nass'], b: ['🏜️', 'Die Wüste', 'trocken'] },
  { a: ['🥛', 'Mein Glas', 'voll'], b: ['🫙', 'Dein Glas', 'leer'] },
  { a: ['😀', 'Lena', 'fröhlich'], b: ['😢', 'Max', 'traurig'] },
  { a: ['👴', 'Opa', 'alt'], b: ['👶', 'Das Baby', 'jung'] },
  { a: ['🦁', 'Der Löwe', 'mutig'], b: ['🐰', 'Der Hase', 'ängstlich'] },
];

// ── Tierraetsel (S. 31) ──
// Jedes Tier mit Eigenschaften, die ein Drittklaessler sicher zuordnen kann.
export interface Animal { name: string; emoji: string; adj: string[]; }
// Die sechs Tiere von S. 31 (aus der Hummel wird die bekanntere Biene)
export const HEFT_ANIMALS = new Set(['Tiger', 'Schmetterling', 'Nashorn', 'Biene', 'Hai', 'Papagei']);
// Bewusst ohne Woerter, die fast jedes Tier sein kann (schnell, leicht,
// gefaehrlich) — sonst haette ein Raetsel zwei richtige Antworten.
export const ANIMALS: Animal[] = [
  { name: 'Nashorn',     emoji: '🦏', adj: ['grau', 'kräftig', 'schwer', 'groß'] },
  { name: 'Elefant',     emoji: '🐘', adj: ['grau', 'schwer', 'groß', 'kräftig'] },
  { name: 'Hai',         emoji: '🦈', adj: ['grau', 'schnell'] },
  { name: 'Maus',        emoji: '🐭', adj: ['grau', 'klein', 'schnell', 'nachtaktiv'] },
  { name: 'Tiger',       emoji: '🐅', adj: ['gestreift', 'kräftig', 'orange'] },
  { name: 'Zebra',       emoji: '🦓', adj: ['gestreift', 'schwarz-weiß', 'scheu'] },
  { name: 'Biene',       emoji: '🐝', adj: ['gestreift', 'klein', 'fleißig'] },
  { name: 'Papagei',     emoji: '🦜', adj: ['bunt', 'klug', 'laut'] },
  { name: 'Schmetterling', emoji: '🦋', adj: ['bunt', 'klein', 'zart'] },
  { name: 'Panda',       emoji: '🐼', adj: ['schwarz-weiß', 'gemütlich', 'rund'] },
  { name: 'Schnecke',    emoji: '🐌', adj: ['langsam', 'klein', 'schleimig'] },
  { name: 'Schildkröte', emoji: '🐢', adj: ['langsam', 'alt', 'gepanzert'] },
  { name: 'Giraffe',     emoji: '🦒', adj: ['groß', 'gefleckt', 'scheu'] },
  { name: 'Fuchs',       emoji: '🦊', adj: ['rot', 'schlau'] },
  { name: 'Eule',        emoji: '🦉', adj: ['klug', 'leise', 'nachtaktiv'] },
  { name: 'Igel',        emoji: '🦔', adj: ['stachelig', 'klein', 'nachtaktiv'] },
];

// ── Adjektive anpassen (S. 33) ──
// ein runder Fußball (der), ein tolles Buch (das), eine süße Mandarine (die)
export type Genus = 'm' | 'n' | 'f';
// Die zehn Nomen von S. 33 tragen die Adjektive aus dem Heft (rund, stabil,
// witzig, toll, grün, frisch, süß, groß, laut, interessant).
export const NOUNS: { noun: string; g: Genus; adj: string[]; heft?: true }[] = [
  { noun: 'Fußball',  g: 'm', adj: ['rund', 'toll', 'groß'], heft: true },
  { noun: 'Rock',     g: 'm', adj: ['grün', 'toll', 'witzig'], heft: true },
  { noun: 'Wecker',   g: 'm', adj: ['laut', 'rund', 'grün'], heft: true },
  { noun: 'Schuh',    g: 'm', adj: ['groß', 'grün', 'stabil'], heft: true },
  { noun: 'Fahrrad',  g: 'n', adj: ['stabil', 'toll', 'grün'], heft: true },
  { noun: 'Buch',     g: 'n', adj: ['witzig', 'interessant', 'toll'], heft: true },
  { noun: 'Brot',     g: 'n', adj: ['frisch', 'groß'], heft: true },
  { noun: 'Geschenk', g: 'n', adj: ['toll', 'groß', 'witzig'], heft: true },
  { noun: 'Mandarine', g: 'f', adj: ['süß', 'frisch', 'groß'], heft: true },
  { noun: 'Zeitung',  g: 'f', adj: ['interessant', 'witzig', 'frisch'], heft: true },
  { noun: 'Hund',     g: 'm', adj: ['lieb', 'klein', 'braun'] },
  { noun: 'Apfel',    g: 'm', adj: ['rot', 'süß', 'frisch'] },
  { noun: 'Eis',      g: 'n', adj: ['kalt', 'süß', 'lecker'] },
  { noun: 'Auto',     g: 'n', adj: ['schnell', 'blau', 'leise'] },
  { noun: 'Katze',    g: 'f', adj: ['klein', 'schwarz', 'frech'] },
  { noun: 'Jacke',    g: 'f', adj: ['warm', 'blau', 'dick'] },
  { noun: 'Blume',    g: 'f', adj: ['gelb', 'schön', 'klein'] },
  { noun: 'Tasche',   g: 'f', adj: ['schwer', 'grün', 'groß'] },
];
export const ARTICLE: Record<Genus, string> = { m: 'der', n: 'das', f: 'die' };
export const INDEF: Record<Genus, string> = { m: 'ein', n: 'ein', f: 'eine' };
export const ENDING: Record<Genus, string> = { m: 'er', n: 'es', f: 'e' };

// Mehrzahl ohne Begleiter: "Im Bild sehe ich schwarze Vögel." (S. 33 ③)
export const PLURALS: { noun: string; adj: string[]; emoji: string }[] = [
  { noun: 'Vögel', adj: ['schwarz', 'klein'], emoji: '🐦' },
  { noun: 'Kühe', adj: ['braun', 'groß'], emoji: '🐄' },
  { noun: 'Boote', adj: ['rot', 'klein'], emoji: '⛵' },
  { noun: 'Wolken', adj: ['weiß', 'groß'], emoji: '☁️' },
  { noun: 'Blumen', adj: ['gelb', 'bunt'], emoji: '🌼' },
  { noun: 'Drachen', adj: ['bunt', 'groß'], emoji: '🪁' },
];

// ── Adjektive mit ig und lich (S. 34/35) ──
// noun mit Begleiter, adj = richtige Form. Umlaut im Stamm steht dabei, damit
// die Auswahl auch die Form ohne Umlaut anbieten kann (Tag → täglich, nicht taglich).
export interface IgLich { noun: string; adj: string; plain?: string; }
export const IG_LICH: IgLich[] = [
  { noun: 'der Mut', adj: 'mutig' }, { noun: 'der Witz', adj: 'witzig' },
  { noun: 'der Wind', adj: 'windig' }, { noun: 'der Durst', adj: 'durstig' },
  { noun: 'der Schmutz', adj: 'schmutzig' }, { noun: 'die Ruhe', adj: 'ruhig' },
  { noun: 'der Schatten', adj: 'schattig' }, { noun: 'die Sonne', adj: 'sonnig' },
  { noun: 'der Hunger', adj: 'hungrig' }, { noun: 'der Saft', adj: 'saftig' },
  { noun: 'die Vorsicht', adj: 'vorsichtig' }, { noun: 'die Neugier', adj: 'neugierig' },
  { noun: 'der Riese', adj: 'riesig' }, { noun: 'der Sand', adj: 'sandig' },
  { noun: 'das Eis', adj: 'eisig' }, { noun: 'der Fleiß', adj: 'fleißig' },
  { noun: 'die Lust', adj: 'lustig' }, { noun: 'das Gift', adj: 'giftig' },
  { noun: 'das Glück', adj: 'glücklich' }, { noun: 'der Friede', adj: 'friedlich' },
  { noun: 'die Jugend', adj: 'jugendlich' }, { noun: 'der Schreck', adj: 'schrecklich' },
  { noun: 'der Freund', adj: 'freundlich' }, { noun: 'der Sommer', adj: 'sommerlich' },
  { noun: 'der Sport', adj: 'sportlich' }, { noun: 'das Gemüt', adj: 'gemütlich' },
  { noun: 'das Herz', adj: 'herzlich' }, { noun: 'das Kind', adj: 'kindlich' },
  { noun: 'das Fest', adj: 'festlich' }, { noun: 'die Ehre', adj: 'ehrlich' },
  { noun: 'der Tag', adj: 'täglich', plain: 'taglich' },
  { noun: 'die Natur', adj: 'natürlich', plain: 'naturlich' },
  { noun: 'die Gefahr', adj: 'gefährlich', plain: 'gefahrlich' },
  { noun: 'die Angst', adj: 'ängstlich', plain: 'angstlich' },
  { noun: 'der Nutzen', adj: 'nützlich', plain: 'nutzlich' },
  { noun: 'das Jahr', adj: 'jährlich', plain: 'jahrlich' },
  // aus dem Wortspeicher S. 35
  { noun: 'das Fett', adj: 'fettig' }, { noun: 'der Biss', adj: 'bissig' },
  { noun: 'die Trauer', adj: 'traurig' },
  { noun: 'der Fluss', adj: 'flüssig', plain: 'flussig' },
];
// S. 34 (Tabelle), S. 35 (Kirschbaum-Text und Wortspeicher)
export const HEFT_IG_LICH = new Set([
  'glücklich', 'mutig', 'schattig', 'witzig', 'windig', 'jugendlich', 'durstig', 'täglich', 'friedlich',
  'schrecklich', 'sonnig', 'schmutzig', 'gefährlich', 'freundlich', 'sommerlich', 'ruhig', 'natürlich',
  'hungrig', 'saftig', 'sportlich', 'ängstlich', 'vorsichtig', 'neugierig', 'riesig', 'gemütlich',
  'sandig', 'nützlich', 'fettig', 'bissig', 'traurig', 'flüssig',
]);
// Wortspeicher S. 35 als fertige Woerter: Hoert man am Ende "ich", schreibt
// man trotzdem -ig (schwierig) — oder eben -lich (glücklich).
export const SPELL_IG = ['schwierig', 'sonnig', 'flüssig', 'sandig', 'richtig', 'traurig', 'fettig', 'bissig', 'mutig', 'windig', 'hungrig', 'lustig'];
export const SPELL_LICH = ['nützlich', 'glücklich', 'ängstlich', 'freundlich', 'empfindlich', 'täglich', 'gemütlich', 'natürlich'];
export const HEFT_SPELL = new Set(['schwierig', 'sonnig', 'flüssig', 'sandig', 'richtig', 'traurig', 'fettig', 'bissig', 'nützlich', 'glücklich', 'ängstlich', 'freundlich', 'empfindlich']);

// ── Vergleichsstufen (S. 36/37) ──
export const COMPARE: [string, string, string][] = [
  ['groß', 'größer', 'am größten'], ['klein', 'kleiner', 'am kleinsten'],
  ['schnell', 'schneller', 'am schnellsten'], ['alt', 'älter', 'am ältesten'],
  ['jung', 'jünger', 'am jüngsten'], ['hoch', 'höher', 'am höchsten'],
  ['laut', 'lauter', 'am lautesten'], ['dick', 'dicker', 'am dicksten'],
  ['klug', 'klüger', 'am klügsten'], ['fröhlich', 'fröhlicher', 'am fröhlichsten'],
  ['hungrig', 'hungriger', 'am hungrigsten'], ['wichtig', 'wichtiger', 'am wichtigsten'],
  ['stark', 'stärker', 'am stärksten'], ['lang', 'länger', 'am längsten'],
  ['kurz', 'kürzer', 'am kürzesten'], ['warm', 'wärmer', 'am wärmsten'],
  ['kalt', 'kälter', 'am kältesten'], ['weit', 'weiter', 'am weitesten'],
  ['schwer', 'schwerer', 'am schwersten'], ['leicht', 'leichter', 'am leichtesten'],
  ['gut', 'besser', 'am besten'], ['viel', 'mehr', 'am meisten'],
  ['gern', 'lieber', 'am liebsten'],
];
// S. 36 (groß, laut, hoch, alt) und S. 37 (dick, klug, fröhlich, hungrig, wichtig, gut)
export const HEFT_COMPARE = new Set(['groß', 'laut', 'hoch', 'alt', 'dick', 'klug', 'fröhlich', 'hungrig', 'wichtig', 'gut']);
export const isHeftRow = (r: readonly [string, string, string]) => HEFT_COMPARE.has(r[0]);

// Falsche, aber naheliegende Formen — genau die Fehler, die Kinder machen
// (ohne Umlaut, doppelt gesteigert, "gut – guter").
export const WRONG_COMPARE: Record<string, [string, string]> = {
  groß: ['großer', 'am großten'], alt: ['alter', 'am altesten'], jung: ['junger', 'am jungsten'],
  hoch: ['hocher', 'am hochsten'], klug: ['kluger', 'am klugsten'], stark: ['starker', 'am starksten'],
  lang: ['langer', 'am langsten'], kurz: ['kurzer', 'am kurzesten'], warm: ['warmer', 'am warmsten'],
  kalt: ['kalter', 'am kaltesten'], gut: ['guter', 'am gutesten'], viel: ['vieler', 'am vielsten'],
  gern: ['gerner', 'am gernsten'],
};

// Wettkampfkarten (S. 37): wer springt/wirft weiter, wer laeuft schneller
export const EVENTS = [
  { name: 'Weitsprung', verb: 'springt', adj: 'weit', unit: 'm', higherWins: true, values: [2.4, 2.6, 2.7, 2.8, 2.9, 3.1] },
  { name: 'Weitwurf', verb: 'wirft', adj: 'weit', unit: 'm', higherWins: true, values: [12.5, 14.0, 15.1, 15.9, 18.3, 20.2] },
  { name: '50-m-Lauf', verb: 'läuft', adj: 'schnell', unit: 's', higherWins: false, values: [8, 9, 10, 11, 12] },
  // Hochsprung steht nur im MK-Tipp, die anderen drei auf den Wettkampfkarten
  { name: 'Hochsprung', verb: 'springt', adj: 'hoch', unit: 'm', higherWins: true, values: [0.8, 0.9, 1.0, 1.1, 1.2] },
] as const;

// ── Zusammengesetzte Adjektive (S. 39) ──
// Nomen + Adjektiv: so leicht wie eine Feder → federleicht. Die Teile stehen,
// wie man sie als Kaertchen sieht (Nomen gross), `join` ist das fertige Wort.
// `thing`: wozu das Wort im Satz passt ("Das Kissen ist federleicht.")
export interface Compound { parts: [string, string]; join: string; meaning: string; thing?: string; }
export const COMPOUND_ADJ: Compound[] = [
  { parts: ['Feder', 'leicht'], join: 'federleicht', thing: 'Das Kissen', meaning: 'so leicht wie eine Feder' },
  { parts: ['Stein', 'hart'], join: 'steinhart', thing: 'Das alte Brot', meaning: 'so hart wie ein Stein' },
  { parts: ['Gras', 'grün'], join: 'grasgrün', thing: 'Die Wiese', meaning: 'so grün wie Gras' },
  { parts: ['Zucker', 'süß'], join: 'zuckersüß', thing: 'Die Erdbeere', meaning: 'so süß wie Zucker' },
  { parts: ['Schnee', 'weiß'], join: 'schneeweiß', thing: 'Das Hemd', meaning: 'so weiß wie Schnee' },
  { parts: ['Spiegel', 'glatt'], join: 'spiegelglatt', thing: 'Der zugefrorene See', meaning: 'so glatt wie ein Spiegel' },
  { parts: ['Eis', 'kalt'], join: 'eiskalt', thing: 'Das Wasser im Meer', meaning: 'so kalt wie Eis' },
  { parts: ['Kugel', 'rund'], join: 'kugelrund', thing: 'Der Ball', meaning: 'so rund wie eine Kugel' },
  { parts: ['Blei', 'schwer'], join: 'bleischwer', thing: 'Der Koffer', meaning: 'so schwer wie Blei' },
  { parts: ['Butter', 'weich'], join: 'butterweich', thing: 'Der Teddy', meaning: 'so weich wie Butter' },
  { parts: ['Raben', 'schwarz'], join: 'rabenschwarz', thing: 'Die Nacht', meaning: 'so schwarz wie ein Rabe' },
  { parts: ['Blitz', 'schnell'], join: 'blitzschnell', thing: 'Der Gepard', meaning: 'so schnell wie ein Blitz' },
  { parts: ['Feuer', 'rot'], join: 'feuerrot', thing: 'Die Tomate', meaning: 'so rot wie Feuer' },
  { parts: ['Himmel', 'blau'], join: 'himmelblau', thing: 'Das Kleid', meaning: 'so blau wie der Himmel' },
  { parts: ['Honig', 'süß'], join: 'honigsüß', thing: 'Der Tee', meaning: 'so süß wie Honig' },
];
// S. 39: Bilder (Kugel, Stein, Gras, Feder, Zucker, Schnee, Spiegel, Eis) und Gegensatzpaare
export const HEFT_COMPOUNDS = new Set(['federleicht', 'steinhart', 'grasgrün', 'zuckersüß', 'schneeweiß', 'spiegelglatt', 'eiskalt', 'kugelrund', 'bleischwer', 'butterweich', 'rabenschwarz']);
// Verb + Adjektiv (S. 39 ③): vom Verb bleibt nur der Stamm (tropfen → tropf)
export const VERB_ADJ: Compound[] = [
  { parts: ['tropfen', 'nass'], join: 'tropfnass', meaning: 'so nass, dass es tropft' },
  { parts: ['schreiben', 'faul'], join: 'schreibfaul', meaning: 'zu faul zum Schreiben' },
  { parts: ['pflegen', 'leicht'], join: 'pflegeleicht', meaning: 'leicht zu pflegen' },
  { parts: ['blitzen', 'sauber'], join: 'blitzsauber', meaning: 'so sauber, dass es blitzt' },
  { parts: ['kuscheln', 'weich'], join: 'kuschelweich', meaning: 'so weich, dass man damit kuscheln will' },
];
// Gegensatzpaare aus zusammengesetzten Adjektiven (S. 39 ②)
export const COMPOUND_OPPOSITES: [string, string][] = [
  ['staubtrocken', 'regennass'], ['stockdunkel', 'taghell'], ['todkrank', 'kerngesund'],
  ['nagelneu', 'steinalt'], ['schneeweiß', 'rabenschwarz'], ['steinhart', 'butterweich'],
  ['federleicht', 'bleischwer'],
];
// Zusammengesetzte Nomen aus Adjektiv + Nomen (S. 40): Buntspecht = bunt + Specht
export const COMPOUND_NOUNS: { word: string; adj: string; noun: string; g: Genus; emoji: string }[] = [
  { word: 'Buntspecht', adj: 'bunt', noun: 'Specht', g: 'm', emoji: '🐦' },
  { word: 'Wildschwein', adj: 'wild', noun: 'Schwein', g: 'n', emoji: '🐗' },
  { word: 'Spitzmaus', adj: 'spitz', noun: 'Maus', g: 'f', emoji: '🐭' },
  { word: 'Blaumeise', adj: 'blau', noun: 'Meise', g: 'f', emoji: '🐦' },
  { word: 'Graureiher', adj: 'grau', noun: 'Reiher', g: 'm', emoji: '🪿' },
  { word: 'Braunbär', adj: 'braun', noun: 'Bär', g: 'm', emoji: '🐻' },
  { word: 'Grünspecht', adj: 'grün', noun: 'Specht', g: 'm', emoji: '🐦' },
  { word: 'Rothirsch', adj: 'rot', noun: 'Hirsch', g: 'm', emoji: '🦌' },
  // Ergaenzungen
  { word: 'Schwarzbrot', adj: 'schwarz', noun: 'Brot', g: 'n', emoji: '🍞' },
  { word: 'Kleinstadt', adj: 'klein', noun: 'Stadt', g: 'f', emoji: '🏘️' },
];
export const HEFT_NOUNS = new Set(['Buntspecht', 'Wildschwein', 'Spitzmaus', 'Blaumeise', 'Graureiher', 'Braunbär', 'Grünspecht', 'Rothirsch']);

// ── Die Sage von der Burg Reußenstein (S. 40 ②) ──
// Nacherzaehlt, mit den zusammengesetzten Woertern aus dem Heft. [N:…] ist
// ein zusammengesetztes Nomen, [A:…] ein zusammengesetztes Adjektiv.
export const SAGE = {
  title: 'Die Sage von der Burg Reußenstein',
  text: 'Der [A:baumlange] Riese Heim wollte eine Burg bauen. Mit [A:ohrenbetäubender] Stimme rief er ins Tal: '
    + '„Wer von euch [N:Menschenzwergen] hilft mir?“ Viele [N:Handwerker] kamen, denn der [A:steinreiche] Riese '
    + 'versprach guten Lohn. Bald stand auf dem [N:Felsgestein] eine [A:riesengroße] Burg. Nur am [N:Klappfenster] '
    + 'im [A:haushohen] [N:Aussichtsturm] fehlte noch ein Nagel. Ein [A:todesmutiger] Bursche wagte es und schlug '
    + 'den [N:Eisennagel] ein. Der [A:großzügige] Riese beschenkte ihn reichlich.',
};
