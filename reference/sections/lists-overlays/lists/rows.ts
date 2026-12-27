import { comparison, pressableStates } from "../../../parts/states.ts";
import type { RowContent } from "../parts/ListRow.vue";

const rowStates = [...pressableStates, "Selected", "Live highlight", "Selected, live"] as const;
const rowVariants = ["Row with time", "Row with action"];

export const listTables = {
  touchRows: comparison("Touch rows", rowVariants, rowStates, "own"),
  denseRows: comparison("Dense rows", rowVariants, rowStates, "own"),
  group: comparison("ListGroup", ["Labelled", "Danger"], ["Rest"], "own"),
  addRow: comparison("ListAddRow", ["Browsing", "Searching"], ["Rest"], "own"),
};

export const addRowModes: Readonly<Record<string, { searching: boolean }>> = {
  Browsing: { searching: false },
  Searching: { searching: true },
};

export const sampleRows = [
  { name: "Margaret", excerpt: "Sent the second draft", status: "Ready", time: "09:41" },
  { name: "Ines", excerpt: "Asked about the cover", time: "Yesterday" },
] as const satisfies readonly [RowContent, ...RowContent[]];
