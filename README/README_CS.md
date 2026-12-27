# Vysvětlivka Cronu pro GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Plány v GitHub Actions **běží vždy v UTC**. Tento nástroj vysvětluje výraz cron jednoduchým jazykem a ukazuje každé další spuštění v UTC i přepočtené na vaše místní časové pásmo, takže před potvrzením workflow nedojde k žádnému překvapení.

Interaktivní vysvětlivka syntaxe cron s 5 poli, kterou používá `on.schedule` ve workflow GitHub Actions, bez jakýchkoli závislostí. Vložte výraz a stránka ho okamžitě rozebere po polích, popíše slovy, vypíše další spuštění a vytvoří hotový fragment YAML k vložení.

## Funkce

- **Popis jednoduchým jazykem** libovolného výrazu s 5 poli, například `30 6 * * 1-5` se stane „v pracovní dny v 06:30 UTC“.
- **Rozbor po polích** s ověřením každého pole zvlášť — neplatná pole jsou zvýrazněna okamžitě.
- **Další spuštění** v UTC a ve vašem místním časovém pásmu s relativním časem („za 2 hodiny“).
- **Kopírování jedním kliknutím**: samotného výrazu i hotového fragmentu plánu YAML pro GitHub Actions.
- **Sdílené adresy URL**: výraz, jazyk a motiv jsou zakódovány v dotazovém řetězci (`?cron=...&lang=...`).
- **16 jazyků rozhraní** s podporou RTL, přepínatelných v pravém horním rohu záhlaví; volba se pamatuje.
- **Rozhraní ve stylu GitHubu** (barvy Primer, světlý/tmavý motiv) bez kroku sestavení a bez závislostí.
- Podporuje seznamy (`1,15`), rozsahy (`1-5`), kroky (`*/15`, `2-10/2`) a názvy měsíců a dnů v týdnu (`JAN`, `MON-FRI`).

## Syntaxe

| Pole | Povolené hodnoty | Speciální znaky |
| --- | --- | --- |
| Minuta | 0–59 | `*` `,` `-` `/` |
| Hodina | 0–23 | `*` `,` `-` `/` |
| Den v měsíci | 1–31 | `*` `,` `-` `/` |
| Měsíc | 1–12 nebo `JAN`–`DEC` | `*` `,` `-` `/` |
| Den v týdnu | 0–7 nebo `SUN`–`SAT` (`0` i `7` jsou oba neděle) | `*` `,` `-` `/` |

> [!TIP]
> Když jsou omezeny **jak** den v měsíci, **tak** den v týdnu (ani jedno není `*`), ke spuštění dojde, jakmile odpovídá **kterékoli** z polí — je to standardní sémantika OR v cronu používaná GitHub Actions. Například `0 0 13 * 5` běží 13. den každého měsíce **a** každý pátek.

## Příklady

| Výraz | Popis |
| --- | --- |
| `0 9 * * 1` | Každé pondělí v 09:00 UTC |
| `*/15 * * * *` | Každých 15 minut |
| `30 6 * * 1-5` | Od pondělí do pátku v 06:30 UTC |
| `0 0 1 * *` | V 00:00 UTC 1. den každého měsíce |
| `0 12 * JAN MON` | Každé pondělí v lednu ve 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Jak to funguje

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Místní použití

Není vyžadován žádný krok sestavení — web tvoří čisté HTML, CSS a JavaScript. Obsluhujte složku jakýmkoli statickým serverem:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Poté otevřete <http://localhost:8000> ve svém prohlížeči.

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

Logika cronu nezávisí na frameworkech a je pokryta testy pomocí vestavěného test runneru Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Poznámky

> [!WARNING]
> GitHub Actions negarantuje spuštění častěji než každých pět minut a plány mohou být během období vysoké zátěže zpožděny. Naplánované workflow navíc běží pouze z výchozí větve a ve forkech se po 60 dnech bez aktivity v repozitáři automaticky deaktivují.

> [!IMPORTANT]
> Plány cronu se vyhodnocují v UTC bez ohledu na časové pásmo vlastníka repozitáře. Vždy přepočítávejte explicitně — například 09:00 UTC je v Kyjevě v zimě 11:00 (UTC+2) a v létě 12:00 (UTC+3, letní čas).

## Licence

Licence [Apache License 2.0](LICENSE). Podrobnosti najdete v souboru `LICENSE`.
