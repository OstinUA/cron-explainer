# GitHub Actions Cron 解析器

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> GitHub Actions 中的定时任务**始终以 UTC 运行**。本工具用通俗语言解释 cron 表达式，并以 UTC 时间及转换后的本地时区时间显示每一次即将运行的时间，这样在提交工作流之前就不会有意外。

一个零依赖的交互式工具，用于解释 GitHub Actions 工作流中 `on.schedule` 使用的五字段 cron 语法。粘贴表达式后，页面会立即逐字段拆解、用文字描述、列出接下来的运行时间，并生成一段可直接粘贴的 YAML 代码片段。

## 功能

- **通俗语言描述**：任意五字段表达式都能得到说明，例如 `30 6 * * 1-5` 会变成“工作日 UTC 06:30”。
- **逐字段拆解**并独立验证每个字段——无效字段会被立即高亮显示。
- **接下来的运行时间**：同时显示 UTC 和本地时区时间，并附相对时间（例如“2 小时后”）。
- **一键复制**：原始表达式以及可直接使用的 GitHub Actions YAML 定时片段。
- **可分享的 URL**：表达式、语言和主题都编码在查询字符串中（`?cron=...&lang=...`）。
- **16 种界面语言**，支持从右到左（RTL）的语言，可在页面右上角的标题栏中切换，选择会被记住。
- **GitHub 风格界面**（Primer 配色、浅色/深色主题），无需构建步骤、无任何依赖。
- 支持列表（`1,15`）、范围（`1-5`）、步长（`*/15`、`2-10/2`），以及月份和星期的名称写法（`JAN`、`MON-FRI`）。

## 语法

| 字段 | 允许的值 | 特殊字符 |
| --- | --- | --- |
| 分钟 | 0–59 | `*` `,` `-` `/` |
| 小时 | 0–23 | `*` `,` `-` `/` |
| 日期 | 1–31 | `*` `,` `-` `/` |
| 月份 | 1–12 或 `JAN`–`DEC` | `*` `,` `-` `/` |
| 星期 | 0–7 或 `SUN`–`SAT`（`0` 和 `7` 都表示周日） | `*` `,` `-` `/` |

> [!TIP]
> 当日期和星期**都被限制**（两者都不是 `*`）时，任意一个字段匹配都会触发运行——这是 GitHub Actions 使用的标准 cron「或」（OR）语义。例如，`0 0 13 * 5` 会在每月 13 日运行，**并且**在每个星期五运行。

## 示例

| 表达式 | 说明 |
| --- | --- |
| `0 9 * * 1` | 每周一 UTC 09:00 |
| `*/15 * * * *` | 每 15 分钟 |
| `30 6 * * 1-5` | 周一至周五 UTC 06:30 |
| `0 0 1 * *` | 每月 1 日 UTC 00:00 |
| `0 12 * JAN MON` | 1 月的每个星期一 UTC 12:00 |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## 工作原理

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## 本地使用

无需任何构建步骤——本站就是纯粹的 HTML、CSS 和 JavaScript。用任意静态服务器托管该文件夹即可：

```bash
python3 -m http.server 8000
# or
npx serve .
```

然后在浏览器中打开 <http://localhost:8000>。

## 项目结构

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

## 测试

cron 逻辑不依赖任何框架，并使用 Node.js 内置测试运行器进行测试：

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## 注意事项

> [!WARNING]
> GitHub Actions 不保证每五分钟执行一次以上，而且在高负载期间定时任务可能会延迟。此外，定时工作流只会从默认分支运行，并且在 fork 中若仓库 60 天无活动，将被自动禁用。

> [!IMPORTANT]
> cron 定时任务的评估始终使用 UTC，与仓库所有者的时区无关。请务必显式换算——例如，UTC 09:00 在冬季是基辅时间 11:00（UTC+2），在夏季是 12:00（UTC+3，夏令时）。

## 许可证

采用 [Apache License 2.0](LICENSE) 许可。详见 `LICENSE` 文件。
