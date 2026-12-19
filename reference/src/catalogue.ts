import actionsInputs from "../sections/actions-inputs/index.ts";
import contentFeedback from "../sections/content-feedback/index.ts";
import listsOverlays from "../sections/lists-overlays/index.ts";
import type { CatalogueGroup, Entry, Section } from "./entry.ts";

export interface PlacedEntry {
  readonly entry: Entry;
  readonly group: string;
}

export function placedEntries(groups: readonly CatalogueGroup[]): readonly PlacedEntry[] {
  return groups.flatMap((group) => group.entries.map((entry) => ({ entry, group: group.title })));
}

export const catalogue: Section = [...actionsInputs, ...contentFeedback, ...listsOverlays];
