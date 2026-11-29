import { useEffect, useState } from 'react';
import { GAMES, isPlayable, type Category } from './games';
import { TOWNS, townOf, type TownId } from './towns';
import { DEUTSCH_GAMES, type DeutschId } from '../deutsch/games';
import { islandById, islandOf, type IslandId } from '../deutsch/islands';

// Jede Ansicht hat eine eigene Adresse (#/dorf/mal, #/spiel/plus, …). Dadurch
// fuehrt die Zurueck-Taste von Handy und Browser eine Ebene hoeher statt aus
// dem Spiel hinaus, und ein Neuladen bleibt, wo man war.
// Ganz oben liegt der Schulhof der Panda-Klasse (Startseite mit Tafel und
// Faechern). Rechenland ist seit dem Deutsch-Bereich nur noch ein Fach darunter:
// die Karte heisst jetzt #/mathe, alle Adressen darin sind unveraendert.
export type Route =
  | { screen: 'home' }
  | { screen: 'deutsch' }
  | { screen: 'dgame'; game: DeutschId }
  | { screen: 'dzettel' }
  | { screen: 'dinsel'; island: IslandId }
  | { screen: 'world' }
  | { screen: 'school' }
  | { screen: 'town'; town: TownId }
  | { screen: 'game'; game: Category };

const toHash = (r: Route) =>
  r.screen === 'home' ? '#/'
  : r.screen === 'deutsch' ? '#/deutsch'
  : r.screen === 'dgame' ? `#/deutsch/${r.game}`
  : r.screen === 'dzettel' ? '#/arbeit/deutsch'
  : r.screen === 'dinsel' ? `#/deutsch/insel/${r.island}`
  : r.screen === 'world' ? '#/mathe'
  : r.screen === 'school' ? '#/schule'
  : r.screen === 'town' ? `#/dorf/${r.town}`
  : `#/spiel/${r.game}`;

const parse = (hash: string): Route => {
  const [kind, id, sub] = hash.replace(/^#\/?/, '').split('/');
  if (kind === 'mathe') return { screen: 'world' };
  if (kind === 'arbeit') return id === 'mathe' ? { screen: 'school' } : { screen: 'dzettel' };
  if (kind === 'deutsch' && id === 'insel' && islandById(sub)) return { screen: 'dinsel', island: sub as IslandId };
  if (kind === 'deutsch') return id && id in DEUTSCH_GAMES ? { screen: 'dgame', game: id as DeutschId } : { screen: 'deutsch' };
  if (kind === 'schule') return { screen: 'school' };
  if (kind === 'dorf' && TOWNS.some(t => t.id === id)) return { screen: 'town', town: id as TownId };
  if (kind === 'spiel' && id in GAMES && isPlayable(id as Category)) return { screen: 'game', game: id as Category };
  return { screen: 'home' };
};

// Wohin "zurueck" fuehrt, wenn es keinen eigenen Verlauf gibt — etwa nach dem
// Oeffnen eines Lesezeichens direkt auf ein Spiel.
const parentOf = (r: Route): Route => {
  if (r.screen === 'game') {
    if (r.game === 'probearbeit') return { screen: 'school' };
    const town = townOf(r.game);
    return town ? { screen: 'town', town: town.id } : { screen: 'world' };
  }
  if (r.screen === 'dgame') { const i = islandOf(r.game); return i ? { screen: 'dinsel', island: i.id } : { screen: 'deutsch' }; }
  if (r.screen === 'dinsel') return { screen: 'deutsch' };
  if (r.screen === 'school' || r.screen === 'town') return { screen: 'world' };
  return { screen: 'home' };
};

// Wie tief man innerhalb der App navigiert hat. Steht im History-Eintrag, damit
// "zurueck" nur dann history.back() nutzt, wenn davor auch eine App-Seite liegt.
const depth = (): number => (window.history.state as { depth?: number } | null)?.depth ?? 0;

// Von ueberall direkt zur Startseite (kleiner 🏠-Knopf). Laeuft ueber den
// Verlauf wie jede andere Navigation, damit "zurueck" danach stimmt.
export const goHome = () => {
  window.history.pushState({ depth: depth() + 1 }, '', '#/');
  window.dispatchEvent(new PopStateEvent('popstate'));
};

export const useRoute = () => {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    const onPop = () => setRoute(parse(window.location.hash));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const go = (r: Route) => {
    window.history.pushState({ depth: depth() + 1 }, '', toHash(r));
    setRoute(r);
  };

  const back = () => {
    if (depth() > 0) { window.history.back(); return; }
    const p = parentOf(route);
    window.history.replaceState({ depth: 0 }, '', toHash(p));
    setRoute(p);
  };

  return { route, go, back };
};
