import type { ComparisonSize } from "../../../src/entry.ts";

export type Look = "hover" | "focus" | "pressed";

export interface ControlState {
  readonly look: Look | undefined;
  readonly disabled: boolean;
}

export type StateTable<State> = Readonly<Record<string, State>>;

export function controlState(changes: Partial<ControlState> = {}): ControlState {
  return { look: undefined, disabled: false, ...changes };
}

export function extendStates<Extra extends object>(table: StateTable<ControlState>, extra: Extra): StateTable<ControlState & Extra> {
  return Object.fromEntries(Object.entries(table).map(([name, state]) => [name, { ...state, ...extra }]));
}

export const typingStates: StateTable<ControlState> = {
  Rest: controlState(),
  Hover: controlState({ look: "hover" }),
  Focus: controlState({ look: "focus" }),
  Disabled: controlState({ disabled: true }),
};

export const interactionStates: StateTable<ControlState> = {
  Rest: controlState(),
  Hover: controlState({ look: "hover" }),
  Focus: controlState({ look: "focus" }),
  Pressed: controlState({ look: "pressed" }),
  Disabled: controlState({ disabled: true }),
};

export function lookClass(look: Look | undefined): string | undefined {
  return look && `is-${look}`;
}

export function pick<Value>(table: Readonly<Record<string, Value>>, key: string): Value {
  const value = Object.hasOwn(table, key) ? table[key] : undefined;
  if (value === undefined) throw new Error(`No sample for "${key}"; expected one of ${Object.keys(table).join(", ")}`);
  return value;
}

export function grid(title: string, variants: Readonly<Record<string, unknown>>, states: Readonly<Record<string, unknown>>): ComparisonSize {
  return { title, variants: Object.keys(variants), states: Object.keys(states) };
}
