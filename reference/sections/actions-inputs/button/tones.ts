import type { ButtonSize, Tone } from "../../../parts/buttons.ts";
import type { IconName } from "../../../parts/icons.ts";
import { controlState, extendStates, interactionStates, named, type ControlState, type StateTable } from "../../../parts/states.ts";

export interface ToneSample {
  readonly tone: Tone;
  readonly raised: boolean;
  readonly label: string;
  readonly icon: IconName;
}

export const buttonTones: StateTable<ToneSample> = {
  "Primary, flat": { tone: "primary", raised: false, label: "Save", icon: "check" },
  "Primary, raised": { tone: "primary", raised: true, label: "Save", icon: "check" },
  Secondary: { tone: "secondary", raised: false, label: "Export", icon: "arrow" },
  Ghost: { tone: "ghost", raised: false, label: "Skip", icon: "arrow" },
  Inverse: { tone: "inverse", raised: false, label: "Open", icon: "arrow" },
  Danger: { tone: "danger", raised: false, label: "Delete", icon: "trash" },
};

export const iconButtonTones: StateTable<Omit<ToneSample, "raised">> = {
  Primary: { tone: "primary", label: "New chat", icon: "plus" },
  Secondary: { tone: "secondary", label: "Search", icon: "search" },
  Ghost: { tone: "ghost", label: "Close", icon: "close" },
  Inverse: { tone: "inverse", label: "Open", icon: "arrow" },
  Danger: { tone: "danger", label: "Delete", icon: "trash" },
};

export const buttonSizes: StateTable<ButtonSize> = { Regular: "regular", Small: "small" };

export type IconButtonGrid =
  | { readonly kind: "tone"; readonly size: ButtonSize; readonly variants: typeof iconButtonTones }
  | { readonly kind: "toggle"; readonly variants: StateTable<boolean> }
  | { readonly kind: "back"; readonly variants: StateTable<{ readonly destination?: string }> };

export const iconButtonGrids: StateTable<IconButtonGrid> = {
  Regular: { kind: "tone", size: "regular", variants: iconButtonTones },
  Small: { kind: "tone", size: "small", variants: iconButtonTones },
  Toggle: { kind: "toggle", variants: { Off: false, On: true } },
  BackButton: { kind: "back", variants: { Arrow: {}, "With destination": { destination: "Projects" } } },
};

export type IconButtonShape =
  | { readonly kind: "tone"; readonly size: ButtonSize; readonly button: Omit<ToneSample, "raised"> }
  | { readonly kind: "toggle"; readonly on: boolean }
  | { readonly kind: "back"; readonly destination: string | undefined };

export function iconButtonShape(size: string, variant: string): IconButtonShape {
  const layout = named(iconButtonGrids, size);
  if (layout.kind === "tone") return { kind: "tone", size: layout.size, button: named(layout.variants, variant) };
  if (layout.kind === "toggle") return { kind: "toggle", on: named(layout.variants, variant) };
  return { kind: "back", destination: named(layout.variants, variant).destination };
}

export interface ButtonState extends ControlState {
  readonly busy: boolean;
}

export const buttonStates: StateTable<ButtonState> = {
  ...extendStates(interactionStates, { busy: false }),
  Loading: { ...controlState("Rest"), busy: true },
};
