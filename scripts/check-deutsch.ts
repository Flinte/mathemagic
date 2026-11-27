// Prueft alle Deutsch-Aufgaben: jede Loesung steht in der Auswahl, keine
// Doppelten, nichts "undefined" — einmal normal, einmal mit "Nur Heft-Wörter".
// Aufruf: npm run check:deutsch
import { DEUTSCH_TASKS, TEST_PLAN } from '../src/deutsch/tasks';
import { setHeftOnly } from '../src/deutsch/heft';
import { ALL_WORDS } from '../src/deutsch/lernwoerter';

let problems = 0;
const bad = (g: string, m: string, t: unknown) => { problems++; if (problems < 40) console.log('PROBLEM', g, m, JSON.stringify(t).slice(0, 300)); };

const run = (label: string) => {
  const ids = new Map<string, number>();
  for (const [game, gens] of Object.entries(DEUTSCH_TASKS)) {
    for (const gen of gens) for (let i = 0; i < 400; i++) {
      const t = gen();
      ids.set(game, (ids.get(game) ?? 0) + 1);
      const js = JSON.stringify(t);
      if (/undefined|NaN|null/.test(js)) bad(game, 'undefined', t);
      const check = (opts: string[], ans: string) => {
        if (!opts.includes(ans)) bad(game, 'answer missing', t);
        if (new Set(opts).size !== opts.length) bad(game, 'dupe option', t);
        if (opts.length < 2) bad(game, 'too few options', t);
      };
      if (t.gap) check(t.gap.options, t.gap.answer);
      if (t.choice) check(t.choice.options, t.choice.answer);
      if (t.story) t.story.parts.forEach(p => typeof p !== 'string' && check(p.options, p.answer));
      if (t.pairs && (new Set(t.pairs.left).size !== t.pairs.left.length || new Set(t.pairs.right).size !== t.pairs.right.length)) bad(game, 'dupe pair', t);
      if (t.pairs && t.pairs.left.length < 3) bad(game, 'too few pairs', t);
      if (t.sort && new Set(t.sort.items.map(x => x.word)).size !== t.sort.items.length) bad(game, 'dupe sort', t);
      if (t.build && (!t.build.answer.every(a => t.build!.tiles.includes(a)) || new Set(t.build.tiles).size !== t.build.tiles.length)) bad(game, 'build tiles', t);
      if (t.mark && t.mark.tokens.filter(x => x.target).length < 4) bad(game, 'mark targets', t);
    }
  }
  for (const g of TEST_PLAN) g();
  console.log(label, 'ok');
};

// Lernwoerter: kein Wort doppelt, Nomen gross mit Begleiter, sonst klein,
// nur Buchstaben, die es auf der Buchstaben-Tastatur gibt
const seen = new Set<string>();
for (const w of ALL_WORDS) {
  if (seen.has(w.w)) bad('lernwoerter', 'doppelt', w.w);
  seen.add(w.w);
  if (!/^[a-zäöüßA-ZÄÖÜ]+$/.test(w.w)) bad('lernwoerter', 'zeichen', w.w);
  const big = w.w[0] !== w.w[0].toLowerCase();
  if (!!w.art !== big) bad('lernwoerter', 'gross/klein passt nicht zum Begleiter', w.w);
}
console.log('lernwoerter', ALL_WORDS.length);

run('gemischt');
setHeftOnly(true);
run('nur Heft');
setHeftOnly(false);
console.log('problems', problems);
if (problems) process.exit(1);
