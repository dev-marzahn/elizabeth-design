import type { Limit, Progress } from "./progress.ts";

export const work = "Library import";
export const budget = "Monthly budget";

export const onTrack: Limit = { tone: "success", word: "On track" };
export const nearLimit: Limit = { tone: "warning", word: "Near the limit" };
export const overLimit: Limit = { tone: "danger", word: "Over the limit" };

export const tones: Readonly<Record<string, { readonly label: string; readonly limit?: Limit }>> = {
  Accent: { label: work },
  Success: { label: budget, limit: onTrack },
  Warning: { label: budget, limit: { tone: "warning", word: "Needs attention" } },
  Danger: { label: budget, limit: { tone: "danger", word: "Blocked" } },
};

export const shares: Readonly<Record<string, number>> = { "Empty 0%": 0, "Part full 60%": 60, "Full 100%": 100 };

export const edgeValues: Readonly<Record<string, Progress>> = {
  "Under 1%": { percent: 0.4, limit: onTrack },
  "Nearly full 99%": { percent: 99, limit: nearLimit },
  "Past the limit 124%": { percent: 124, limit: overLimit },
  Missing: { percent: undefined },
};
