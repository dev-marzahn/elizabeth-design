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

export interface IconButtonSampleProps extends ToneSample {
  readonly size?: ButtonSize;
  readonly on?: boolean;
  readonly width?: IconButtonWidth;
}

const iconButtonTones: StateTable<ToneSample> = {
  Filled: { tone: "filled", label: "New chat", icon: "plus" },
  Tonal: { tone: "tonal", label: "Copy", icon: "copy" },
  Outlined: { tone: "outlined", label: "Search", icon: "search" },
  Text: { tone: "text", label: "Close", icon: "close" },
  Inverse: { tone: "inverse", label: "Open", icon: "arrow" },
  Danger: { tone: "danger", label: "Delete", icon: "trash" },
  "Danger, tonal": { tone: "danger-tonal", label: "Discard", icon: "close" },
};

function iconButtonsAt(size: ButtonSize): StateTable<IconButtonSampleProps> {
  return Object.fromEntries(Object.entries(iconButtonTones).map(([name, sample]) => [name, { ...sample, size }]));
}

const pin = { icon: "pin", label: "Pin" } as const;

const toggles: StateTable<IconButtonSampleProps> = {
  "Text, off": { ...pin, tone: "text", on: false },
  "Text, on": { ...pin, tone: "text", on: true },
  "Filled, off": { ...pin, tone: "filled", on: false },
  "Filled, on": { ...pin, tone: "filled", on: true },
  "Tonal, off": { ...pin, tone: "tonal", on: false },
  "Tonal, on": { ...pin, tone: "tonal", on: true },
  "Outlined, off": { ...pin, tone: "outlined", on: false },
  "Outlined, on": { ...pin, tone: "outlined", on: true },
};

const copy = { tone: "tonal", icon: "copy", label: "Copy" } as const;

const widths: StateTable<IconButtonSampleProps> = {
  Narrow: { ...copy, width: "narrow" },
  Uniform: { ...copy, width: "uniform" },
  Wide: { ...copy, width: "wide" },
};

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
  | { readonly kind: "icon"; readonly variants: StateTable<IconButtonSampleProps> }
  | { readonly kind: "back"; readonly variants: StateTable<{ readonly destination?: string }> };

export const iconButtonGrids: StateTable<IconButtonGrid> = {
  XS: { kind: "icon", variants: iconButtonsAt("xs") },
  S: { kind: "icon", variants: iconButtonsAt("s") },
  M: { kind: "icon", variants: iconButtonsAt("m") },
  Toggle: { kind: "icon", variants: toggles },
  Width: { kind: "icon", variants: widths },
  BackButton: { kind: "back", variants: { Arrow: {}, "With destination": { destination: "Projects" } } },
};

export type IconButtonShape =
  | { readonly kind: "icon"; readonly button: IconButtonSampleProps }
  | { readonly kind: "back"; readonly destination: string | undefined };

export function iconButtonShape(size: string, variant: string): IconButtonShape {
  const layout = named(iconButtonGrids, size);
  if (layout.kind === "icon") return { kind: "icon", button: named(layout.variants, variant) };
  return { kind: "back", destination: named(layout.variants, variant).destination };
}

export interface ButtonState extends ControlState {
  readonly busy: boolean;
}

export const buttonStates: StateTable<ButtonState> = {
  ...extendStates(interactionStates, { busy: false }),
  Loading: { ...controlState("Rest"), busy: true },
};
