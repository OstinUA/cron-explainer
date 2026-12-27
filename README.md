# GitHub Actions Cron Explainer

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Schedules in GitHub Actions **always run in UTC**. This tool explains a cron expression in plain language and shows every upcoming run in UTC and converted to your local timezone, so there are no surprises before you commit a workflow.

An interactive, dependency-free explainer for the five-field cron syntax used by `on.schedule` in GitHub Actions workflows. Paste an expression, and the page instantly breaks it down field by field, describes it in words, lists the next runs, and produces a ready-to-paste YAML snippet.

## Features

- **Plain-language description** of any five-field expression, e.g. `30 6 * * 1-5` becomes “weekdays at 06:30 UTC”.
- **Field-by-field breakdown** with per-field validation — invalid fields are highlighted immediately.
- **Next runs** in UTC and in your local timezone, with relative times (“in 2 hours”).
- **One-click copies**: the raw expression and a ready GitHub Actions YAML schedule snippet.
- **Shareable URLs**: expression, language, and theme are encoded in the query string (`?cron=...&lang=...`).
- **16 interface languages** with RTL support, switchable from the top-right corner of the header; the choice is remembered.
- **GitHub-style interface** (Primer colors, light/dark themes) with no build step and no dependencies.
- Supports lists (`1,15`), ranges (`1-5`), steps (`*/15`, `2-10/2`), and month/weekday names (`JAN`, `MON-FRI`).

## Syntax

| Field | Values | Special characters |
| --- | --- | --- |
| Minute | 0–59 | `*` `,` `-` `/` |
| Hour | 0–23 | `*` `,` `-` `/` |
| Day of month | 1–31 | `*` `,` `-` `/` |
| Month | 1–12 or `JAN`–`DEC` | `*` `,` `-` `/` |
| Day of week | 0–7 or `SUN`–`SAT` (`0` and `7` are both Sunday) | `*` `,` `-` `/` |

> [!TIP]
> When **both** Day of month and Day of week are restricted (neither is `*`), a run happens when **either** field matches — the standard cron OR semantics used by GitHub Actions. For example, `0 0 13 * 5` runs on the 13th of every month **and** on every Friday.

## Examples

| Expression | Description |
| --- | --- |
| `0 9 * * 1` | Every Monday at 09:00 UTC |
| `*/15 * * * *` | Every 15 minutes |
| `30 6 * * 1-5` | Monday to Friday at 06:30 UTC |
| `0 0 1 * *` | At 00:00 UTC on the 1st of every month |
| `0 12 * JAN MON` | Every Monday in January at 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## How it works

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Usage locally

No build step is required — the site is plain HTML, CSS, and JavaScript. Serve the folder with any static server:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Then open <http://localhost:8000> in your browser.

## Project structure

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

The cron logic is framework-free and covered by tests using the built-in Node.js test runner:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Notes

> [!WARNING]
> GitHub Actions does not guarantee execution more often than every five minutes, and schedules may be delayed during periods of high load. Scheduled workflows also only run from the default branch, and are automatically disabled after 60 days without repository activity in forks.

> [!IMPORTANT]
> Cron schedules are evaluated in UTC regardless of the repository owner's timezone. Always convert explicitly — for example, 09:00 UTC is 11:00 in Kyiv (UTC+2) in winter and 12:00 in summer (UTC+3, daylight saving time).

## License

Licensed under the [Apache License 2.0](LICENSE). See the `LICENSE` file for details.
