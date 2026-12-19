import { comparison } from "../../../parts/states.ts";

export interface WorkbenchItem {
  readonly id: number;
  readonly name: string;
  readonly excerpt: string;
  readonly meta: string;
  readonly body: string;
  readonly pinned: boolean;
}

export const workbenchItems = [
  { id: 1, name: "Margaret", excerpt: "Sent the second draft", meta: "Added in March · 12 notes", body: "Drafts, notes and replies about this item gather here. The header scrolls away with them.", pinned: true },
  { id: 2, name: "Ines", excerpt: "Asked about the cover", meta: "Added in April · 3 notes", body: "The detail shows whatever the app keeps for the item; the frame stays the same.", pinned: false },
  { id: 3, name: "Harriet", excerpt: "Waiting on a reply", meta: "Added in May · 7 notes", body: "Selecting another row fades this content out and the next one in.", pinned: true },
  { id: 4, name: "Cecily", excerpt: "Shared two pictures", meta: "Added in June · 1 note", body: "On a narrow screen the detail replaces the list; Back brings the list again.", pinned: false },
  { id: 5, name: "Dorothea", excerpt: "Moved to Thursday", meta: "Added in July · 4 notes", body: "When the selection changes out of sight, the list scrolls it into view.", pinned: false },
  { id: 6, name: "Eleanor", excerpt: "Finished the index", meta: "Added in August · 9 notes", body: "The pane keeps search, a scope and a hint footer.", pinned: true },
] as const satisfies readonly [WorkbenchItem, ...WorkbenchItem[]];

export const workbenchScopes = ["all", "pinned"] as const;

export type WorkbenchScope = (typeof workbenchScopes)[number];

export const workbenchScopeLabels: Readonly<Record<WorkbenchScope, string>> = { all: "All", pinned: "Pinned" };

export function inScope(item: WorkbenchItem, scope: WorkbenchScope, query: string): boolean {
  return (scope === "all" || item.pinned) && item.name.toLowerCase().includes(query.trim().toLowerCase());
}

export const workbenchTables = {
  wide: comparison("Wide", ["Before selection", "Selected"], ["Rest"], "own"),
  narrow: comparison("Narrow", ["List", "Detail"], ["Rest"], "own"),
};
