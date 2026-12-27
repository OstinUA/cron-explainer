# GitHub Actions Cron түсіндіргіші

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> GitHub Actions кестелері **әрқашан UTC бойынша** жұмыс істейді. Бұл құрал cron өрнегін қарапайым тілмен түсіндіреді және workflow-ті растамас бұрын тосынсый болмауы үшін әрбір алдағы іске қосылуды UTC бойынша және жергілікті уақыт белдеуіңізге ауыстырып көрсетеді.

GitHub Actions workflow-теріндегі `on.schedule` пайдаланатын 5 өрісті cron синтаксисін түсіндіретін, тәуелсіздіктерсіз интерактивті құрал. Өрнекті қойыңыз — бет оны бірден өрістерге бөледі, сөзбен сипаттайды, алдағы іске қосылуларды көрсетеді және қоюға дайын YAML үзіндісін жасайды.

## Мүмкіндіктер

- Кез келген 5 өрісті өрнектің **қарапайым тілдегі сипаттамасы**, мысалы `30 6 * * 1-5` «жұмыс күндері сағат 06:30 UTC» болады.
- Әр өрісті бөлек тексерумен **өрістен өріске талдау** — жарамсыз өрістер бірден бөлектеледі.
- Дәл қазірге салыстырмалы уақытпен («2 сағаттан кейін») UTC бойынша және жергілікті уақыт белдеуіндегі **келесі іске қосылулар**.
- **Бір рет басу арқылы көшіру**: өрнектің өзін және GitHub Actions үшін дайын YAML кесте үзіндісін.
- **Бөлісуге жарамды URL мекенжайлар**: өрнек, тіл және тақырып сұрау жолында кодталады (`?cron=...&lang=...`).
- RTL қолдауымен **16 интерфейс тілі**, тақырыптың жоғарғы оң бұрышында ауыстырылады; таңдау есте сақталады.
- Құрастыру қадамынсыз және тәуелсіздіктерсіз **GitHub мәнеріндегі интерфейс** (Primer түстері, ашық/күңгірт тақырыптар).
- Тізімдер (`1,15`), ауқымдар (`1-5`), қадамдар (`*/15`, `2-10/2`) және ай/апта күндерінің атаулары (`JAN`, `MON-FRI`) қолданылады.

## Синтаксис

| Өріс | Рұқсат етілген мәндер | Арнайы таңбалар |
| --- | --- | --- |
| Минут | 0–59 | `*` `,` `-` `/` |
| Сағат | 0–23 | `*` `,` `-` `/` |
| Айдың күні | 1–31 | `*` `,` `-` `/` |
| Ай | 1–12 немесе `JAN`–`DEC` | `*` `,` `-` `/` |
| Апта күні | 0–7 немесе `SUN`–`SAT` (`0` және `7` — екеуі де жексенбі) | `*` `,` `-` `/` |

> [!TIP]
> Айдың күні **де**, апта күні **де** шектелгенде (екеуінің де мәні `*` болмағанда), іске қосылу өрістердің **кез келгенінің** сәйкес келуімен жүреді — бұл GitHub Actions пайдаланатын стандартты cron OR семантикасы. Мысалы, `0 0 13 * 5` әр айдың 13-күні **және** әр жұма күні іске қосылады.

## Мысалдар

| Өрнек | Сипаттама |
| --- | --- |
| `0 9 * * 1` | Әр дүйсенбі сағат 09:00 UTC |
| `*/15 * * * *` | Әр 15 минут сайын |
| `30 6 * * 1-5` | Дүйсенбіден жұмаға дейін сағат 06:30 UTC |
| `0 0 1 * *` | Әр айдың 1-күні сағат 00:00 UTC |
| `0 12 * JAN MON` | Қаңтардағы әр дүйсенбі сағат 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Бұл қалай жұмыс істейді

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Жергілікті пайдалану

Құрастыру қадамы қажет емес — сайт қарапайым HTML, CSS және JavaScript-тен тұрады. Қалтаны кез келген статикалық сервермен ұсыныңыз:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Содан кейін браузеріңізде <http://localhost:8000> мекенжайын ашыңыз.

## Жоба құрылымы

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

## Тесттер

Cron логикасы фреймворктерге тәуелсіз және Node.js-тің кірістірілген тест жүгірткішімен тексеріледі:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Ескертпелер

> [!WARNING]
> GitHub Actions 5 минуттан жиі іске қосылуға кепілдік бермейді, ал жүктеме жоғары кезеңдерде кестелер кешігуі мүмкін. Сонымен қатар, жоспарланған workflow-тер тек әдепкі тармақтан іске қосылады және fork-тарда 60 күн бойы репозиторий белсенділігі болмағаннан кейін автоматты түрде өшіріледі.

> [!IMPORTANT]
> Cron кестелері репозиторий иесінің уақыт белдеуіне қарамастан UTC бойынша бағаланады. Әрқашан нақты түрлендіріңіз — мысалы, 09:00 UTC қыста Киевте сағат 11:00 (UTC+2), ал жазда сағат 12:00 (UTC+3, жазғы уақыт).

## Лицензия

[Apache License 2.0](LICENSE) бойынша лицензияланған. Толығырақ `LICENSE` файлын қараңыз.
