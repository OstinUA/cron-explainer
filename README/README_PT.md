# Explicador de Cron do GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> As programações no GitHub Actions **sempre são executadas em UTC**. Esta ferramenta explica uma expressão cron em linguagem simples e mostra cada próxima execução em UTC e convertida para o seu fuso horário local, para que não haja surpresas antes de você confirmar um workflow.

Um explicador interativo e sem dependências da sintaxe cron de 5 campos usada por `on.schedule` em workflows do GitHub Actions. Cole uma expressão e a página a decompõe instantaneamente campo a campo, a descreve em palavras, lista as próximas execuções e gera um trecho YAML pronto para colar.

## Recursos

- **Descrição em linguagem simples** de qualquer expressão de 5 campos; por exemplo, `30 6 * * 1-5` se torna “em dias úteis às 06:30 UTC”.
- **Detalhamento campo a campo** com validação individual por campo — campos inválidos são destacados imediatamente.
- **Próximas execuções** em UTC e no seu fuso horário local, com tempos relativos (“daqui a 2 horas”).
- **Cópia com um clique**: a expressão pura e um trecho YAML de programação do GitHub Actions pronto para uso.
- **URLs compartilháveis**: expressão, idioma e tema são codificados na string de consulta (`?cron=...&lang=...`).
- **16 idiomas de interface** com suporte a RTL, alternáveis no canto superior direito do cabeçalho; a escolha é lembrada.
- **Interface no estilo do GitHub** (cores Primer, temas claro e escuro) sem etapa de build e sem dependências.
- Suporta listas (`1,15`), intervalos (`1-5`), passos (`*/15`, `2-10/2`) e nomes de meses e dias da semana (`JAN`, `MON-FRI`).

## Sintaxe

| Campo | Valores permitidos | Caracteres especiais |
| --- | --- | --- |
| Minuto | 0–59 | `*` `,` `-` `/` |
| Hora | 0–23 | `*` `,` `-` `/` |
| Dia do mês | 1–31 | `*` `,` `-` `/` |
| Mês | 1–12 ou `JAN`–`DEC` | `*` `,` `-` `/` |
| Dia da semana | 0–7 ou `SUN`–`SAT` (`0` e `7` são ambos domingo) | `*` `,` `-` `/` |

> [!TIP]
> Quando **tanto** o dia do mês **quanto** o dia da semana estão restritos (nenhum deles é `*`), uma execução acontece quando **qualquer um** dos campos corresponde — é a semântica OR padrão do cron usada pelo GitHub Actions. Por exemplo, `0 0 13 * 5` é executado no dia 13 de cada mês **e** em todas as sextas-feiras.

## Exemplos

| Expressão | Descrição |
| --- | --- |
| `0 9 * * 1` | Toda segunda-feira às 09:00 UTC |
| `*/15 * * * *` | A cada 15 minutos |
| `30 6 * * 1-5` | De segunda a sexta-feira às 06:30 UTC |
| `0 0 1 * *` | Às 00:00 UTC no dia 1 de cada mês |
| `0 12 * JAN MON` | Toda segunda-feira em janeiro às 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Como funciona

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Uso local

Nenhuma etapa de build é necessária — o site é HTML, CSS e JavaScript puros. Sirva a pasta com qualquer servidor estático:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Depois abra <http://localhost:8000> no seu navegador.

## Estrutura do projeto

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

## Testes

A lógica cron não depende de frameworks e é coberta por testes usando o executor de testes integrado do Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Notas

> [!WARNING]
> O GitHub Actions não garante a execução com frequência menor que cinco minutos, e as programações podem atrasar em períodos de alta carga. Workflows agendados também só são executados a partir da branch padrão e são desativados automaticamente após 60 dias sem atividade em forks do repositório.

> [!IMPORTANT]
> As programações cron são avaliadas em UTC independentemente do fuso horário do proprietário do repositório. Converta sempre explicitamente — por exemplo, 09:00 UTC são 11:00 em Kiev (UTC+2) no inverno e 12:00 no verão (UTC+3, horário de verão).

## Licença

Licenciado sob a [Apache License 2.0](LICENSE). Consulte o arquivo `LICENSE` para detalhes.
