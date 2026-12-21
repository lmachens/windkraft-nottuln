# Windkraft Nottuln

Faktencheck-Website zur Windkraft-Debatte in Nottuln (Kreis Coesfeld).

**Live:** [windkraft-nottuln.de](https://windkraft-nottuln.de)

## Über das Projekt

Was ist in Stockum geplant? Was hat der Rat beschlossen? Was lässt sich aus einer Studie auf Nottuln übertragen? Ich prüfe Aussagen aus der lokalen Debatte, unabhängig davon, ob sie für oder gegen einen Windpark sprechen. Auch eigene Fehler gehören in die [Übersicht der Änderungen und Korrekturen](src/data/updates.ts).

- **Vor Ort:** Planungsstände, Anlagenkarte, Abstände und Bürgerbeteiligung.
- **Faktenchecks:** konkrete Aussagen aus der Debatte und ausführliche Dossiers zu Vorträgen und Forschung.
- **Hintergrund:** Technik, Stromerzeugung, Recht, Immobilienwerte, Schall, Schattenwurf, Infraschall, Nocebo-Effekt und Artenschutz. Das Windkraft-ABC erklärt Fachbegriffe.

## Abschnittslinks und private Rückmeldungen

Vorhandene IDs haben Vorrang. Bei neuen Überschriften entsteht andernfalls ein Anker aus dem Text. Bei Umbenennung die alte ID explizit beibehalten, damit geteilte Links gültig bleiben. Der Build schreibt die erlaubten Pfade und Anker nach `/abschnitte.json`.

Die lokale Vorschau sendet nichts. Auf dem Produktionshost geht erst bei einer Rückmeldung ein POST an `https://nottuln.blog/api/windkraft` (ohne Cookies oder Suchparameter). Dafür muss die zugehörige Blogroute aktiv sein. Sie prüft die Ziele gegen das öffentliche Verzeichnis, das sie fünf Minuten zwischenspeichern kann. Hinweise bleiben privat. Bei einem Ausfall steht auch der E-Mail-Kontakt zur Verfügung.

## Quellen und Korrekturen

Die [Prüfmethode](src/pages/methode/index.astro) beschreibt den Umgang mit Tatsachen, Meinungen und offenen Fragen. Maßgeblich ist die konkrete Fundstelle. Ein Link bedeutet nicht, dass der Volltext frei zugänglich ist. Wo sich die Einordnung auf ein Abstract oder eine Pressemitteilung stützt, soll das am Text erkennbar sein.

Fehler gefunden? Bitte die Seite, die betreffende Aussage und möglichst die Originalquelle nennen. [Issues](https://github.com/lmachens/windkraft-nottuln/issues) sind öffentlich. Vertrauliche Hinweise bitte per E-Mail an kontakt@windkraft-nottuln.de.

## Lokal entwickeln und prüfen

Die Website ist eine statische Astro-Site. Benötigt werden Bun und eine zu Astro passende Node.js-Version (für die derzeit gebundene Version ab 22.23.4).

```bash
bun install --frozen-lockfile
bun run dev       # Entwicklungsserver, Adresse siehe Terminal
```

Für die Abnahme den Entwicklungsserver beenden und nacheinander ausführen:

```bash
bun run build     # erstellt dist/ und den Pagefind-Suchindex
bun test          # prüft unter anderem die erzeugten Seiten und Links
bun run preview --host 127.0.0.1
```

Die Suche in der Vorschau am fertigen Build testen. Nach Änderungen neu bauen. Der [GitHub-Actions-Workflow](.github/workflows/astro-build.yml) baut und testet vor dem Upload. Die Veröffentlichung auf GitHub Pages erfolgt aus `main`.

## Wo ändere ich was?

| Inhalt | Einstieg |
|---|---|
| Themenseiten und Karte | [Seiten](src/pages/), [Anlagenkarte](src/pages/anlagen/index.astro) |
| Einzelne Aussagen, Ergebnisse und Quellen | [Kurzfassungen](src/data/debatte.ts), [Artikeltexte](src/components/checks/) |
| Lange Faktenchecks | [MDX-Dossiers](src/content/faktenchecks/), [Layout](src/layouts/FaktencheckLayout.astro) |
| Begriffe und Grafiken | [ABC](src/data/begriffe.ts), [Faktenchecks](src/data/grafiken.ts), [Dossiers](src/data/dossierGrafiken.ts) |
| Gemeinsame Darstellung | [Layouts](src/layouts/), [Komponenten](src/components/), [Stile](src/styles/) |
| Separate Dokumente | [Skatepark-Dossier und Vahl-Poster](public/dokumentation/) |

Die [Redaktionsregeln](CLAUDE.md) beschreiben den Quellenabgleich und die Prüfung von Änderungen. Korrekturen und Pull Requests sind willkommen.

## Datenschutz

Pagefind wertet Suchanfragen im Browser aus. Beim Aufruf einer URL mit Suchbegriff ist dieser Teil der angeforderten Adresse. Auf der öffentlichen Website läuft eine selbst betriebene Plausible-Statistik. Suche und Statistik setzen keine Cookies. Die Karte liefert Leaflet und Standortdaten lokal aus. Erst nach Auswahl des Hintergrunds lädt der Browser Kartenkacheln von OpenStreetMap. [Details zum Datenschutz](src/pages/datenschutz/index.astro)

## Redaktion und Lizenz

Ich nutze Claude (Anthropic) als Unterstützung bei Recherche, Quellenprüfung, Text und technischer Umsetzung. Die redaktionelle Verantwortung liegt bei mir.

Für den Quellcode gilt die [MIT-Lizenz](LICENSE). Bei Kopien oder wesentlichen Teilen müssen der Urheberrechts- und der Lizenzhinweis erhalten bleiben. Für eigene redaktionelle Inhalte gilt die im [Impressum](src/pages/impressum/index.astro) beschriebene Nutzung mit Quellenangabe. Für fremde Grafiken, Dokumente und Datensätze gelten die jeweiligen Rechte und Lizenzbedingungen.

---

Erstellt von [Leon Machens](https://github.com/lmachens) · Nottuln
