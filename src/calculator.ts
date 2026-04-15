import type {
  CalculationResult,
  ExtraActivities,
  Discounts,
  HoursOption,
} from "./types.js";

const TUITION: Record<HoursOption, number> = {
  "13": 490,
  "15": 600,
  "18": 710,
};

const MEAL_PRICE_PER_DAY = 16;

const EXTRA_PRICES: Record<
  keyof ExtraActivities,
  { label: string; price: number }
> = {
  dance: { label: "Zajęcia taneczne", price: 40 },
  tus: { label: "TUS", price: 160 },
  handTherapy: { label: "Terapia ręki", price: 140 },
  concentration: { label: "Zaburzenia koncentracji", price: 190 },
  sensotherapy: { label: "Sensoterapia", price: 240 },
  coding: { label: "Kodowanie", price: 50 },
};

const SIBLING_DISCOUNT = 0.15;
const REFERRAL_DISCOUNT = 0.1;

export function isValidHoursOption(value: unknown): value is HoursOption {
  return value === "13" || value === "15" || value === "18";
}

export function calculate(
  hours: HoursOption,
  mealDays: number,
  extras: ExtraActivities,
  discounts: Discounts,
): CalculationResult {
  const lines: CalculationResult["lines"] = [];

  const tuition = TUITION[hours];
  lines.push({ label: "Czesne", amount: tuition });

  let discountTotal = 0;

  if (discounts.sibling) {
    const d = Math.round(tuition * SIBLING_DISCOUNT);
    discountTotal += d;
    lines.push({ label: "Zniżka rodzeństwo (-15%)", amount: -d });
  }

  if (discounts.referral) {
    const d = Math.round(tuition * REFERRAL_DISCOUNT);
    discountTotal += d;
    lines.push({ label: "Zniżka polecenie (-10%)", amount: -d });
  }

  const tuitionAfterDiscount = tuition - discountTotal;

  let mealsTotal = 0;
  if (mealDays > 0) {
    const days = Math.max(1, Math.min(23, mealDays));
    mealsTotal = days * MEAL_PRICE_PER_DAY;
    lines.push({
      label: `Posiłki (${days} dni × ${MEAL_PRICE_PER_DAY} zł)`,
      amount: mealsTotal,
    });
  }

  let extrasTotal = 0;
  for (const [key, enabled] of Object.entries(extras)) {
    if (enabled && key in EXTRA_PRICES) {
      const info = EXTRA_PRICES[key as keyof ExtraActivities];
      extrasTotal += info.price;
      lines.push({ label: info.label, amount: info.price });
    }
  }

  const total = tuitionAfterDiscount + mealsTotal + extrasTotal;

  return { lines, total };
}
