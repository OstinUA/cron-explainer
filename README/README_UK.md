# Пояснювач Cron для GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Розклади в GitHub Actions **завжди виконуються в UTC**. Цей інструмент пояснює cron-вираз простою мовою та показує кожен наступний запуск у UTC і в перерахунку на ваш місцевий часовий пояс, щоб не було сюрпризів перед тим, як ви закомітите workflow.

Інтерактивний пояснювач п’ятипольового cron-синтаксису, який використовується в `on.schedule` у workflow GitHub Actions, без жодних залежностей. Вставте вираз — і сторінка миттєво розкладе його за полями, опише словами, покаже наступні запуски та згенерує готовий фрагмент YAML для вставки.

## Можливості

- **Опис простою мовою** довільного виразу з п’яти полів, наприклад `30 6 * * 1-5` перетворюється на «у будні о 06:30 UTC».
- **Розкладка за полями** з перевіркою кожного поля окремо — неприпустимі поля підсвічуються негайно.
- **Наступні запуски** в UTC і у вашому місцевому часовому поясі з відносним часом («через 2 години»).
- **Копіювання в один клік**: самого виразу та готового фрагмента YAML-розкладу для GitHub Actions.
- **Спільні URL**: вираз, мова та тема кодуються в рядку запиту (`?cron=...&lang=...`).
- **16 мов інтерфейсу** з підтримкою RTL, перемикаються у верхньому правому куті шапки; вибір запам’ятовується.
- **Інтерфейс у стилі GitHub** (кольори Primer, світла/темна теми) без етапу збірки та без залежностей.
- Підтримуються списки (`1,15`), діапазони (`1-5`), кроки (`*/15`, `2-10/2`) і назви місяців/днів тижня (`JAN`, `MON-FRI`).

## Синтаксис

| Поле | Допустимі значення | Спеціальні символи |
| --- | --- | --- |
| Хвилина | 0–59 | `*` `,` `-` `/` |
| Година | 0–23 | `*` `,` `-` `/` |
| День місяця | 1–31 | `*` `,` `-` `/` |
| Місяць | 1–12 або `JAN`–`DEC` | `*` `,` `-` `/` |
| День тижня | 0–7 або `SUN`–`SAT` (`0` і `7` — це обидва неділя) | `*` `,` `-` `/` |

> [!TIP]
> Якщо обмежено **і** день місяця, **і** день тижня (жодне з полів не є `*`), запуск відбувається, коли збігається **хоча б одне** з полів, — це стандартна cron-семантика OR, яку використовує GitHub Actions. Наприклад, `0 0 13 * 5` запускається 13-го числа кожного місяця **і** щоп’ятниці.

## Приклади

| Вираз | Опис |
| --- | --- |
| `0 9 * * 1` | Щопонеділка о 09:00 UTC |
| `*/15 * * * *` | Кожні 15 хвилин |
| `30 6 * * 1-5` | З понеділка по п’ятницю о 06:30 UTC |
| `0 0 1 * *` | О 00:00 UTC 1-го числа кожного місяця |
| `0 12 * JAN MON` | Щопонеділка в січні о 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Як це працює

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Локальне використання

Етап збірки не потрібен — сайт складається зі звичайних HTML, CSS і JavaScript. Подайте теку будь-яким статичним сервером:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Потім відкрийте <http://localhost:8000> у браузері.

## Структура проєкту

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

## Тести

Логіка cron не залежить від фреймворків і покрита тестами на вбудованому тест-раннері Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Примітки

> [!WARNING]
> GitHub Actions не гарантує виконання частіше ніж раз на п’ять хвилин, а розклади можуть затримуватися в періоди високого навантаження. Заплановані workflow також запускаються лише з гілки за замовчуванням і автоматично вимикаються після 60 днів без активності в репозиторії у форках.

> [!IMPORTANT]
> Cron-розклади оцінюються в UTC незалежно від часового поясу власника репозиторію. Завжди перераховуйте явно — наприклад, 09:00 UTC — це 11:00 у Києві (UTC+2) взимку та 12:00 влітку (UTC+3, літній час).

## Ліцензія

Ліцензія [Apache License 2.0](LICENSE). Дивіться файл `LICENSE` для деталей.
