import { House } from 'lucide-react';
import { goHome } from '../world/route';

// Kleiner Knopf neben "Zurueck": direkt zur Startseite von Pandastadt.
// Es gibt bewusst kein dauerhaft sichtbares Menue.
export const HomeButton = () => (
  <button className="back-button-small home-btn" onClick={goHome} aria-label="Zur Startseite" title="Startseite">
    <House size={18} />
  </button>
);
