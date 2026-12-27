# GitHub Actions Cron-förklarare

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Scheman i GitHub Actions körs **alltid i UTC**. Det här verktyget förklarar ett cron-uttryck med enkla ord och visar varje kommande körning i UTC och omräknat till din lokala tidszon, så att det inte blir några överraskningar innan du committar ett arbetsflöde.

En interaktiv förklarare utan beroenden av cron-syntaxen med 5 fält som används av `on.schedule` i arbetsflöden i GitHub Actions. Klistra in ett uttryck så bryter sidan genast ned det fält för fält, beskriver det med ord, listar kommande körningar och genererar ett färdigt YAML-snippet att klistra in.

## Funktioner

- **Beskrivning med enkla ord** för alla uttryck med 5 fält; till exempel blir `30 6 * * 1-5` ”på vardagar kl. 06:30 UTC”.
- **Nedbrytning fält för fält** med validering per fält — ogiltiga fält markeras omedelbart.
- **Kommande körningar** i UTC och i din lokala tidszon, med relativa tider (”om 2 timmar”).
- **Kopiering med ett klick**: själva uttrycket och ett färdigt YAML-snippet för schemaläggning i GitHub Actions.
- **Delbara URL:er**: uttryck, språk och tema kodas i frågesträngen (`?cron=...&lang=...`).
- **16 gränssnittsspråk** med RTL-stöd, som kan växlas i sidhuvudets övre högra hörn; valet kommer ihåg.
- **Gränssnitt i GitHub-stil** (Primer-färger, ljust/mörkt tema) utan byggsteg och utan beroenden.
- Stöder listor (`1,15`), intervall (`1-5`), steg (`*/15`, `2-10/2`) och namn på månader och veckodagar (`JAN`, `MON-FRI`).

## Syntax

| Fält | Tillåtna värden | Specialtecken |
| --- | --- | --- |
| Minut | 0–59 | `*` `,` `-` `/` |
| Timme | 0–23 | `*` `,` `-` `/` |
| Dag i månaden | 1–31 | `*` `,` `-` `/` |
| Månad | 1–12 eller `JAN`–`DEC` | `*` `,` `-` `/` |
| Veckodag | 0–7 eller `SUN`–`SAT` (`0` och `7` är båda söndag) | `*` `,` `-` `/` |

> [!TIP]
> När **både** dagen i månaden **och** veckodagen är begränsade (inget av dem är `*`) sker en körning när **det ena eller det andra** fältet stämmer — standardsemantiken OR för cron som GitHub Actions använder. Till exempel körs `0 0 13 * 5` den 13:e varje månad **och** varje fredag.

## Exempel

| Uttryck | Beskrivning |
| --- | --- |
| `0 9 * * 1` | Varje måndag kl. 09:00 UTC |
| `*/15 * * * *` | Var 15:e minut |
| `30 6 * * 1-5` | Måndag till fredag kl. 06:30 UTC |
| `0 0 1 * *` | Kl. 00:00 UTC den 1:a varje månad |
| `0 12 * JAN MON` | Varje måndag i januari kl. 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Så fungerar det

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Lokal användning

Inget byggsteg krävs — webbplatsen består av vanlig HTML, CSS och JavaScript. Servera mappen med vilken statisk server som helst:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Öppna sedan <http://localhost:8000> i din webbläsare.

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

## Tester

Cron-logiken är ramverksfri och täcks av tester med Node.js inbyggda testkörare:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Anteckningar

> [!WARNING]
> GitHub Actions garanterar inte körningar oftare än var femte minut, och scheman kan fördröjas under perioder med hög belastning. Schemalagda arbetsflöden körs dessutom endast från standardgrenen och inaktiveras automatiskt efter 60 dagar utan repositoryaktivitet i gafflar.

> [!IMPORTANT]
> Cron-scheman utvärderas i UTC oavsett repositoryägarens tidszon. Räkna alltid om explicit — till exempel är 09:00 UTC kl. 11:00 i Kiev (UTC+2) på vintern och kl. 12:00 på sommaren (UTC+3, sommartid).

## Licens

Licensierad under [Apache License 2.0](LICENSE). Se filen `LICENSE` för detaljer.
