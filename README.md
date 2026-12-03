# Strichheld

Ein 2D-Stickman-Platformer für den Browser, gebaut mit Vite 8.4.1. GitHub Actions erstellt und veröffentlicht die Seite automatisch mit GitHub Pages.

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

Es gibt sechs Welten mit jeweils zehn Leveln. In jeder Welt schaltest du Level nacheinander durch das Abschließen des vorherigen frei. Für die nächste Welt brauchst du mindestens 50 Sterne aus der vorherigen Welt. Bestleistungen und Freischaltungen bleiben im Browser gespeichert. Beim Erreichen der Zielflagge blendet das Spiel kurz schwarz und kehrt danach zur Levelauswahl zurück.

## Steuerung

- **← / →** oder **A / D**: laufen
- **Leertaste / ↑ / W**: springen, mit Doppelsprung
- **P / Esc**: Pause
- Auf Mobilgeräten die eingeblendeten Pfeiltasten verwenden

Die Figur bleibt in der Bildschirmmitte, während sich die Umgebung mitbewegt. Die Laufbewegung beschleunigt und bremst weich; Sterne, Checkpoints, Hindernisse und der Ton ergänzen den Levelablauf.
