import { pick } from '../games/shared';

// Lernwoerter fuer den Diktat-Turm — ein eigener Grundwortschatz.
//
// Eine reine Haeufigkeitsliste hilft hier nicht (ganz oben stehen "der, die,
// und, sein"). Grundschulen ueben stattdessen haeufige Alltagswoerter,
// sortiert nach Rechtschreib-Besonderheiten. So ist diese Liste aufgebaut:
// jede Gruppe hat eine Regel, die der Panda als Tipp sagt.
// Zusammengestellt nach dem Muster der Grundwortschaetze fuer Klasse 3/4,
// keine amtliche Liste. Lernwoerter aus der Schule koennen jederzeit dazu.

export interface Word { w: string; art?: 'der' | 'die' | 'das'; emoji?: string; }
export interface Group { id: string; name: string; rule: string; words: Word[]; }

const N = (art: 'der' | 'die' | 'das', w: string, emoji?: string): Word => ({ w, art, emoji });
const W = (...ws: string[]): Word[] => ws.map(w => ({ w }));

export const GROUPS: Group[] = [
  {
    id: 'ie', name: 'ie', rule: 'Hörst du ein langes i? Meistens schreibt man ie: Tier, spielen.',
    words: [N('das', 'Tier', '🐾'), N('der', 'Brief', '✉️'), N('die', 'Wiese', '🌼'), N('der', 'Spiegel', '🪞'),
      N('der', 'Riese'), N('das', 'Papier', '📄'), N('die', 'Ziege', '🐐'), N('die', 'Biene', '🐝'), N('der', 'Dieb'),
      ...W('spielen', 'fliegen', 'liegen', 'wieder', 'lieb', 'tief', 'niemand', 'schieben')],
  },
  {
    id: 'ck', name: 'ck', rule: 'Nach einem kurzen Selbstlaut schreibt man ck, nie kk: Jacke, dick.',
    words: [N('die', 'Decke'), N('die', 'Ecke'), N('die', 'Jacke', '🧥'), N('der', 'Zucker'), N('die', 'Brücke', '🌉'),
      N('der', 'Rock'), N('die', 'Schnecke', '🐌'), N('die', 'Socke', '🧦'), N('das', 'Glück', '🍀'), N('das', 'Stück'),
      ...W('backen', 'packen', 'wecken', 'dick', 'zurück', 'lecker')],
  },
  {
    id: 'tz', name: 'tz', rule: 'Nach einem kurzen Selbstlaut schreibt man tz, nie zz: Katze, sitzen.',
    words: [N('die', 'Katze', '🐱'), N('die', 'Mütze', '🧢'), N('die', 'Pfütze'), N('der', 'Platz'), N('der', 'Blitz', '⚡'),
      N('der', 'Witz'), N('der', 'Schatz', '💰'), N('der', 'Satz'), N('die', 'Hitze'),
      ...W('sitzen', 'putzen', 'setzen', 'jetzt', 'spitz', 'schmutzig')],
  },
  {
    id: 'doppel', name: 'Doppelte Mitlaute', rule: 'Nach einem kurzen Selbstlaut kommt oft ein doppelter Mitlaut. Sprich in Silben: Son-ne, Tas-se.',
    words: [N('die', 'Sonne', '☀️'), N('die', 'Mutter'), N('die', 'Puppe', '🪆'), N('der', 'Teller', '🍽️'), N('das', 'Schiff', '🚢'),
      N('der', 'Ball', '⚽'), N('das', 'Bett', '🛏️'), N('der', 'Himmel'), N('das', 'Wasser', '💧'), N('die', 'Tasse', '☕'),
      N('die', 'Klasse'), N('der', 'Hammer', '🔨'), N('der', 'Kamm'),
      ...W('kommen', 'schwimmen', 'rennen', 'essen', 'alle', 'immer')],
  },
  {
    id: 'h', name: 'Dehnungs-h', rule: 'Das h zeigt hier, dass der Selbstlaut lang ist. Man hört es nicht — diese Wörter muss man sich merken.',
    words: [N('die', 'Uhr', '⌚'), N('die', 'Zahl', '🔢'), N('die', 'Bahn', '🚆'), N('das', 'Huhn', '🐔'), N('die', 'Kuh', '🐄'),
      N('der', 'Schuh', '👟'), N('das', 'Jahr'), N('der', 'Zahn', '🦷'), N('der', 'Stuhl', '🪑'), N('das', 'Ohr', '👂'),
      N('der', 'Sohn'), N('der', 'Lehrer'),
      ...W('fahren', 'wohnen', 'nehmen', 'ohne', 'sehr', 'mehr', 'früh')],
  },
  {
    id: 'ss', name: 'ß', rule: 'Nach einem langen Selbstlaut oder nach ei, au, eu schreibt man ß: Fuß, heiß, draußen.',
    words: [N('der', 'Fuß', '🦶'), N('die', 'Straße', '🛣️'), N('der', 'Gruß'), N('der', 'Spaß'), N('der', 'Strauß', '💐'),
      N('das', 'Floß'), N('die', 'Soße'),
      ...W('groß', 'heiß', 'weiß', 'süß', 'draußen', 'fleißig', 'beißen', 'gießen')],
  },
  {
    id: 'aeu', name: 'äu oder eu', rule: 'Gibt es ein verwandtes Wort mit au (Baum → Bäume)? Dann schreibt man äu, sonst eu.',
    words: [N('die', 'Bäume', '🌳'), N('die', 'Häuser', '🏘️'), N('die', 'Mäuse', '🐭'), N('der', 'Freund'), N('das', 'Feuer', '🔥'),
      N('die', 'Eule', '🦉'), N('die', 'Leute'),
      ...W('träumen', 'läuten', 'heute', 'neu', 'teuer')],
  },
  {
    id: 'ae', name: 'ä oder e', rule: 'Gibt es ein verwandtes Wort mit a (Apfel → Äpfel, kalt → kälter)? Dann schreibt man ä.',
    words: [N('die', 'Äpfel', '🍎'), N('die', 'Bälle'), N('die', 'Hände', '🙌'), N('das', 'Mädchen', '👧'), N('der', 'Käse', '🧀'),
      N('der', 'Bär', '🐻'), N('die', 'Träne'), N('die', 'Gärten'),
      ...W('fährt', 'kälter', 'länger', 'schläft')],
  },
  {
    id: 'spst', name: 'sp und st', rule: 'Am Wortanfang spricht man schp und scht, schreibt aber sp und st: Spinne, Stein.',
    words: [N('der', 'Sport'), N('die', 'Spinne', '🕷️'), N('der', 'Stein', '🪨'), N('der', 'Stern', '⭐'), N('die', 'Stadt', '🏙️'),
      N('der', 'Strand', '🏖️'), N('der', 'Stift', '✏️'), N('das', 'Spiel', '🎲'),
      ...W('springen', 'sprechen', 'stark', 'still', 'stellen')],
  },
  {
    id: 'v', name: 'v', rule: 'Man spricht f, schreibt aber v. Das sind Merkwörter: Vater, Vogel, viel.',
    words: [N('der', 'Vater'), N('der', 'Vogel', '🐦'), N('die', 'Vase', '🏺'), N('die', 'Vorsicht'), N('das', 'Klavier', '🎹'),
      ...W('viel', 'vier', 'voll', 'von', 'vor', 'vergessen')],
  },
  {
    id: 'auslaut', name: 'd/t, g/k, b/p am Ende', rule: 'Am Wortende klingt d wie t, g wie k, b wie p. Verlängere das Wort: Hund → Hunde, Tag → Tage.',
    words: [N('der', 'Hund', '🐶'), N('der', 'Wald', '🌲'), N('das', 'Kind', '🧒'), N('das', 'Bild', '🖼️'), N('der', 'Tag'),
      N('der', 'Berg', '⛰️'), N('der', 'Zug', '🚂'), N('der', 'Weg'), N('der', 'Korb', '🧺'), N('der', 'Sand'),
      N('das', 'Rad', '🚲'),
      ...W('gelb', 'rund', 'klug', 'halb')],
  },
];

export const ALL_WORDS = GROUPS.flatMap(g => g.words.map(w => ({ ...w, group: g })));

// Erst eine Gruppe, dann ein Wort — so kommen kleine Gruppen nicht zu kurz.
export const pickWord = () => {
  const group = pick(GROUPS);
  const w = pick(group.words);
  return { word: w.w, art: w.art, emoji: w.emoji, group };
};

export const groupOf = (id: string) => GROUPS.find(g => g.id === id)!;
