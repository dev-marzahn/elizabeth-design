import type { ButtonShape, ButtonSize, IconButtonWidth, Tone } from "../../../parts/buttons.ts";
import type { IconName } from "../../../parts/icons.ts";
import { controlState, extendStates, interactionStates, named, type ControlState, type StateTable } from "../../../parts/states.ts";

export interface ToneSample {
  readonly tone: Tone;
  readonly label: string;
  readonly icon: IconName;
}

export const buttonTones: StateTable<ToneSample> = {
  Filled: { tone: "filled", label: "Save", icon: "check" },
  Tonal: { tone: "tonal", label: "Duplicate", icon: "copy" },
  Outlined: { tone: "outlined", label: "Export", icon: "arrow" },
  Text: { tone: "text", label: "Skip", icon: "arrow" },
  Inverse: { tone: "inverse", label: "Open", icon: "arrow" },
  Danger: { tone: "danger", label: "Delete", icon: "trash" },
  "Danger, tonal": { tone: "danger-tonal", label: "Discard", icon: "close" },
};

export const iconButtonTones: StateTable<ToneSample> = {
  Filled: { tone: "filled", label: "New chat", icon: "plus" },
  Tonal: { tone: "tonal", label: "Copy", icon: "copy" },
  Outlined: { tone: "outlined", label: "Search", icon: "search" },
  Text: { tone: "text", label: "Close", icon: "close" },
  Inverse: { tone: "inverse", label: "Open", icon: "arrow" },
  Danger: { tone: "danger", label: "Delete", icon: "trash" },
  "Danger, tonal": { tone: "danger-tonal", label: "Discard", icon: "close" },
};

export interface ToggleSample {
  readonly tone: Tone;
  readonly on: boolean;
}

const toggles: StateTable<ToggleSample> = {
  "Text, off": { tone: "text", on: false },
  "Text, on": { tone: "text", on: true },
  "Filled, off": { tone: "filled", on: false },
  "Filled, on": { tone: "filled", on: true },
  "Tonal, off": { tone: "tonal", on: false },
  "Tonal, on": { tone: "tonal", on: true },
  "Outlined, off": { tone: "outlined", on: false },
  "Outlined, on": { tone: "outlined", on: true },
};

const widths: StateTable<IconButtonWidth> = { Narrow: "narrow", Uniform: "uniform", Wide: "wide" };

export interface ButtonForm {
  readonly size: ButtonSize;
  readonly shape: ButtonShape;
}

export const buttonForms: StateTable<ButtonForm> = {
  XS: { size: "xs", shape: "round" },
  S: { size: "s", shape: "round" },
  M: { size: "m", shape: "round" },
  "S, square": { size: "s", shape: "square" },
};

export const addButtonSizes: StateTable<ButtonSize> = { XS: "xs", S: "s", M: "m" };

export type IconButtonGrid =
  | { readonly kind: "tone"; readonly size: ButtonSize; readonly variants: typeof iconButtonTones }
  | { readonly kind: "toggle"; readonly variants: typeof toggles }
  | { readonly kind: "width"; readonly variants: typeof widths }
  | { readonly kind: "back"; readonly variants: StateTable<{ readonly destination?: string }> };

export const iconButtonGrids: StateTable<IconButtonGrid> = {
  XS: { kind: "tone", size: "xs", variants: iconButtonTones },
  S: { kind: "tone", size: "s", variants: iconButtonTones },
  M: { kind: "tone", size: "m", variants: iconButtonTones },
  Toggle: { kind: "toggle", variants: toggles },
  Width: { kind: "width", variants: widths },
  BackButton: { kind: "back", variants: { Arrow: {}, "With destination": { destination: "Projects" } } },
};

export type IconButtonShape =
  | { readonly kind: "tone"; readonly size: ButtonSize; readonly button: ToneSample }
  | { readonly kind: "toggle"; readonly toggle: ToggleSample }
  | { readonly kind: "width"; readonly width: IconButtonWidth }
  | { readonly kind: "back"; readonly destination: string | undefined };

export function iconButtonShape(size: string, variant: string): IconButtonShape {
  const layout = named(iconButtonGrids, size);
  if (layout.kind === "tone") return { kind: "tone", size: layout.size, button: named(layout.variants, variant) };
  if (layout.kind === "toggle") return { kind: "toggle", toggle: named(layout.variants, variant) };
  if (layout.kind === "width") return { kind: "width", width: named(layout.variants, variant) };
  return { kind: "back", destination: named(layout.variants, variant).destination };
}

export interface ButtonState extends ControlState {
  readonly busy: boolean;
}

export const buttonStates: StateTable<ButtonState> = {
  ...extendStates(interactionStates, { busy: false }),
  Loading: { ...controlState("Rest"), busy: true },
};
