import type { StateTable } from "../../../parts/states.ts";
import type { ChoiceKind, ChoiceValue } from "../../../parts/Choice.vue";

export interface ChoiceSample {
  readonly kind: ChoiceKind;
  readonly value: ChoiceValue;
  readonly label: string;
  readonly icons: boolean;
  readonly invalid: boolean;
}

const plain = { icons: false, invalid: false };

export const choiceVariants: StateTable<ChoiceSample> = {
  "Switch, off": { ...plain, kind: "switch", value: "off", label: "Sync" },
  "Switch, on": { ...plain, kind: "switch", value: "on", label: "Sync" },
  "Switch with icons, off": { ...plain, kind: "switch", value: "off", label: "Sync", icons: true },
  "Switch with icons, on": { ...plain, kind: "switch", value: "on", label: "Sync", icons: true },
  "Checkbox, off": { ...plain, kind: "checkbox", value: "off", label: "Mentions" },
  "Checkbox, on": { ...plain, kind: "checkbox", value: "on", label: "Mentions" },
  "Checkbox, mixed": { ...plain, kind: "checkbox", value: "mixed", label: "All" },
  "Checkbox, invalid": { ...plain, kind: "checkbox", value: "off", label: "Terms", invalid: true },
  "Checkbox, invalid on": { ...plain, kind: "checkbox", value: "on", label: "Terms", invalid: true },
  "Radio, off": { ...plain, kind: "radio", value: "off", label: "Dark" },
  "Radio, on": { ...plain, kind: "radio", value: "on", label: "Dark" },
};
