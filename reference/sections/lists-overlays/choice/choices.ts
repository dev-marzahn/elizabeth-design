import type { Scope } from "../../../parts/search.ts";
import { comparison } from "../../../parts/states.ts";
import { scrollPositions } from "../parts/scrollPositions.ts";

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

export const models: readonly ChoiceGroup[] = [
  {
    label: "Quick",
    choices: [
      { key: "quill", label: "Quill", detail: "Short replies" },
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

export const manyModels: readonly ChoiceGroup[] = [
  ...models,
  {
    label: "Research",
    choices: [
      { key: "folio", label: "Folio", detail: "Compares sources" },
      { key: "folio-long", label: "Folio long", detail: "Whole archives" },
      { key: "index", label: "Index", detail: "Finds passages" },
      { key: "index-mini", label: "Index mini", detail: "Finds names and dates" },
    ],
  },
  {
    label: "Translation",
    choices: [
      { key: "margin", label: "Margin", detail: "Keeps the tone" },
      { key: "margin-long", label: "Margin long", detail: "Whole letters" },
    ],
  },
  {
    label: "Proofreading",
    choices: [
      { key: "blotter", label: "Blotter", detail: "Spelling and grammar" },
      { key: "blotter-mini", label: "Blotter mini", detail: "Spelling only" },
      { key: "blotter-long", label: "Blotter long", detail: "House style" },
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

export function modelScope(groups: readonly ChoiceGroup[]): Scope {
  return { count: groups.flatMap((group) => group.choices).length, one: "model", other: "models" };
}

export const choiceTables = {
  choiceSheet: comparison("ChoiceSheet", ["Sort order"], ["Choices"], "fixed"),
  modelPicker: comparison("ModelPicker", ["Grouped with search"], ["Choices", "Loading", "No results", "Retry"], "fixed"),
  scrolled: comparison("Scrolled choices", ["ModelPicker"], Object.keys(scrollPositions), "fixed"),
};
