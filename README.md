# Stickman2DPlatformer

Ein herausfordernder 2D-Stickman-Platformer für den Browser, gebaut mit Vite 8.4.1. GitHub Actions erstellt und veröffentlicht die Seite automatisch mit GitHub Pages.

## Lokal starten

Node.js 24 installieren und im Projektordner ausführen:

```sh
npm install
npm run dev
```

Für einen Produktionsbuild: `npm run build`. Die fertige Seite liegt anschließend in `dist/`.

## GitHub Pages

1. Den Inhalt dieses Ordners als Repository-Inhalt nach GitHub pushen.
2. In **Settings → Pages** die Quelle **GitHub Actions** auswählen.
3. Bei Pushes auf `main` wird das Spiel automatisch gebaut und veröffentlicht. Ein Start ist auch manuell über **Actions → Deploy to GitHub Pages → Run workflow** möglich.

## Welten und Level

Es gibt sechs Welten mit jeweils zehn Leveln. Bei jedem Versuch wird die Karte neu aufgebaut: zwölf Streckenformen erzeugen unter anderem lange Anstiege, Abstiege, tiefe Täler, hohe Bögen, Zickzackpfade, Terrassen und Wellen. Plattformen wechseln in Höhe und Position; Hindernisse können auf Boden- und Schwebeplattformen stehen. Abstände und Plattformbreiten variieren zusätzlich und steigen im Anspruch über Level und Welten hinweg. Sprünge sind niedriger gehalten, damit die Wege präziser werden. Alle zehn Sterne liegen auf erreichbaren Hauptplattformen. Die Untergrenze stoppt Abstürze direkt unter dem Boden. Es gibt keine Checkpoints: Bei einem Absturz beginnt der Lauf wieder am Start, bis die Leben aufgebraucht sind. Der Versuchs-Zähler zeigt, wie oft du ein Level neu gestartet hast. In jeder Welt schaltest du Level nacheinander durch das Abschließen des vorherigen frei. Für die nächste Welt brauchst du mindestens 50 Sterne aus der vorherigen Welt. Bestleistungen und Freischaltungen bleiben im Browser gespeichert. Beim Erreichen der Zielflagge blendet das Spiel kurz schwarz und kehrt danach zur Levelauswahl zurück.

## Steuerung

- **← / →** oder **A / D**: laufen
- **Leertaste / ↑ / W**: springen, mit Doppelsprung
- **P / Esc**: Pause
- Auf Mobilgeräten erscheinen die eingeblendeten Touch-Tasten nur während des Spielens

Die Figur bleibt in der Bildschirmmitte, während sich die Umgebung mitbewegt. Die Laufbewegung beschleunigt und bremst weich; Sterne, Hindernisse und der Ton ergänzen den Levelablauf.
