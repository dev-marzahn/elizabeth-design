import type { IconName } from "../../../parts/icons.ts";

export const noteTones = ["neutral", "success", "warning", "info", "danger"] as const;
export type NoteTone = (typeof noteTones)[number];

export const noteIcons: Readonly<Record<NoteTone, IconName>> = {
  neutral: "note",
  success: "success",
  warning: "warning",
  info: "info",
  danger: "error",
};

export const noteSentences: Readonly<Record<NoteTone, string>> = {
  neutral: "Downloads pause while the laptop sleeps.",
  success: "Every film is backed up.",
  warning: "Storage is almost full.",
  info: "A new version is ready.",
  danger: "The server stopped responding.",
};

export type StatusTone = "success" | "warning" | "info" | "paused" | "danger";
