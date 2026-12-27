# GitHub Actions Cron 解説ツール

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> GitHub Actions のスケジュールは**常に UTC で実行されます**。このツールは cron 式を平易な言葉で説明し、今後の実行時刻を UTC とあなたのローカルタイムゾーンに換算して表示します。そのため、ワークフローをコミットする前に想定外の時刻になることはありません。

GitHub Actions ワークフローの `on.schedule` で使用される 5 フィールドの cron 構文を説明する、依存関係のないインタラクティブなツールです。式を貼り付けるだけで、ページがフィールドごとに即座に分解し、言葉で説明し、今後の実行時刻を一覧表示し、そのまま貼り付けられる YAML スニペットを生成します。

## 機能

- **平易な言葉による説明**：任意の 5 フィールド式を説明します。たとえば `30 6 * * 1-5` は「平日 06:30 UTC」となります。
- **フィールドごとの内訳**とフィールド単位の検証——無効なフィールドはただちにハイライトされます。
- **今後の実行時刻**を UTC とローカルタイムゾーンで表示し、相対時刻（「2 時間後」など）も付きます。
- **ワンクリックコピー**：式そのものと、そのまま使える GitHub Actions 用 YAML スケジュールスニペットをコピーできます。
- **共有可能な URL**：式・言語・テーマがクエリ文字列にエンコードされます（`?cron=...&lang=...`）。
- **16 のインターフェース言語**（RTL 言語にも対応）をヘッダー右上で切り替え可能で、選択は記憶されます。
- **GitHub スタイルのインターフェース**（Primer カラー、ライト/ダークテーマ）で、ビルドステップも依存関係も不要です。
- リスト（`1,15`）、範囲（`1-5`）、ステップ（`*/15`、`2-10/2`）、月名・曜日名（`JAN`、`MON-FRI`）に対応しています。

## 構文

| フィールド | 使用可能な値 | 特殊文字 |
| --- | --- | --- |
| 分 | 0–59 | `*` `,` `-` `/` |
| 時 | 0–23 | `*` `,` `-` `/` |
| 日（月内） | 1–31 | `*` `,` `-` `/` |
| 月 | 1–12 または `JAN`–`DEC` | `*` `,` `-` `/` |
| 曜日 | 0–7 または `SUN`–`SAT`（`0` と `7` はどちらも日曜日） | `*` `,` `-` `/` |

> [!TIP]
> 日（月内）と曜日の**両方が**制限されている場合（どちらも `*` でない場合）、**いずれか一方**のフィールドが一致すれば実行されます——これは GitHub Actions が使う標準の cron OR セマンティクスです。たとえば `0 0 13 * 5` は毎月 13 日**と**毎週金曜日に実行されます。

## 例

| 式 | 説明 |
| --- | --- |
| `0 9 * * 1` | 毎週月曜日 09:00 UTC |
| `*/15 * * * *` | 15 分ごと |
| `30 6 * * 1-5` | 月曜日から金曜日まで 06:30 UTC |
| `0 0 1 * *` | 毎月 1 日 00:00 UTC |
| `0 12 * JAN MON` | 1 月の毎週月曜日 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## 仕組み

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## ローカルでの利用

ビルドステップは不要です——サイトは通常の HTML、CSS、JavaScript のみで構成されています。任意の静的サーバーでフォルダを配信してください：

```bash
python3 -m http.server 8000
# or
npx serve .
```

その後、ブラウザで <http://localhost:8000> を開いてください。

## プロジェクト構成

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

## テスト

cron ロジックはフレームワークに依存せず、Node.js の組み込みテストランナーによるテストでカバーされています：

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## 注意事項

> [!WARNING]
> GitHub Actions は 5 分未満の間隔での実行を保証せず、高負荷時にはスケジュールが遅延することがあります。また、スケジュールされたワークフローはデフォルトブランチからのみ実行され、フォークではリポジトリのアクティビティが 60 日ない場合に自動的に無効化されます。

> [!IMPORTANT]
> cron スケジュールはリポジトリ所有者のタイムゾーンにかかわらず UTC で評価されます。常に明示的に換算してください——たとえば UTC 09:00 は冬のキーウでは 11:00（UTC+2）、夏では 12:00（UTC+3、夏時間）です。

## ライセンス

[Apache License 2.0](LICENSE) のもとでライセンスされています。詳細は `LICENSE` ファイルをご覧ください。
