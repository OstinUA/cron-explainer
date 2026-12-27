# Explicador de Cron para GitHub Actions

**Languages:** [English](https://github.com/OstinUA/cron-explainer/blob/main/README/README_EN.md) · [Українська](https://github.com/OstinUA/cron-explainer/blob/main/README/README_UK.md) · [Русский](https://github.com/OstinUA/cron-explainer/blob/main/README/README_RU.md) · [Español](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ES.md) · [Português](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PT.md) · [Deutsch](https://github.com/OstinUA/cron-explainer/blob/main/README/README_DE.md) · [Français](https://github.com/OstinUA/cron-explainer/blob/main/README/README_FR.md) · [Polski](https://github.com/OstinUA/cron-explainer/blob/main/README/README_PL.md) · [Čeština](https://github.com/OstinUA/cron-explainer/blob/main/README/README_CS.md) · [Nederlands](https://github.com/OstinUA/cron-explainer/blob/main/README/README_NL.md) · [Svenska](https://github.com/OstinUA/cron-explainer/blob/main/README/README_SV.md) · [Қазақша](https://github.com/OstinUA/cron-explainer/blob/main/README/README_KK.md) · [中文](https://github.com/OstinUA/cron-explainer/blob/main/README/README_ZH.md) · [日本語](https://github.com/OstinUA/cron-explainer/blob/main/README/README_JA.md)

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-live-brightgreen)](https://ostinua.github.io/cron-explainer/)
[![Vanilla JavaScript](https://img.shields.io/badge/Vanilla-JavaScript-yellow)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

> [!NOTE]
> Las programaciones en GitHub Actions **siempre se ejecutan en UTC**. Esta herramienta explica una expresión cron en lenguaje sencillo y muestra cada próxima ejecución en UTC y convertida a tu zona horaria local, para que no haya sorpresas antes de confirmar un workflow.

Un explicador interactivo y sin dependencias de la sintaxis cron de 5 campos utilizada por `on.schedule` en los workflows de GitHub Actions. Pega una expresión y la página la descompone al instante campo a campo, la describe con palabras, enumera las próximas ejecuciones y genera un fragmento YAML listo para pegar.

## Características

- **Descripción en lenguaje sencillo** de cualquier expresión de 5 campos; por ejemplo, `30 6 * * 1-5` se convierte en «entre semana a las 06:30 UTC».
- **Desglose campo a campo** con validación independiente por campo: los campos no válidos se resaltan de inmediato.
- **Próximas ejecuciones** en UTC y en tu zona horaria local, con tiempos relativos («dentro de 2 horas»).
- **Copia con un clic**: la expresión sin formato y un fragmento YAML de programación para GitHub Actions listo para usar.
- **URL compartibles**: la expresión, el idioma y el tema se codifican en la cadena de consulta (`?cron=...&lang=...`).
- **16 idiomas de interfaz** con compatibilidad con RTL, cambiables desde la esquina superior derecha del encabezado; la elección se recuerda.
- **Interfaz estilo GitHub** (colores Primer, temas claro y oscuro) sin paso de compilación y sin dependencias.
- Admite listas (`1,15`), rangos (`1-5`), pasos (`*/15`, `2-10/2`) y nombres de meses y días de la semana (`JAN`, `MON-FRI`).

## Sintaxis

| Campo | Valores permitidos | Caracteres especiales |
| --- | --- | --- |
| Minuto | 0–59 | `*` `,` `-` `/` |
| Hora | 0–23 | `*` `,` `-` `/` |
| Día del mes | 1–31 | `*` `,` `-` `/` |
| Mes | 1–12 o `JAN`–`DEC` | `*` `,` `-` `/` |
| Día de la semana | 0–7 o `SUN`–`SAT` (`0` y `7` son ambos domingo) | `*` `,` `-` `/` |

> [!TIP]
> Cuando **tanto** el día del mes **como** el día de la semana están restringidos (ninguno es `*`), una ejecución ocurre cuando coincide **cualquiera** de los dos campos: es la semántica OR estándar de cron que utiliza GitHub Actions. Por ejemplo, `0 0 13 * 5` se ejecuta el día 13 de cada mes **y** todos los viernes.

## Ejemplos

| Expresión | Descripción |
| --- | --- |
| `0 9 * * 1` | Cada lunes a las 09:00 UTC |
| `*/15 * * * *` | Cada 15 minutos |
| `30 6 * * 1-5` | De lunes a viernes a las 06:30 UTC |
| `0 0 1 * *` | A las 00:00 UTC el día 1 de cada mes |
| `0 12 * JAN MON` | Cada lunes de enero a las 12:00 UTC |

```yaml
on:
  schedule:
    - cron: '30 6 * * 1-5' # Weekdays at 06:30 UTC
```

## Cómo funciona

```mermaid
flowchart LR
    A[Cron expression] --> B[Parse and validate]
    B --> C[Plain-language description]
    B --> D[Next runs in UTC and local time]
    C --> E[YAML snippet]
    D --> E
```

## Uso local

No se necesita ningún paso de compilación: el sitio es HTML, CSS y JavaScript puros. Sirve la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8000
# or
npx serve .
```

Después abre <http://localhost:8000> en tu navegador.

## Estructura del proyecto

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

## Pruebas

La lógica cron no depende de ningún framework y está cubierta por pruebas con el ejecutor de pruebas integrado de Node.js:

```bash
npm test
# or directly:
node --test tests/cron.test.js
```

## Notas

> [!WARNING]
> GitHub Actions no garantiza la ejecución más frecuente que cada cinco minutos, y las programaciones pueden retrasarse en períodos de alta carga. Los workflows programados también solo se ejecutan desde la rama predeterminada y se desactivan automáticamente tras 60 días sin actividad en repositorios bifurcados.

> [!IMPORTANT]
> Las programaciones cron se evalúan en UTC independientemente de la zona horaria del propietario del repositorio. Convierte siempre de forma explícita: por ejemplo, las 09:00 UTC son las 11:00 en Kiev (UTC+2) en invierno y las 12:00 en verano (UTC+3, horario de verano).

## Licencia

Licencia [Apache License 2.0](LICENSE). Consulta el archivo `LICENSE` para más detalles.
