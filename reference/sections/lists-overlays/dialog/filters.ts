export interface FilterGroup {
  readonly label: string;
  readonly filters: readonly string[];
}

export const filterGroups: readonly FilterGroup[] = [
  { label: "Status", filters: ["Ready", "Working", "Paused", "Pending", "Failed"] },
  { label: "Time", filters: ["Today", "Yesterday", "This week", "This month", "Older"] },
  { label: "Kind", filters: ["Articles", "Interviews", "Letters", "Notes", "Recordings"] },
  { label: "Language", filters: ["English", "French", "German", "Italian", "Spanish"] },
  { label: "Added by", filters: ["Edith", "Harriet", "Ines", "Margaret", "Tomas"] },
];

export const initialFilters: ReadonlySet<string> = new Set(["Ready", "This week", "Interviews", "English"]);
