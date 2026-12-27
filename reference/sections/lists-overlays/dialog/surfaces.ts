import { comparison, grid } from "../../../parts/states.ts";
import { scrollPositions } from "../parts/scrollPositions.ts";
import type { Placement } from "../parts/Overlay.vue";

export const prompt = { title: "Rename source", text: "Give Margaret a name the team will recognise.", value: "Margaret" };

export const confirmations = {
  "Primary commit": { title: "Archive Margaret?", text: "It leaves the list; you can restore it from the archive.", commit: "Archive", tone: "filled" },
  "Danger commit": { title: "Delete Margaret?", text: "Its drafts go too. This can’t be undone.", commit: "Delete", tone: "danger" },
} as const;

export interface SheetActions {
  readonly secondary: string;
  readonly commit: string;
}

export interface SurfaceKind {
  readonly label: string;
  readonly placement: Placement | "standing";
  readonly scrim: boolean;
  readonly raised: boolean;
  readonly title: string;
  readonly text: string;
  readonly actions: SheetActions | null;
}

export const surfaces = {
  "Bottom sheet": {
    label: "Bottom sheet",
    placement: "bottom",
    scrim: true,
    raised: true,
    title: "Sort sources",
    text: "Pick how the list is ordered.",
    actions: { secondary: "Show more", commit: "Newest first" },
  },
  "Scrim-only sheet": {
    label: "Scrim-only sheet",
    placement: "bottom",
    scrim: true,
    raised: false,
    title: "Share Margaret",
    text: "Send a link to the draft.",
    actions: { secondary: "Cancel", commit: "Copy link" },
  },
  "End drawer": { label: "End drawer", placement: "end", scrim: true, raised: true, title: "Filters", text: "Narrow the list by status and time.", actions: null },
  "Standing panel": { label: "Standing panel", placement: "standing", scrim: false, raised: true, title: "Details", text: "Margaret, ready since 09:41.", actions: null },
} as const satisfies Record<string, SurfaceKind>;

const filtering = { title: "Filters", text: "Pick which sources the list shows." };
const filterActions: SheetActions = { secondary: "Cancel", commit: "Apply" };

export const scrolledSurfaces = {
  Dialog: { label: "Long dialog", placement: "center", scrim: true, raised: true, ...filtering, actions: filterActions },
  "Bottom sheet": { ...surfaces["Bottom sheet"], label: "Long bottom sheet", ...filtering, actions: filterActions },
  "End drawer": { ...surfaces["End drawer"], ...filtering },
  "Standing panel": { ...surfaces["Standing panel"], ...filtering },
} as const satisfies Record<string, SurfaceKind>;

export const dialogTables = {
  dialog: comparison("Dialog", ["Prompt"], ["Open"], "fixed"),
  confirm: comparison("ConfirmDialog", ["Primary commit", "Danger commit"], ["Open", "Working"], "fixed"),
  surfaces: comparison("Sheet and Drawer", ["Bottom sheet", "Scrim-only sheet", "End drawer", "Standing panel"], ["Open"], "fixed"),
  scrolled: grid("Scrolled content", scrolledSurfaces, scrollPositions, "fixed"),
};
