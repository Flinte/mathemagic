// Prueft alle Deutsch-Aufgaben: jede Loesung steht in der Auswahl, keine
// Doppelten, nichts "undefined". Aufruf: npm run check:deutsch
import { DEUTSCH_TASKS, TEST_PLAN } from '../src/deutsch/tasks';

let problems = 0;
const bad = (g: string, m: string, t: unknown) => { problems++; if (problems < 40) console.log('PROBLEM', g, m, JSON.stringify(t).slice(0, 300)); };
for (const [game, gens] of Object.entries(DEUTSCH_TASKS)) {
  for (const gen of gens) for (let i = 0; i < 400; i++) {
    const t = gen();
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
    if (t.pairs) { if (new Set(t.pairs.left).size !== t.pairs.left.length || new Set(t.pairs.right).size !== t.pairs.right.length) bad(game, 'dupe pair', t); }
    if (t.sort) { if (new Set(t.sort.items.map(x => x.word)).size !== t.sort.items.length) bad(game, 'dupe sort', t); }
    if (t.build) { if (!t.build.answer.every(a => t.build!.tiles.includes(a)) || new Set(t.build.tiles).size !== t.build.tiles.length) bad(game, 'build tiles', t); }
  }
}
for (const g of TEST_PLAN) g();
console.log('problems', problems);
if (problems) process.exit(1);
