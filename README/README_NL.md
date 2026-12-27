# GitHub Actions Cron-uitlegger

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Schema's in GitHub Actions draaien **altijd in UTC**. Deze tool legt een cron-expressie uit in gewone taal en toont elke komende uitvoering in UTC en omgerekend naar uw lokale tijdzone, zodat er geen verrassingen zijn voordat u een workflow vastlegt.

Een interactieve, dependencyvrije uitlegger van de 5-velds cron-syntaxis die door `on.schedule` in GitHub Actions-workflows wordt gebruikt. Plak een expressie en de pagina splitst deze direct per veld op, beschrijft hem in woorden, vermeldt de volgende uitvoeringen en genereert een kant-en-klaar YAML-fragment om te plakken.

## Functies

- **Beschrijving in gewone taal** van elke expressie met 5 velden; bijvoorbeeld `30 6 * * 1-5` wordt “op weekdagen om 06:30 UTC”.
- **Uitsplitsing per veld** met validatie per veld — ongeldige velden worden onmiddellijk gemarkeerd.
- **Volgende uitvoeringen** in UTC en in uw lokale tijdzone, met relatieve tijden (“over 2 uur”).
- **Kopiëren met één klik**: de kale expressie en een kant-en-klaar YAML-schemafragment voor GitHub Actions.
- **Deelbare URL's**: expressie, taal en thema worden gecodeerd in de querystring (`?cron=...&lang=...`).
- **16 interface-talen** met RTL-ondersteuning, te schakelen in de rechterbovenhoek van de kop; de keuze wordt onthouden.
- **Interface in GitHub-stijl** (Primer-kleuren, lichte/donkere thema's) zonder buildstap en zonder afhankelijkheden.
- Ondersteunt lijsten (`1,15`), bereiken (`1-5`), stappen (`*/15`, `2-10/2`) en namen van maanden en weekdagen (`JAN`, `MON-FRI`).

## Syntaxis

| Veld | Toegestane waarden | Speciale tekens |
| --- | --- | --- |
| Minuut | 0–59 | `*` `,` `-` `/` |
| Uur | 0–23 | `*` `,` `-` `/` |
| Dag van de maand | 1–31 | `*` `,` `-` `/` |
| Maand | 1–12 of `JAN`–`DEC` | `*` `,` `-` `/` |
| Weekdag | 0–7 of `SUN`–`SAT` (`0` en `7` zijn beide zondag) | `*` `,` `-` `/` |

> [!TIP]
> Wanneer **zowel** de dag van de maand **als** de weekdag zijn beperkt (geen van beide is `*`), vindt een uitvoering plaats zodra **een van beide** velden overeenkomt — de standaard cron-OR-semantiek die GitHub Actions gebruikt. Bijvoorbeeld: `0 0 13 * 5` draait op de 13e van elke maand **en** elke vrijdag.

## Voorbeelden

| Expressie | Beschrijving |
| --- | --- |
| `0 9 * * 1` | Elke maandag om 09:00 UTC |
| `*/15 * * * *` | Elke 15 minuten |
| `30 6 * * 1-5` | Maandag t/m vrijdag om 06:30 UTC |
| `0 0 1 * *` | Om 00:00 UTC op de 1e van elke maand |
| `0 12 * JAN MON` | Elke maandag in januari om 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Zo werkt het

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Lokaal gebruik

Er is geen buildstap nodig — de site bestaat uit gewone HTML, CSS en JavaScript. Serveer de map met een willekeurige statische server:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Open daarna <http://localhost:8000> in uw browser.

## Projectstructuur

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

De cron-logica is frameworkvrij en wordt gedekt door tests met de ingebouwde testrunner van Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Opmerkingen

> [!WARNING]
> GitHub Actions garandeert geen uitvoeringen vaker dan elke vijf minuten, en schema's kunnen worden uitgesteld tijdens perioden van hoge belasting. Geplande workflows draaien bovendien alleen vanaf de standaardbranch en worden in forks automatisch uitgeschakeld na 60 dagen zonder repository-activiteit.

> [!IMPORTANT]
> Cron-schema's worden geëvalueerd in UTC, ongeacht de tijdzone van de repositoryeigenaar. Reken altijd expliciet om — bijvoorbeeld: 09:00 UTC is in de winter 11:00 in Kiev (UTC+2) en in de zomer 12:00 (UTC+3, zomertijd).

## Licentie

Gelicentieerd onder de [Apache License 2.0](LICENSE). Zie het bestand `LICENSE` voor details.
