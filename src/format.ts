import type { CalculationResult, CalculationPayload } from "./types.js";

export function buildPayload(result: CalculationResult): CalculationPayload {
  return {
    breakdown: result.lines.map(
      (l) => `${l.label}: ${l.amount >= 0 ? "" : ""}${l.amount} zł`,
    ),
    total: `${result.total} zł`,
  };
}

export function formatPayloadAsText(payload: CalculationPayload): string {
  const lines = [
    ...payload.breakdown,
    "",
    `Razem miesięcznie: ${payload.total}`,
  ];

  return lines.join("\n");
}
