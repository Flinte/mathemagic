# Pandastadt 🐼 — Lernakademie der Panda-Klasse 3b

Eine Lern-App für die Grundschule mit zwei Fächern. Auf der **Startseite** begrüßt der
Klassen-Panda das Kind mit Namen. Für jede angekündigte Arbeit gibt es eine kleine
Kreidetafel mit den drei schwächsten Themen (Karte → Lernzettel, Thema → direkt ins
Spiel), darunter die Fächer. Ein festes Menü gibt es nicht; jede andere Seite hat oben
links ← (eine Ebene zurück) und 🏠 (Startseite).

- **Mathe — Zahlenland** (`#/mathe`), siehe unten; Lernzettel: `#/schule`
- **Deutsch — Wortinseln** (`#/deutsch`): dasselbe Prinzip wie das Zahlenland, aber Inseln
  im Meer — je Lernportion eine Insel (`src/deutsch/islands.ts`, Karte in `seaLayout.ts`):
  Verben-Insel (Heft S. 26–30), Adjektiv-Insel (S. 31–40), Schreib-Insel (Diktat-Turm).
  Insel antippen → Häuser der Insel (`#/deutsch/insel/<id>`). Lernzettel mit Probearbeit:
  `#/arbeit/deutsch`. Alles wird angetippt, die Handy-Tastatur bleibt zu.

## Panda-Rechenland

Ein Rechenspiel für die Grundschule. Auf der Landkarte liegen erhöht kleine
Siedlungen, durch Wege verbunden — Plus-Minus-Hof, Mal-Dorf, Teil-Dorf,
Tausender-Stadt, Marktplatz, Rätsel-Berg und in der Mitte die Schule.
In jeder Siedlung steht für jede Aufgabenart ein Haus. In der Schule liegt der
Lernzettel der nächsten Klassenarbeit; jedes Thema darauf führt direkt zur passenden
Übung. Für gelöste Aufgaben gibt es Sticker, und mit genug Stickern ziehen nach und
nach Tiere auf die Inseln.

Läuft komplett im Browser. Kein Server, kein Konto, keine Datensammlung — der
Spielstand liegt im `localStorage` des jeweiligen Geräts.

## Entwicklung

```bash
npm install
npm run dev      # Entwicklungsserver
npm run build    # Produktionsbuild nach dist/
npm run lint
```

## Veröffentlichen

Jeder Push auf `main` baut die App und veröffentlicht sie über GitHub Actions auf
GitHub Pages (siehe `.github/workflows/deploy.yml`). Der Basispfad `/mathemagic/`
in `vite.config.ts` muss zum Repository-Namen passen.

## Technik

React 19, TypeScript, Vite.

- `src/App.tsx` — die Spiele und das Umschalten zwischen den Ansichten
- `src/world/` — Karte, Siedlungen, Schule: `games.ts` (alle Spiele), `towns.ts`
  (Inseln als Text-Gitter), `exams.ts` (Lernzettel der Klassenarbeiten), `route.ts`
  (Adressen wie `#/dorf/mal`, damit die Zurück-Taste funktioniert)
- `src/iso/` — zeichnet isometrische Szenen aus Kacheln
- `src/index.css` — Styling

- `src/home/` — Schulhof (Startseite mit Tafel und Fächern)
- `src/deutsch/` — Wörterwald: `verben.ts` und `adjektive.ts` (Wortlisten,
  Konjugation), `tasks.ts` (alle Aufgaben), `lernzettel.ts` (Themen und Termin der
  Deutscharbeit), `DeutschCard.tsx` (Antippen: Lücke, Auswahl, Geschichte, Paare,
  Sortieren, Wörter bauen)

Eine neue Mathearbeit: Eintrag oben in `src/world/exams.ts` ergänzen.
Termin der Deutscharbeit: `date` in `src/deutsch/lernzettel.ts` setzen.
Wörter von den Heftseiten sind markiert (`heft` bzw. die `HEFT_…`-Mengen) und kommen
dreimal so oft dran wie Ergänzungen; im Wörterwald schaltet „Nur Wörter aus dem Heft“
die Ergänzungen ganz ab (`src/deutsch/heft.ts`).
Nach Änderungen an den Deutsch-Wörtern: `npm run check:deutsch` (prüft, dass jede
Lösung in der Auswahl steht und es keine doppelten Antworten gibt).

**Diktat-Turm** (`src/deutsch/lernwoerter.ts`): eigener Grundwortschatz in Gruppen nach
Rechtschreib-Besonderheiten (ie, ck, tz, ß …). Der Panda diktiert über die Sprachausgabe des
Geräts (`speech.ts`), ohne deutsche Stimme blitzt das Wort stattdessen kurz auf. Geschrieben
wird auf einer eigenen Buchstaben-Tastatur.

**Fehler-Kiste** (`store.ts`): Was beim ersten Versuch nicht klappt, kommt nach zwei anderen
Aufgaben und am nächsten Tag noch einmal; nach zwei richtigen Wiederholungen ist es raus.

**Als App installierbar** (Tablet/Handy): `public/manifest.webmanifest`, Symbole in
`public/icons/`, Offline-Betrieb über `public/sw.js` (nur im Build aktiv). Bei einer
Umbenennung des Repos passt sich das an, weil alle Pfade relativ sind.

Spielstände liegen getrennt im `localStorage`: `mathemagic-save` (Mathe),
`panda-deutsch` (Deutsch), `panda-name` (Vorname).

## Grafik

Die Inseln sind aus [Kenney Sketch Town](https://kenney.nl) gebaut (CC0, siehe
`src/assets/sketchtown/License.txt`). Danke, Kenney!
