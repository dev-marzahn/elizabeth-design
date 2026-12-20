import type { IconName } from "../../../parts/icons.ts";
import { comparison, pressableStates } from "../../../parts/states.ts";

export interface DestinationContent {
  readonly key: string;
  readonly icon: IconName;
  readonly label: string;
}

export const destinations = [
  { key: "home", icon: "home", label: "Home" },
  { key: "library", icon: "folder", label: "Library" },
  { key: "people", icon: "person", label: "People" },
] as const satisfies readonly [DestinationContent, ...DestinationContent[]];

export type NavigationDestination = (typeof destinations)[number];

export const navigationTables = {
  topBar: comparison("TopBar", ["Title", "Breadcrumb"], ["Rest"], "own"),
  destination: comparison("Destination", ["Rail, expanded", "Rail, collapsed", "NavigationBar"], [...pressableStates, "Current", "Current, focus"], "own"),
};
