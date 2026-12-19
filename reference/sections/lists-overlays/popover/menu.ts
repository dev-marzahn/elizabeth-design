import type { IconName } from "../../../parts/icons.ts";
import { comparison, pressableStates } from "../../../parts/states.ts";

export interface MenuEntry {
  readonly key: string;
  readonly icon: IconName;
  readonly label: string;
  readonly danger?: true;
}

export const sourceMenu = [
  { key: "rename", icon: "edit", label: "Rename" },
  { key: "pin", icon: "pin", label: "Pin to top" },
  { key: "delete", icon: "trash", label: "Delete", danger: true },
] as const satisfies readonly MenuEntry[];

export const popoverTables = {
  menuItem: comparison("MenuItem", ["Plain", "Checked", "Danger"], pressableStates, "own"),
  popover: comparison("Popover", ["Menu"], ["Open"], "own"),
  tooltip: comparison("Tooltip", ["Below", "End"], ["Shown"], "own"),
};

export function nextIndex(key: string, index: number, length: number): number | null {
  if (key === "ArrowDown") return (index + 1) % length;
  if (key === "ArrowUp") return index <= 0 ? length - 1 : index - 1;
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  return null;
}
