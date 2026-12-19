import { comparison, pressableStates } from "../../../parts/states.ts";

export interface Choice {
  readonly key: string;
  readonly label: string;
  readonly detail?: string;
}

export interface ChoiceGroup {
  readonly label: string | null;
  readonly choices: readonly Choice[];
}

export type ChoiceStatus = "choices" | "loading" | "empty" | "failed";

export const sortOrders: readonly ChoiceGroup[] = [
  {
    label: null,
    choices: [
      { key: "newest", label: "Newest first" },
      { key: "oldest", label: "Oldest first" },
      { key: "name", label: "By name" },
    ],
  },
];

export const quill: Choice = { key: "quill", label: "Quill", detail: "Short replies" };

export const models: readonly ChoiceGroup[] = [
  {
    label: "Quick",
    choices: [
      quill,
      { key: "quill-mini", label: "Quill mini", detail: "Lowest cost" },
    ],
  },
  {
    label: "Thorough",
    choices: [
      { key: "ledger", label: "Ledger", detail: "Careful drafts" },
      { key: "ledger-long", label: "Ledger long", detail: "Long sources" },
    ],
  },
];

export function matching(groups: readonly ChoiceGroup[], query: string): ChoiceGroup[] {
  const needle = query.trim().toLocaleLowerCase();
  return groups
    .map((group) => ({ ...group, choices: group.choices.filter((choice) => choice.label.toLocaleLowerCase().includes(needle)) }))
    .filter((group) => group.choices.length > 0);
}

export function labelOf(groups: readonly ChoiceGroup[], key: string): string {
  const choice = groups.flatMap((group) => group.choices).find((candidate) => candidate.key === key);
  if (!choice) throw new Error(`Unknown choice: ${key}`);
  return choice.label;
}

export const choiceTables = {
  choiceRow: comparison("Choice row", ["Plain", "Current"], pressableStates, "own"),
  choiceSheet: comparison("ChoiceSheet", ["Sort order"], ["Choices"], "own"),
  modelPicker: comparison("ModelPicker", ["Grouped with search"], ["Choices", "Loading", "No results", "Retry"], "own"),
};
