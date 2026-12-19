import { comparison, interactionStates } from "../parts/states.ts";
import type { RowContent } from "./ListRow.vue";

const rowStates = [...interactionStates, "Selected", "Live highlight", "Selected, live"] as const;
const rowVariants = ["Row with time", "Row with action"];

export const listTables = {
  touchRows: comparison("Touch rows", rowVariants, rowStates),
  denseRows: comparison("Dense rows", rowVariants, rowStates),
  addRow: comparison("ListAddRow", ["Touch", "Dense"], interactionStates),
  group: comparison("ListGroup", ["Labelled", "Danger"], ["Rest"]),
};

export const sampleRows = [
  { name: "Margaret", excerpt: "Sent the second draft", status: "Ready", time: "09:41" },
  { name: "Ines", excerpt: "Asked about the cover", time: "Yesterday" },
] as const satisfies readonly [RowContent, ...RowContent[]];
