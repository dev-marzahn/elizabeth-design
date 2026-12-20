import type { StateTable } from "../../../parts/states.ts";
import type { Range } from "./range.ts";

export const budget: Range = { min: 0, max: 500, step: 25, unit: "€" };

export const sliderVariants: StateTable<{ readonly value?: number }> = {
  Set: { value: 300 },
  Unset: {},
  "Out of range": { value: 650 },
};
