// Der Panda spricht: die Sprachausgabe des Browsers (Web Speech API). Kein
// Internetdienst, keine Kosten — Tablets und Handys bringen deutsche Stimmen
// mit. Fehlt eine deutsche Stimme, diktiert der Turm nicht, sondern zeigt
// das Wort kurz an (Blitzlesen).

let voice: SpeechSynthesisVoice | null = null;
const listeners = new Set<() => void>();

const findVoice = () => {
  if (typeof speechSynthesis === 'undefined') return;
  const vs = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('de'));
  // Lokale Stimmen zuerst (funktionieren offline), Deutschland vor Oesterreich/Schweiz
  voice = vs.find(v => v.localService && v.lang === 'de-DE') ?? vs.find(v => v.lang === 'de-DE') ?? vs[0] ?? null;
  listeners.forEach(f => f());
};
if (typeof speechSynthesis !== 'undefined') {
  findVoice();
  speechSynthesis.addEventListener?.('voiceschanged', findVoice);
}

export const canSpeak = () => voice !== null;
export const onVoices = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export const speak = (text: string) => {
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.8;   // langsam und deutlich, wie beim Diktat
  speechSynthesis.speak(u);
};

// Hoeren oder Lesen — das Kind (bzw. die Eltern) waehlen; gilt fuer das Geraet
const KEY = 'panda-diktat-modus';
export type Mode = 'hoeren' | 'lesen';
export const getMode = (): Mode => {
  try { return localStorage.getItem(KEY) === 'lesen' ? 'lesen' : 'hoeren'; } catch { return 'hoeren'; }
};
export const setMode = (m: Mode) => { try { localStorage.setItem(KEY, m); } catch { /* privater Modus */ } };
