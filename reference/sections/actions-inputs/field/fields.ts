import { controlState, extendStates, interactionStates, typingStates, type ControlState, type StateTable } from "../../../parts/states.ts";
import type { InputKind } from "../../../parts/TextInput.vue";

export interface FieldState extends ControlState {
  readonly invalid: boolean;
  readonly loading: boolean;
  readonly empty: boolean;
}

const fieldAtRest = { invalid: false, loading: false, empty: false };

function fieldState(changes: Partial<FieldState>): FieldState {
  return { ...controlState("Rest"), ...fieldAtRest, ...changes };
}

export interface InputSample {
  readonly kind: InputKind;
  readonly label: string;
  readonly value: string;
  readonly placeholder?: string;
  readonly error: string;
}

export const selectError = "Choose a region";

export interface SelectSample {
  readonly chosen?: string;
}

export const inputVariants: StateTable<InputSample> = {
  "Single line": { kind: "single", label: "Name", value: "Quarterly report", error: "Enter a name" },
  Empty: { kind: "single", label: "Name", value: "", placeholder: "For example, Quarterly report", error: "Enter a name" },
  Multiline: { kind: "multiline", label: "Notes", value: "Draft for review.\nShare on Friday.", error: "Keep notes under 500 characters" },
  Masked: { kind: "masked", label: "Token", value: "sk-reference", error: "This token has expired" },
  "Read-only": { kind: "read-only", label: "Workspace", value: "Studio", error: "This workspace was removed" },
};

export const inputStates: StateTable<FieldState> = {
  ...extendStates(typingStates, fieldAtRest),
  Invalid: fieldState({ invalid: true }),
};

export const regionOptions = ["Europe", "North America", "Asia Pacific"] as const;

export const selectVariants: StateTable<SelectSample> = {
  Chosen: { chosen: "Europe" },
  Unset: {},
};

export const selectStates: StateTable<FieldState> = {
  ...extendStates(interactionStates, fieldAtRest),
  Invalid: fieldState({ invalid: true }),
  Loading: fieldState({ loading: true }),
  Empty: fieldState({ empty: true }),
};

export const fieldGrids = {
  Input: { variants: inputVariants, states: inputStates },
  Select: { variants: selectVariants, states: selectStates },
} as const;
