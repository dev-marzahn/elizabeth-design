import type { IconSize } from "./icons.ts";

export type Tone = "filled" | "tonal" | "outlined" | "text" | "inverse" | "danger" | "danger-tonal";
export type ButtonSize = "xs" | "s" | "m";
export type ButtonShape = "round" | "square";
export type IconButtonWidth = "narrow" | "uniform" | "wide";

const tonesWithoutContainer: ReadonlySet<Tone> = new Set(["outlined", "text"]);

export function hasContainer(tone: Tone): boolean {
  return !tonesWithoutContainer.has(tone);
}

export function carriesChip(tone: Tone): boolean {
  return tone === "filled";
}

type LabelTypeRole = "type-label-large" | "type-title-medium";

interface SizeRules {
  readonly labelType: LabelTypeRole;
  readonly icon: IconSize;
  readonly chipIcon: IconSize;
  readonly iconOnly: IconSize;
}

export const sizeRules: Readonly<Record<ButtonSize, SizeRules>> = {
  xs: { labelType: "type-label-large", icon: "small", chipIcon: "inline", iconOnly: "small" },
  s: { labelType: "type-label-large", icon: "small", chipIcon: "inline", iconOnly: "default" },
  m: { labelType: "type-title-medium", icon: "default", chipIcon: "small", iconOnly: "default" },
};
