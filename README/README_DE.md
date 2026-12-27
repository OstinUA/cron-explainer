# GitHub Actions Cron-Erklärer

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Zeitpläne in GitHub Actions laufen **immer in UTC**. Dieses Tool erklärt einen Cron-Ausdruck in einfacher Sprache und zeigt jede bevorstehende Ausführung in UTC und umgerechnet auf Ihre lokale Zeitzone, sodass es keine Überraschungen gibt, bevor Sie einen Workflow committen.

Ein interaktives, abhängigkeitsfreies Erklärtool für die Cron-Syntax mit 5 Feldern, die von `on.schedule` in GitHub-Actions-Workflows verwendet wird. Fügen Sie einen Ausdruck ein, und die Seite zerlegt ihn sofort Feld für Feld, beschreibt ihn in Worten, listet die nächsten Ausführungen auf und erstellt ein fertiges YAML-Snippet zum Einfügen.

## Funktionen

- **Beschreibung in einfacher Sprache** für jeden Ausdruck mit 5 Feldern, zum Beispiel wird `30 6 * * 1-5` zu „werktags um 06:30 UTC“.
- **Aufschlüsselung Feld für Feld** mit Validierung pro Feld — ungültige Felder werden sofort hervorgehoben.
- **Nächste Ausführungen** in UTC und in Ihrer lokalen Zeitzone, mit relativen Zeiten („in 2 Stunden“).
- **Kopieren mit einem Klick**: der reine Ausdruck und ein fertiges YAML-Snippet für GitHub Actions.
- **Teilbare URLs**: Ausdruck, Sprache und Design werden in der Abfragezeichenfolge kodiert (`?cron=...&lang=...`).
- **16 Oberflächensprachen** mit RTL-Unterstützung, umschaltbar in der oberen rechten Ecke der Kopfzeile; die Auswahl wird gespeichert.
- **Oberfläche im GitHub-Stil** (Primer-Farben, helle/dunkle Designs) ohne Build-Schritt und ohne Abhängigkeiten.
- Unterstützt Listen (`1,15`), Bereiche (`1-5`), Schritte (`*/15`, `2-10/2`) sowie Monats- und Wochentagsnamen (`JAN`, `MON-FRI`).

## Syntax

| Feld | Zulässige Werte | Sonderzeichen |
| --- | --- | --- |
| Minute | 0–59 | `*` `,` `-` `/` |
| Stunde | 0–23 | `*` `,` `-` `/` |
| Tag des Monats | 1–31 | `*` `,` `-` `/` |
| Monat | 1–12 oder `JAN`–`DEC` | `*` `,` `-` `/` |
| Wochentag | 0–7 oder `SUN`–`SAT` (`0` und `7` sind beide Sonntag) | `*` `,` `-` `/` |

> [!TIP]
> Wenn **sowohl** der Tag des Monats **als auch** der Wochentag eingeschränkt sind (keines der beiden ist `*`), erfolgt eine Ausführung, sobald **eines** der beiden Felder übereinstimmt — die standardmäßige Cron-OR-Semantik, die GitHub Actions verwendet. Zum Beispiel läuft `0 0 13 * 5` am 13. jedes Monats **und** an jedem Freitag.

## Beispiele

| Ausdruck | Beschreibung |
| --- | --- |
| `0 9 * * 1` | Jeden Montag um 09:00 UTC |
| `*/15 * * * *` | Alle 15 Minuten |
| `30 6 * * 1-5` | Montag bis Freitag um 06:30 UTC |
| `0 0 1 * *` | Um 00:00 UTC am 1. jedes Monats |
| `0 12 * JAN MON` | Jeden Montag im Januar um 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## So funktioniert es

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Lokale Verwendung

Kein Build-Schritt erforderlich — die Website besteht aus reinem HTML, CSS und JavaScript. Bedienen Sie den Ordner mit einem beliebigen statischen Server:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Öffnen Sie dann <http://localhost:8000> in Ihrem Browser.

## Projektstruktur

```text
.
├── index.html          # Page markup and layout
├── css/
│   ├── variables.css   # GitHub Primer design tokens (light/dark)
│   ├── base.css        # Reset and base element styles
│   ├── layout.css      # Header, container, and page grid
│   ├── components.css  # Buttons, inputs, cards, alerts, fields
│   └── responsive.css  # Media queries
├── js/
│   ├── i18n.js         # Interface translations (16 languages)
│   ├── cron.js         # Cron parser, description, and next-run logic
│   └── app.js          # DOM rendering, events, URL and storage state
├── tests/
│   └── cron.test.js    # Node test suite for the cron logic
├── package.json      # npm scripts (test, start)
└── README.md
```

## Tests

Die Cron-Logik ist frameworkfrei und wird mit dem integrierten Test-Runner von Node.js getestet:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Hinweise

> [!WARNING]
> GitHub Actions garantiert keine Ausführung häufiger als alle fünf Minuten, und Zeitpläne können bei hoher Auslastung verzögert werden. Geplante Workflows laufen außerdem nur vom Standard-Branch aus und werden in Forks nach 60 Tagen ohne Repository-Aktivität automatisch deaktiviert.

> [!IMPORTANT]
> Cron-Zeitpläne werden unabhängig von der Zeitzone des Repository-Inhabers in UTC ausgewertet. Rechnen Sie immer explizit um — zum Beispiel sind 09:00 UTC in Kiew im Winter 11:00 Uhr (UTC+2) und im Sommer 12:00 Uhr (UTC+3, Sommerzeit).

## Lizenz

Lizenziert unter der [Apache License 2.0](LICENSE). Details finden Sie in der Datei `LICENSE`.
