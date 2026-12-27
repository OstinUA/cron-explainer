# Explicateur Cron GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Dans GitHub Actions, les planifications **s’exécutent toujours en UTC**. Cet outil explique une expression cron en langage simple et affiche chaque prochaine exécution en UTC et convertie dans votre fuseau horaire local, afin d’éviter toute surprise avant de valider un workflow.

Un explicateur interactif et sans dépendances de la syntaxe cron à 5 champs utilisée par `on.schedule` dans les workflows GitHub Actions. Collez une expression et la page la décompose instantanément champ par champ, la décrit en mots, liste les prochaines exécutions et génère un extrait YAML prêt à coller.

## Fonctionnalités

- **Description en langage simple** de toute expression à 5 champs ; par exemple, `30 6 * * 1-5` devient « en semaine à 06:30 UTC ».
- **Détail champ par champ** avec validation individuelle de chaque champ — les champs invalides sont immédiatement mis en évidence.
- **Prochaines exécutions** en UTC et dans votre fuseau horaire local, avec des heures relatives (« dans 2 heures »).
- **Copie en un clic** : l’expression brute et un extrait YAML de planification GitHub Actions prêt à l’emploi.
- **URL partageables** : l’expression, la langue et le thème sont encodés dans la chaîne de requête (`?cron=...&lang=...`).
- **16 langues d’interface** avec prise en charge RTL, modifiables dans le coin supérieur droit de l’en-tête ; le choix est mémorisé.
- **Interface au style GitHub** (couleurs Primer, thèmes clair et sombre) sans étape de build ni dépendance.
- Prend en charge les listes (`1,15`), les plages (`1-5`), les pas (`*/15`, `2-10/2`) et les noms de mois et de jours de la semaine (`JAN`, `MON-FRI`).

## Syntaxe

| Champ | Valeurs autorisées | Caractères spéciaux |
| --- | --- | --- |
| Minute | 0–59 | `*` `,` `-` `/` |
| Heure | 0–23 | `*` `,` `-` `/` |
| Jour du mois | 1–31 | `*` `,` `-` `/` |
| Mois | 1–12 ou `JAN`–`DEC` | `*` `,` `-` `/` |
| Jour de la semaine | 0–7 ou `SUN`–`SAT` (`0` et `7` désignent tous deux le dimanche) | `*` `,` `-` `/` |

> [!TIP]
> Lorsque **le jour du mois et le jour de la semaine sont tous deux restreints** (aucun n’est `*`), une exécution a lieu dès que **l’un ou l’autre** champ correspond — c’est la sémantique OR standard de cron utilisée par GitHub Actions. Par exemple, `0 0 13 * 5` s’exécute le 13 de chaque mois **et** chaque vendredi.

## Exemples

| Expression | Description |
| --- | --- |
| `0 9 * * 1` | Chaque lundi à 09:00 UTC |
| `*/15 * * * *` | Toutes les 15 minutes |
| `30 6 * * 1-5` | Du lundi au vendredi à 06:30 UTC |
| `0 0 1 * *` | À 00:00 UTC le 1er de chaque mois |
| `0 12 * JAN MON` | Chaque lundi en janvier à 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Fonctionnement

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Utilisation en local

Aucune étape de build n’est requise — le site est constitué de HTML, CSS et JavaScript purs. Servez le dossier avec n’importe quel serveur statique :

```bash
python3 -m http.server 8000
# or
npx serve .
```

Ouvrez ensuite <http://localhost:8000> dans votre navigateur.

## Structure du projet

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

La logique cron ne dépend d’aucun framework et est couverte par des tests utilisant le lanceur de tests intégré à Node.js :

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Remarques

> [!WARNING]
> GitHub Actions ne garantit pas une exécution plus fréquente que toutes les cinq minutes, et les planifications peuvent être retardées en période de forte charge. Les workflows planifiés ne s’exécutent en outre qu’à partir de la branche par défaut et sont automatiquement désactivés après 60 jours sans activité dans les forks.

> [!IMPORTANT]
> Les planifications cron sont évaluées en UTC indépendamment du fuseau horaire du propriétaire du dépôt. Convertissez toujours explicitement — par exemple, 09:00 UTC correspond à 11:00 à Kiev (UTC+2) en hiver et à 12:00 en été (UTC+3, heure d’été).

## Licence

Licence [Apache License 2.0](LICENSE). Voir le fichier `LICENSE` pour plus de détails.
