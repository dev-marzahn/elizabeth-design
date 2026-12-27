import type { IconSize } from "./icons.ts";

export type ControlSize = "xs" | "s" | "m";

type LabelTypeRole = "type-label-large" | "type-title-medium";

export interface ControlSizeRules {
  readonly labelType: LabelTypeRole;
  readonly icon: IconSize;
}

export const controlSizeRules: Readonly<Record<ControlSize, ControlSizeRules>> = {
  xs: { labelType: "type-label-large", icon: "small" },
  s: { labelType: "type-label-large", icon: "small" },
  m: { labelType: "type-title-medium", icon: "default" },
};
