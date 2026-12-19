import { comparison } from "../../../parts/states.ts";
import type { Placement } from "./Overlay.vue";

export const dialogTables = {
  dialog: comparison("Dialog", ["Prompt"], ["Open"], "own"),
  confirm: comparison("ConfirmDialog", ["Primary commit", "Danger commit"], ["Open", "Working"], "own"),
  surfaces: comparison("Sheet and Drawer", ["Bottom sheet", "Scrim-only sheet", "End drawer", "Standing panel"], ["Open"], "own"),
};

export const prompt = { title: "Rename source", text: "Give Margaret a name the team will recognise.", value: "Margaret" };

export const confirmations = {
  "Primary commit": { title: "Archive Margaret?", text: "It leaves the list; you can restore it from the archive.", commit: "Archive", tone: "primary" },
  "Danger commit": { title: "Delete Margaret?", text: "Its drafts go too. This can't be undone.", commit: "Delete", tone: "danger" },
} as const;

export interface SurfaceKind {
  readonly label: string;
  readonly placement: Placement | "standing";
  readonly scrim: boolean;
  readonly raised: boolean;
  readonly title: string;
  readonly text: string;
}

export const surfaces = {
  "Bottom sheet": { label: "Bottom sheet", placement: "bottom", scrim: true, raised: true, title: "Sort sources", text: "Pick how the list is ordered." },
  "Scrim-only sheet": { label: "Scrim-only sheet", placement: "bottom", scrim: true, raised: false, title: "Share Margaret", text: "Send a link to the draft." },
  "End drawer": { label: "End drawer", placement: "end", scrim: true, raised: true, title: "Filters", text: "Narrow the list by status and time." },
  "Standing panel": { label: "Standing panel", placement: "standing", scrim: false, raised: true, title: "Details", text: "Margaret, ready since 09:41." },
} as const satisfies Record<string, SurfaceKind>;
