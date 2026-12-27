# Objaśniacz Cron w GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Harmonogramy w GitHub Actions **zawsze działają w UTC**. To narzędzie objaśnia wyrażenie cron prostym językiem i pokazuje każde następne uruchomienie w UTC oraz przeliczone na lokalną strefę czasową, dzięki czemu przed zatwierdzeniem workflow nie ma niespodzianek.

Interaktywny objaśniacz składni cron z 5 polami, używanej przez `on.schedule` w workflow GitHub Actions, bez żadnych zależności. Wklej wyrażenie, a strona natychmiast rozbije je na pola, opisze słownie, wypisze następne uruchomienia i utworzy gotowy fragment YAML do wklejenia.

## Funkcje

- **Opis prostym językiem** dowolnego wyrażenia z 5 pól, na przykład `30 6 * * 1-5` staje się „w dni powszednie o 06:30 UTC”.
- **Rozbicie na pola** z walidacją każdego pola z osobna — nieprawidłowe pola są natychmiast podświetlane.
- **Następne uruchomienia** w UTC i w lokalnej strefie czasowej, z czasami względnymi („za 2 godziny”).
- **Kopiowanie jednym kliknięciem**: samego wyrażenia oraz gotowego fragmentu YAML harmonogramu GitHub Actions.
- **Udostępniane adresy URL**: wyrażenie, język i motyw są kodowane w ciągu zapytania (`?cron=...&lang=...`).
- **16 języków interfejsu** z obsługą RTL, przełączanych w prawym górnym rogu nagłówka; wybór jest zapamiętywany.
- **Interfejs w stylu GitHub** (kolory Primer, jasny/ciemny motyw) bez etapu kompilacji i bez zależności.
- Obsługuje listy (`1,15`), zakresy (`1-5`), kroki (`*/15`, `2-10/2`) oraz nazwy miesięcy i dni tygodnia (`JAN`, `MON-FRI`).

## Składnia

| Pole | Dozwolone wartości | Znaki specjalne |
| --- | --- | --- |
| Minuta | 0–59 | `*` `,` `-` `/` |
| Godzina | 0–23 | `*` `,` `-` `/` |
| Dzień miesiąca | 1–31 | `*` `,` `-` `/` |
| Miesiąc | 1–12 lub `JAN`–`DEC` | `*` `,` `-` `/` |
| Dzień tygodnia | 0–7 lub `SUN`–`SAT` (`0` i `7` to obydwa niedziela) | `*` `,` `-` `/` |

> [!TIP]
> Gdy ograniczone są **zarówno** dzień miesiąca, **jak i** dzień tygodnia (żadne z pól nie jest `*`), uruchomienie następuje, gdy pasuje **którekolwiek** z pól — to standardowa semantyka OR w cronie używana przez GitHub Actions. Na przykład `0 0 13 * 5` działa 13. dnia każdego miesiąca **i** w każdy piątek.

## Przykłady

| Wyrażenie | Opis |
| --- | --- |
| `0 9 * * 1` | W każdy poniedziałek o 09:00 UTC |
| `*/15 * * * *` | Co 15 minut |
| `30 6 * * 1-5` | Od poniedziałku do piątku o 06:30 UTC |
| `0 0 1 * *` | O 00:00 UTC 1. dnia każdego miesiąca |
| `0 12 * JAN MON` | W każdy poniedziałek w styczniu o 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Jak to działa

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Użycie lokalne

Nie jest wymagany żaden etap kompilacji — witryna to czysty HTML, CSS i JavaScript. Serwuj folder dowolnym serwerem statycznym:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Następnie otwórz <http://localhost:8000> w przeglądarce.

## Struktura projektu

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

## Testy

Logika cron nie zależy od frameworków i jest pokryta testami przy użyciu wbudowanego runnera testów Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Uwagi

> [!WARNING]
> GitHub Actions nie gwarantuje uruchomień częściej niż co pięć minut, a harmonogramy mogą być opóźniane w okresach dużego obciążenia. Zaplanowane workflow działają też tylko z domyślnej gałęzi i są automatycznie wyłączane po 60 dniach bez aktywności w repozytorium w forku.

> [!IMPORTANT]
> Harmonogramy cron są oceniane w UTC niezależnie od strefy czasowej właściciela repozytorium. Zawsze przeliczaj jawnie — na przykład godzina 09:00 UTC to 11:00 w Kijowie (UTC+2) zimą i 12:00 latem (UTC+3, czas letni).

## Licencja

Na licencji [Apache License 2.0](LICENSE). Szczegóły znajdują się w pliku `LICENSE`.
