export type HoursOption = "13" | "15" | "18";

export interface ExtraActivities {
  dance?: boolean;
  tus?: boolean;
  handTherapy?: boolean;
  concentration?: boolean;
  sensotherapy?: boolean;
  coding?: boolean;
}

export interface Discounts {
  sibling?: boolean;
  referral?: boolean;
}

export interface CalculateParams {
  hours?: HoursOption;
  mealDays?: number;
  extras?: ExtraActivities;
  discounts?: Discounts;
}

export interface BreakdownLine {
  label: string;
  amount: number;
}

export interface CalculationResult {
  lines: BreakdownLine[];
  total: number;
}

export interface CalculationPayload {
  breakdown: string[];
  total: string;
}

export interface PluginConfig {
  defaultHours: HoursOption;
}
