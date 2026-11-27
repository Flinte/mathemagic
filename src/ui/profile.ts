// Der Vorname des Kindes — nur auf diesem Geraet, fuer "Hallo Lena!" und die
// Namenszeile der Probearbeit. Kein Konto, nichts verlaesst das Geraet.
const KEY = 'panda-name';

export const getName = (): string => {
  try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; }
};

export const setName = (name: string) => {
  try {
    const n = name.trim().slice(0, 20);
    if (n) localStorage.setItem(KEY, n); else localStorage.removeItem(KEY);
  } catch { /* privater Modus */ }
};
