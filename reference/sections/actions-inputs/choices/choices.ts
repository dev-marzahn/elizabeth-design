import type { StateTable } from "../../../parts/states.ts";
import type { ChoiceKind, ChoiceValue } from "./Choice.vue";

export interface ChoiceSample {
  readonly kind: ChoiceKind;
  readonly value: ChoiceValue;
  readonly label: string;
}

export const choiceVariants: StateTable<ChoiceSample> = {
  "Switch, off": { kind: "switch", value: "off", label: "Sync" },
  "Switch, on": { kind: "switch", value: "on", label: "Sync" },
  "Checkbox, off": { kind: "checkbox", value: "off", label: "Mentions" },
  "Checkbox, on": { kind: "checkbox", value: "on", label: "Mentions" },
  "Checkbox, mixed": { kind: "checkbox", value: "mixed", label: "All" },
  "Radio, off": { kind: "radio", value: "off", label: "Dark" },
  "Radio, on": { kind: "radio", value: "on", label: "Dark" },
};
