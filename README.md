# Coach

Coach ist eine persönliche App für iPhone, iPad und Browser: Rezeptbuch, Kalorientracker, Trainingsplan und Auswertung. Jedes Rezept hat Zutaten mit Portionsrechner, Nährwerte und abhakbare Schritte. Dazu gibt es Suche, Filter und Favoriten. Die App funktioniert offline, braucht kein Konto und sendet keine Daten.

## Aufbau

```
www/                  Die App selbst (läuft so, wie sie ist, ohne Build-Schritt)
  index.html          Startseite
  styles.css          Aussehen
  app.js              Logik und Illustrationen
  gate.js             Einladungscode-Abfrage, entschlüsselt die Rezepte
  tracker.js          Kalorientracker (Tagesübersicht, Ziele, Hinzufügen, Online-Suche)
  training.js         Trainingsplan (Trainingstage, Übungsliste, Sätze mit Gewicht/Wdh., Verlauf)
  analyse.js          Auswertung mit Diagrammen (Ernährung, Training) und Datensicherung
  data/lebensmittel.js Lebensmittelliste für den Tracker (Durchschnittswerte pro 100 g/ml)
  data/rezepte.enc.js Rezepte, verschlüsselt mit dem Einladungscode
  fonts/              Schriften lokal (Fraunces, Figtree, SIL OFL 1.1), kein Google-Server
  icons/              App-Icons 32 bis 1024 px
  manifest.json       Web-App-Manifest (Home-Bildschirm)
  sw.js               Service Worker (offline). Nach Änderungen VERSION erhöhen!
  datenschutz.html    Datenschutzerklärung (Vorlage, Angaben noch eintragen)
  impressum.html      Impressum (Vorlage, Angaben noch eintragen)
logo/coach-icon.svg   Vorlage des App-Icons (Trillerpfeife mit C), daraus sind alle PNG-Größen erzeugt
rezepte/rezepte.js    ALLE REZEPTE im Klartext (NICHT im Git, liegt nur im Projektordner)
scripts/verschluesseln.mjs  Verschlüsselt die Rezepte mit dem Code
ios/                  Xcode-Projekt (Capacitor 9, Swift Package Manager)
capacitor.config.json App-ID und Name für iOS
```

## Ein neues Rezept ergänzen

1. In `rezepte/rezepte.js` einen Eintrag nach dem Muster der anderen anlegen (Felder stehen oben in der Datei).
2. `node scripts/verschluesseln.mjs "EINLADUNGSCODE"` ausführen (Node 22 oder neuer).
3. In `www/sw.js` die `VERSION` erhöhen, damit installierte Apps die neue Fassung laden.
4. Für die iOS-App danach `npm run ios:sync` ausführen.

## Zugang nur mit Einladungscode

Die Rezepte sind mit dem Einladungscode verschlüsselt (AES-GCM, Schlüssel per PBKDF2). Ohne Code sieht man nur die Eingabeseite, auch wenn jemand den Code der App auf GitHub liest. Wer den Code hat, gibt ihn einmal ein, danach merkt sich das Gerät ihn.

Code ändern (sperrt alle aus, bis sie den neuen Code bekommen): Schritt 2 oben mit dem neuen Code ausführen und veröffentlichen. Einzelne Personen lassen sich nicht gezielt sperren.

## Als Web-App veröffentlichen (GitHub Pages)

Den Ordner `www/` auf einem beliebigen HTTPS-Webspace ablegen, zum Beispiel GitHub Pages (Einstellungen → Pages → Source „GitHub Actions“; der Workflow `.github/workflows/pages.yml` veröffentlicht dann bei jeder Änderung den Ordner `www`).

Auf dem iPhone oder iPad: Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“.

## Als echte iOS-App bauen

Voraussetzungen: ein Mac mit Xcode, Node.js 24 und ein Apple-Developer-Konto (für TestFlight und den App Store).

```
npm install
npm run ios:sync
npm run ios:open        # öffnet Xcode
```

In Xcode unter „Signing & Capabilities“ dein Team wählen und die Bundle-ID (`de.coach.app` ist ein Platzhalter) auf eine eigene ändern, auch in `capacitor.config.json`. Danach über Product → Archive zu TestFlight hochladen.

## Vor einer Veröffentlichung im App Store

- Impressum und Datenschutz ausfüllen, Datenschutz-Seite öffentlich erreichbar machen (Apple verlangt die URL).
- Eigene Bundle-ID und App-Namen festlegen.
- Rezepte, die auf Videos anderer Köche beruhen, nennen die Quelle. Zutatenlisten sind nicht geschützt, die Texte hier sind eigene. Für einen öffentlichen Verkauf trotzdem prüfen.
- Apple lehnt reine Webseiten-Hüllen manchmal ab (Richtlinie 4.2). Offline-Betrieb, Favoriten, Portionsrechner, Einkaufsliste und „Bildschirm anlassen“ helfen; native Extras (z. B. Teilen-Menü) würden die Chancen erhöhen.
