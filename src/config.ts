import type { HoursOption, PluginConfig } from "./types.js";
import { isValidHoursOption } from "./calculator.js";

const DEFAULT_CONFIG: PluginConfig = {
  defaultHours: "13",
};

export function resolvePluginConfig(value: unknown): PluginConfig {
  if (!value || typeof value !== "object") {
    return DEFAULT_CONFIG;
  }

  const candidate = value as Partial<Record<keyof PluginConfig, unknown>>;
  const defaultHours = resolveHours(candidate.defaultHours);

  return { defaultHours };
}

function resolveHours(value: unknown): HoursOption {
  if (isValidHoursOption(value)) {
    return value;
  }

  return DEFAULT_CONFIG.defaultHours;
}
