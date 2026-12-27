import type { Scope } from "../../../parts/search.ts";
import { controlState, type ControlState, type StateTable } from "../../../parts/states.ts";
import { searchShortcut } from "../parts/searchShortcut.ts";

export const projects: Scope = { count: 3, one: "project", other: "projects" };

export interface SearchVariant {
  readonly query: string;
  readonly scope: Scope;
}

export const searchVariants: StateTable<SearchVariant> = {
  Empty: { query: "", scope: projects },
  Filled: { query: "launch", scope: projects },
  "One in scope": { query: "", scope: { ...projects, count: 1 } },
};

export const kbdVariants: StateTable<readonly string[]> = {
  "Single key": searchShortcut,
  Chord: ["⌘", "K"],
};

export const kbdStates: StateTable<ControlState> = { Static: controlState("Rest") };
