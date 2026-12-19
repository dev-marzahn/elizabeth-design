export const sampleProps = {
  size: { type: String, required: true },
  variant: { type: String, required: true },
  state: { type: String, required: true },
} as const;

export const pressableStates = ["Rest", "Hover", "Focus", "Pressed", "Disabled"] as const;
export type PressableState = (typeof pressableStates)[number];

const frozenStateClasses = {
  Rest: [],
  Hover: ["is-hover"],
  Focus: ["is-focus"],
  Pressed: ["is-pressed"],
  Disabled: ["is-disabled"],
} as const satisfies Record<PressableState, readonly string[]>;

export function frozenStateClass(state: PressableState): readonly string[] {
  return frozenStateClasses[state];
}

export function oneOf<Name extends string>(names: readonly Name[], name: string): Name {
  const known = names.find((candidate) => candidate === name);
  if (known === undefined) throw new Error(`Unknown sample name: ${name}`);
  return known;
}

export function named<Value>(table: Readonly<Record<string, Value>>, name: string): Value {
  if (!Object.hasOwn(table, name)) throw new Error(`Unknown sample name: ${name}`);
  return table[name] as Value;
}
