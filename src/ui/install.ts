// "Als App installieren": Chrome/Android melden die Moeglichkeit ueber ein
// Ereignis, das frueh abgefangen werden muss (darum wird diese Datei schon in
// main.tsx geladen). iPad/iPhone kennen das nicht — dort zeigt die
// Startseite stattdessen den Weg ueber "Teilen → Zum Home-Bildschirm".

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }>; }

let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferred = e as InstallEvent;
  listeners.forEach(f => f());
});
window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach(f => f()); });

export const canInstall = () => deferred !== null;
export const onInstallChange = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const install = async () => {
  if (!deferred) return;
  await deferred.prompt();
  await deferred.userChoice;
  deferred = null;
  listeners.forEach(f => f());
};

// Laeuft die App schon installiert (ohne Browserleiste)?
export const isInstalled = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;

// iPad meldet sich als Mac — darum zusaetzlich auf Touch pruefen
export const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
