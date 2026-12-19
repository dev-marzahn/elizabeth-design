import { controlState, type ControlState, type StateTable } from "../parts/look.ts";

export interface Scope {
  readonly count: number;
  readonly one: string;
  readonly other: string;
}

const plural = new Intl.PluralRules("en");

export function scopeHint(scope: Scope): string {
  const noun = plural.select(scope.count) === "one" ? scope.one : scope.other;
  return `Search ${scope.count} ${noun}`;
}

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

export const searchShortcut: readonly string[] = ["/"];

export const kbdVariants: StateTable<readonly string[]> = {
  "Single key": searchShortcut,
  Chord: ["⌘", "K"],
};

export const kbdStates: StateTable<ControlState> = { Static: controlState() };
