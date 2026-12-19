export const statuses = ["Working", "Degraded", "Failure", "Paused", "Ready", "Unconfigured", "Pending"] as const;
export type Status = (typeof statuses)[number];

export type StatusTone = "success" | "warning" | "info" | "paused" | "danger";
export type DotTone = StatusTone | "pending";

export const statusTone: Readonly<Record<Status, DotTone | "unconfigured">> = {
  Working: "success",
  Degraded: "warning",
  Failure: "danger",
  Paused: "paused",
  Ready: "info",
  Unconfigured: "unconfigured",
  Pending: "pending",
};
