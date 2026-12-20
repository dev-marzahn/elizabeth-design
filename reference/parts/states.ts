import type { ComparisonSize, SampleWidth } from "../src/entry.ts";

export const sampleProps = {
  size: { type: String, required: true },
  variant: { type: String, required: true },
  state: { type: String, required: true },
} as const;

const flagsByPressableState = {
  Rest: [],
  Hover: ["is-hover"],
  Focus: ["is-focus"],
  Pressed: ["is-pressed"],
  Disabled: ["is-disabled"],
} as const satisfies Record<string, readonly string[]>;

const flagsByState = {
  ...flagsByPressableState,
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
export type Look = Extract<StateFlag, "is-hover" | "is-focus" | "is-pressed">;

const stateNames = Object.keys(flagsByState) as StateName[];
const markFlags: ReadonlySet<StateFlag> = new Set<MarkFlag>(["is-selected", "is-live", "is-current"]);
const lookFlags: ReadonlySet<StateFlag> = new Set<Look>(["is-hover", "is-focus", "is-pressed"]);

function isInteractionFlag(flag: StateFlag): flag is InteractionFlag {
  return !markFlags.has(flag);
}

function isLook(flag: StateFlag): flag is Look {
  return lookFlags.has(flag);
}

function flagsOf(state: StateName): readonly StateFlag[] {
  return flagsByState[state];
}

export function stateNamed(name: string): StateName {
  return oneOf(stateNames, name);
}

export function interactionFlags(state: StateName): readonly InteractionFlag[] {
  return flagsOf(state).filter(isInteractionFlag);
}

export function hasFlag(state: StateName, flag: StateFlag): boolean {
  return flagsOf(state).includes(flag);
}

export type PressableState = keyof typeof flagsByPressableState;
export const pressableStates = Object.keys(flagsByPressableState) as readonly PressableState[];

export interface ControlState {
  readonly look: Look | undefined;
  readonly disabled: boolean;
}

export type StateTable<State> = Readonly<Record<string, State>>;

export function controlState(state: StateName): ControlState {
  return { look: flagsOf(state).find(isLook), disabled: hasFlag(state, "is-disabled") };
}

export function controlStates(states: readonly StateName[]): StateTable<ControlState> {
  return Object.fromEntries(states.map((state) => [state, controlState(state)]));
}

export function extendStates<Extra extends object>(table: StateTable<ControlState>, extra: Extra): StateTable<ControlState & Extra> {
  return Object.fromEntries(Object.entries(table).map(([name, state]) => [name, { ...state, ...extra }]));
}

export const interactionStates = controlStates(pressableStates);
export const typingStates = controlStates(pressableStates.filter((state) => !hasFlag(state, "is-pressed")));

export function oneOf<Name extends string>(names: readonly Name[], name: string): Name {
  const known = names.find((candidate) => candidate === name);
  if (known === undefined) throw new Error(`Unknown sample name: ${name}`);
  return known;
}

export function named<Value>(table: Readonly<Record<string, Value>>, name: string): Value {
  if (!Object.hasOwn(table, name)) throw new Error(`Unknown sample name: ${name}`);
  return table[name] as Value;
}

export function comparison(title: string, variants: readonly string[], states: readonly string[], width: SampleWidth): ComparisonSize {
  return { title, variants, states, width };
}

export function grid(
  title: string,
  variants: Readonly<Record<string, unknown>>,
  states: Readonly<Record<string, unknown>>,
  width: SampleWidth,
): ComparisonSize {
  return comparison(title, Object.keys(variants), Object.keys(states), width);
}
