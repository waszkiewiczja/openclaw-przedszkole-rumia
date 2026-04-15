import {
  definePluginEntry,
  type OpenClawPluginApi,
} from "openclaw/plugin-sdk/plugin-entry";
import { resolvePluginConfig } from "./config.js";
import { calculate, isValidHoursOption } from "./calculator.js";
import { buildPayload, formatPayloadAsText } from "./format.js";
import type { CalculateParams, ExtraActivities, Discounts } from "./types.js";

const toolParameters = {
  type: "object",
  additionalProperties: false,
  properties: {
    hours: {
      type: "string",
      enum: ["13", "15", "18"],
      description:
        'Godziny opieki: "13" (do 13:00 – 490 zł), "15" (do 15:00 – 600 zł), "18" (do 18:00 – 710 zł).',
    },
    mealDays: {
      type: "integer",
      minimum: 0,
      maximum: 23,
      description:
        "Liczba dni z posiłkami w miesiącu (16 zł/dzień). 0 = brak posiłków.",
    },
    dance: {
      type: "boolean",
      description: "Zajęcia taneczne (40 zł/mies.).",
    },
    tus: {
      type: "boolean",
      description: "TUS – Trening Umiejętności Społecznych (160 zł/mies.).",
    },
    handTherapy: {
      type: "boolean",
      description: "Terapia ręki (140 zł/mies.).",
    },
    concentration: {
      type: "boolean",
      description: "Zaburzenia koncentracji (190 zł/mies.).",
    },
    sensotherapy: {
      type: "boolean",
      description: "Sensoterapia (240 zł/mies.).",
    },
    coding: {
      type: "boolean",
      description: "Kodowanie (50 zł/mies.).",
    },
    sibling: {
      type: "boolean",
      description: "Drugie dziecko w przedszkolu (-15% czesne).",
    },
    referral: {
      type: "boolean",
      description: "Polecenie znajomych (-10% czesne).",
    },
  },
  required: [],
} as const;

export default definePluginEntry({
  id: "przedszkole",
  name: "Kalkulator opłat przedszkole",
  description:
    "Calculate monthly kindergarten fees for Akademia Mistrzów Zabawy. Tool and /przedszkole command for OpenClaw.",
  register(api: OpenClawPluginApi) {
    const config = resolvePluginConfig(api.pluginConfig);

    api.registerTool({
      name: "calculate_przedszkole",
      label: "Kalkulator opłat przedszkole",
      description:
        "Oblicza miesięczne opłaty za przedszkole Akademia Mistrzów Zabawy w Rumii.",
      parameters: toolParameters,
      async execute(_toolCallId: string, params: Record<string, unknown>) {
        const parsed = parseToolParams(params, config);
        const payload = runCalculation(parsed, config);
        return {
          content: [
            {
              type: "text" as const,
              text: formatPayloadAsText(payload),
            },
          ],
          details: payload,
        };
      },
    });

    api.registerCommand({
      name: "przedszkole",
      description:
        "Oblicz opłaty za przedszkole: /przedszkole [13|15|18] [posiłki:DNI] [taniec] [tus] [reka] [koncentracja] [sensoterapia] [kodowanie] [rodzeństwo] [polecenie]",
      acceptsArgs: true,
      handler: (ctx: { args?: string }) => {
        const raw = ctx.args?.trim() ?? "";

        if (!raw) {
          return {
            text: [
              "Użycie: /przedszkole [13|15|18] [posiłki:DNI] [opcje...]",
              "",
              "Godziny: 13 (490 zł), 15 (600 zł), 18 (710 zł)",
              "Opcje: posiłki:20, taniec, tus, reka, koncentracja, sensoterapia, kodowanie, rodzeństwo, polecenie",
              "",
              "Przykład: /przedszkole 15 posiłki:20 taniec rodzeństwo",
            ].join("\n"),
          };
        }

        const parts = raw.toLowerCase().split(/\s+/);
        const parsed = parseCommandArgs(parts, config);
        const payload = runCalculation(parsed, config);

        return { text: formatPayloadAsText(payload) };
      },
    });

    api.logger.info?.(
      "[przedszkole] Registered calculate_przedszkole tool and /przedszkole command",
    );
  },
});

function parseToolParams(
  params: Record<string, unknown>,
  config: ReturnType<typeof resolvePluginConfig>,
): CalculateParams {
  const hours = isValidHoursOption(params.hours)
    ? params.hours
    : config.defaultHours;

  const mealDays =
    typeof params.mealDays === "number" && Number.isInteger(params.mealDays)
      ? params.mealDays
      : 0;

  const extras: ExtraActivities = {
    dance: params.dance === true,
    tus: params.tus === true,
    handTherapy: params.handTherapy === true,
    concentration: params.concentration === true,
    sensotherapy: params.sensotherapy === true,
    coding: params.coding === true,
  };

  const discounts: Discounts = {
    sibling: params.sibling === true,
    referral: params.referral === true,
  };

  return { hours, mealDays, extras, discounts };
}

function parseCommandArgs(
  parts: string[],
  config: ReturnType<typeof resolvePluginConfig>,
): CalculateParams {
  let hours = config.defaultHours;
  let mealDays = 0;
  const extras: ExtraActivities = {};
  const discounts: Discounts = {};

  for (const part of parts) {
    if (isValidHoursOption(part)) {
      hours = part;
    } else if (part.startsWith("posiłki:") || part.startsWith("posilki:")) {
      const days = Number.parseInt(part.split(":")[1] ?? "", 10);
      if (Number.isInteger(days) && days > 0) {
        mealDays = days;
      }
    } else if (part === "taniec") {
      extras.dance = true;
    } else if (part === "tus") {
      extras.tus = true;
    } else if (part === "reka" || part === "ręka") {
      extras.handTherapy = true;
    } else if (part === "koncentracja") {
      extras.concentration = true;
    } else if (part === "sensoterapia") {
      extras.sensotherapy = true;
    } else if (part === "kodowanie") {
      extras.coding = true;
    } else if (part === "rodzeństwo" || part === "rodzenstwo") {
      discounts.sibling = true;
    } else if (part === "polecenie") {
      discounts.referral = true;
    }
  }

  return { hours, mealDays, extras, discounts };
}

function runCalculation(
  params: CalculateParams,
  config: ReturnType<typeof resolvePluginConfig>,
) {
  const hours = isValidHoursOption(params.hours)
    ? params.hours
    : config.defaultHours;

  const mealDays =
    typeof params.mealDays === "number" && Number.isInteger(params.mealDays)
      ? Math.max(0, Math.min(23, params.mealDays))
      : 0;

  const result = calculate(
    hours,
    mealDays,
    params.extras ?? {},
    params.discounts ?? {},
  );
  return buildPayload(result);
}
