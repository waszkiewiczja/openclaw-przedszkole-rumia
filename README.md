# Kalkulator opłat przedszkole

Kalkulator miesięcznych opłat za [przedszkole rumia](https://akademiamistrzowzabawy.pl/) Akademia Mistrzów Zabawy. Uwzględnia czesne, posiłki, zajęcia dodatkowe i zniżki.

# Kindergarten fee calculator

A monthly fee calculator for the Akademia Mistrzów Zabawy kindergarten in Rumia. Includes tuition, meals, extra activities and discounts.

## What it adds

- Agent tool: `calculate_przedszkole`
- Text command: `/przedszkole [13|15|18] [posiłki:DNI] [opcje...]`

Example prompts:

- `Oblicz opłatę za przedszkole do 15:00 z posiłkami 20 dni i zajęciami tanecznymi`
- `/przedszkole 15 posiłki:20 taniec`
- `/przedszkole 18 posiłki:20 taniec tus kodowanie rodzeństwo`

## Cennik

| Godziny opieki | Czesne |
| -------------- | ------ |
| do 13:00       | 490 zł |
| do 15:00       | 600 zł |
| do 18:00       | 710 zł |

| Zajęcia dodatkowe       | Cena/mies.  |
| ----------------------- | ----------- |
| Posiłki                 | 16 zł/dzień |
| Zajęcia taneczne        | 40 zł       |
| TUS                     | 160 zł      |
| Terapia ręki            | 140 zł      |
| Zaburzenia koncentracji | 190 zł      |
| Sensoterapia            | 240 zł      |
| Kodowanie               | 50 zł       |

| Zniżka              | Wartość     |
| ------------------- | ----------- |
| Drugie dziecko      | -15% czesne |
| Polecenie znajomych | -10% czesne |

## Install from a local folder

```bash
openclaw plugins install ./path/to/openclaw-przedszkole
openclaw gateway restart
```

## Example config

Put this under your OpenClaw config:

```json5
{
  plugins: {
    enabled: true,
    allow: ["przedszkole"],
    entries: {
      przedszkole: {
        enabled: true,
        config: {
          defaultHours: "13",
        },
      },
    },
  },
}
```

If your tool policy is restrictive, allow either the plugin id `przedszkole` or the tool name `calculate_przedszkole`.

## Tool output

The tool returns:

- a breakdown of all fees (tuition, discounts, meals, extras)
- the total monthly amount

## Development

```bash
npm install
npm run typecheck
npm run build
```
