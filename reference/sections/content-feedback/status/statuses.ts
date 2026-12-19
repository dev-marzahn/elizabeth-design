import type { StatusTone } from "../parts/tones.ts";

export const statuses = ["Working", "Degraded", "Failure", "Paused", "Ready", "Unconfigured", "Pending"] as const;
export type Status = (typeof statuses)[number];

export const statusTone: Readonly<Record<Status, StatusTone | "unconfigured" | "pending">> = {
  Working: "success",
  Degraded: "warning",
  Failure: "danger",
  Paused: "paused",
  Ready: "info",
  Unconfigured: "unconfigured",
  Pending: "pending",
};
