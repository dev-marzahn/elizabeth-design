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

export const barsByGrid: Readonly<Record<string, Readonly<Record<string, Progress>>>> = {
  "Edge values": {
    "Under 1%": { percent: 0.4, limit: onTrack },
    "Nearly full 99%": { percent: 99, limit: nearLimit },
    "Past the limit 124%": { percent: 124, limit: overLimit },
    Missing: { percent: undefined },
  },
  "Limits and amounts": {
    "Amounts €41 of €50": { percent: 82, amounts: "€41 of €50", limit: nearLimit },
    "Limit reached 100%": { percent: 100, limit: { tone: "danger", word: "Limit reached" } },
    "Past a limit of zero €5 of €0": { percent: 100, amounts: "€5 of €0", limit: overLimit },
  },
};

export const failedWork: Readonly<Record<string, Progress>> = { "Stopped at 60%": { percent: 60 } };
