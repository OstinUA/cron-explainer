# Объяснитель Cron для GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Расписания в GitHub Actions **всегда выполняются в UTC**. Этот инструмент объясняет cron-выражение простым языком и показывает каждый следующий запуск в UTC и в пересчёте на ваш локальный часовой пояс, чтобы не было сюрпризов перед тем, как вы закоммитите workflow.

Интерактивный объяснитель пятипольного cron-синтаксиса, используемого в `on.schedule` в workflow GitHub Actions, без единой зависимости. Вставьте выражение — и страница мгновенно разберёт его по полям, опишет словами, покажет ближайшие запуски и создаст готовый фрагмент YAML для вставки.

## Возможности

- **Описание простым языком** произвольного выражения из пяти полей, например `30 6 * * 1-5` превращается в «по будням в 06:30 UTC».
- **Разборка по полям** с проверкой каждого поля отдельно — недопустимые поля подсвечиваются сразу.
- **Ближайшие запуски** в UTC и в вашем локальном часовом поясе с относительным временем («через 2 часа»).
- **Копирование в один клик**: самого выражения и готового фрагмента YAML-расписания для GitHub Actions.
- **Публичные URL**: выражение, язык и тема кодируются в строке запроса (`?cron=...&lang=...`).
- **16 языков интерфейса** с поддержкой RTL, переключаются в верхнем правом углу шапки; выбор запоминается.
- **Интерфейс в стиле GitHub** (цвета Primer, светлая/тёмная темы) без этапа сборки и без зависимостей.
- Поддерживаются списки (`1,15`), диапазоны (`1-5`), шаги (`*/15`, `2-10/2`) и названия месяцев/дней недели (`JAN`, `MON-FRI`).

## Синтаксис

| Поле | Допустимые значения | Специальные символы |
| --- | --- | --- |
| Минута | 0–59 | `*` `,` `-` `/` |
| Час | 0–23 | `*` `,` `-` `/` |
| День месяца | 1–31 | `*` `,` `-` `/` |
| Месяц | 1–12 или `JAN`–`DEC` | `*` `,` `-` `/` |
| День недели | 0–7 или `SUN`–`SAT` (`0` и `7` — это оба воскресенье) | `*` `,` `-` `/` |

> [!TIP]
> Если ограничены **и** день месяца, **и** день недели (ни одно из полей не является `*`), запуск происходит, когда совпадает **хотя бы одно** из полей, — это стандартная cron-семантика OR, используемая GitHub Actions. Например, `0 0 13 * 5` запускается 13-го числа каждого месяца **и** каждую пятницу.

## Примеры

| Выражение | Описание |
| --- | --- |
| `0 9 * * 1` | Каждый понедельник в 09:00 UTC |
| `*/15 * * * *` | Каждые 15 минут |
| `30 6 * * 1-5` | С понедельника по пятницу в 06:30 UTC |
| `0 0 1 * *` | В 00:00 UTC 1-го числа каждого месяца |
| `0 12 * JAN MON` | Каждый понедельник в январе в 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Как это работает

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Локальное использование

Этап сборки не требуется — сайт состоит из обычных HTML, CSS и JavaScript. Подайте папку любым статическим сервером:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Затем откройте <http://localhost:8000> в браузере.

## Структура проекта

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

## Тесты

Логика cron не зависит от фреймворков и покрыта тестами на встроенном тест-раннере Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Примечания

> [!WARNING]
> GitHub Actions не гарантирует выполнение чаще раза в пять минут, а расписания могут задерживаться в периоды высокой нагрузки. Запланированные workflow также запускаются только из ветки по умолчанию и автоматически отключаются после 60 дней без активности в репозитории в форках.

> [!IMPORTANT]
> Cron-расписания вычисляются в UTC независимо от часового пояса владельца репозитория. Всегда пересчитывайте явно — например, 09:00 UTC — это 11:00 в Киеве (UTC+2) зимой и 12:00 летом (UTC+3, летнее время).

## Лицензия

Лицензия [Apache License 2.0](LICENSE). См. файл `LICENSE` для подробностей.
