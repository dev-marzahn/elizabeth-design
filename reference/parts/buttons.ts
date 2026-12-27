import type { IconSize } from "./icons.ts";
import { controlSizeRules, type ControlSize, type ControlSizeRules } from "./sizes.ts";

export type Tone = "filled" | "tonal" | "outlined" | "text" | "inverse" | "danger" | "danger-tonal";
export type ButtonSize = ControlSize;
export type ButtonShape = "round" | "square";
export type IconButtonWidth = "narrow" | "uniform" | "wide";

const tonesWithoutContainer: ReadonlySet<Tone> = new Set(["outlined", "text"]);

export function hasContainer(tone: Tone): boolean {
  return !tonesWithoutContainer.has(tone);
}

export function carriesChip(tone: Tone): boolean {
  return tone === "filled";
}

interface ButtonSizeRules extends ControlSizeRules {
  readonly chipIcon: IconSize;
  readonly iconOnly: IconSize;
}

export const sizeRules: Readonly<Record<ButtonSize, ButtonSizeRules>> = {
  xs: { ...controlSizeRules.xs, chipIcon: "inline", iconOnly: "small" },
  s: { ...controlSizeRules.s, chipIcon: "inline", iconOnly: "default" },
  m: { ...controlSizeRules.m, chipIcon: "small", iconOnly: "default" },
};
