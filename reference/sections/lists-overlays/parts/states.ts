import type { ComparisonSize } from "../../../src/entry.ts";

const flagsByState = {
  Rest: [],
  Hover: ["is-hover"],
  Focus: ["is-focus"],
  Pressed: ["is-pressed"],
  Disabled: ["is-disabled"],
  Selected: ["is-selected"],
  "Live highlight": ["is-live"],
  "Selected, live": ["is-selected", "is-live"],
  Current: ["is-current"],
  "Current, focus": ["is-current", "is-focus"],
  Open: [],
  Shown: [],
  Working: ["is-working"],
  Choices: [],
  Loading: ["is-loading"],
  "No results": ["is-empty"],
  Retry: ["is-failed"],
} as const satisfies Record<string, readonly string[]>;

export type StateName = keyof typeof flagsByState;
export type StateFlag = (typeof flagsByState)[StateName][number];
type MarkFlag = "is-selected" | "is-live" | "is-current";
export type InteractionFlag = Exclude<StateFlag, MarkFlag>;

const markFlags: ReadonlySet<StateFlag> = new Set<MarkFlag>(["is-selected", "is-live", "is-current"]);

function isInteractionFlag(flag: StateFlag): flag is InteractionFlag {
  return !markFlags.has(flag);
}

function isStateName(state: string): state is StateName {
  return Object.hasOwn(flagsByState, state);
}

function stateFlags(state: string): readonly StateFlag[] {
  if (!isStateName(state)) throw new Error(`Unknown state: ${state}`);
  return flagsByState[state];
}

export function interactionFlags(state: string): readonly InteractionFlag[] {
  return stateFlags(state).filter(isInteractionFlag);
}

export function hasFlag(state: string, flag: StateFlag): boolean {
  return stateFlags(state).includes(flag);
}

export function byVariant<Value>(table: Readonly<Record<string, Value>>, variant: string): Value {
  const value = table[variant];
  if (value === undefined) throw new Error(`Unknown variant: ${variant}`);
  return value;
}

export function comparison(title: string, variants: readonly string[], states: readonly StateName[]): ComparisonSize {
  return { title, variants, states };
}

export const interactionStates = ["Rest", "Hover", "Focus", "Pressed", "Disabled"] as const satisfies readonly StateName[];
