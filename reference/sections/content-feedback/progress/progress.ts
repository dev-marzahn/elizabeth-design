export interface Limit {
  readonly tone: "success" | "warning" | "danger";
  readonly word: string;
}

export interface Progress {
  readonly percent: number | undefined;
  readonly amounts?: string;
  readonly limit?: Limit;
}

export type Extent = "missing" | "empty" | "part" | "full";

export function extentOf(percent: number | undefined): Extent {
  if (percent === undefined) return "missing";
  if (percent === 0) return "empty";
  return percent < 100 ? "part" : "full";
}

export function percentText(percent: number): string {
  if (percent > 0 && percent < 1) return "Under 1%";
  return `${percent > 100 ? Math.ceil(percent) : Math.floor(percent)}%`;
}
