export interface Range {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly unit: string;
}

export type Placement = "below" | "within" | "above";

export type Typed = { readonly kind: "unset" } | { readonly kind: "number"; readonly value: number } | { readonly kind: "unreadable" };

export function placement(value: number, range: Range): Placement {
  if (value < range.min) return "below";
  if (value > range.max) return "above";
  return "within";
}

export function clamp(value: number, range: Range): number {
  return Math.min(range.max, Math.max(range.min, value));
}

function decimals(range: Range): number {
  return (String(range.step).split(".")[1] ?? "").length;
}

export function snap(value: number, range: Range): number {
  const steps = Math.round((value - range.min) / range.step);
  return clamp(Number((range.min + steps * range.step).toFixed(decimals(range))), range);
}

export function widestBound(range: Range): string {
  const low = range.min.toFixed(decimals(range));
  const high = range.max.toFixed(decimals(range));
  return low.length > high.length ? low : high;
}

export function fraction(value: number | undefined, range: Range): number {
  if (value === undefined) return 0;
  return (clamp(value, range) - range.min) / (range.max - range.min);
}

export function valueAt(share: number, range: Range): number {
  return snap(range.min + share * (range.max - range.min), range);
}

export function withUnit(value: number, range: Range): string {
  return `${value} ${range.unit}`;
}

export function spoken(value: number | undefined, range: Range): string {
  if (value === undefined) return "Not set";
  const described: Record<Placement, string> = {
    below: `${withUnit(value, range)}, below the ${withUnit(range.min, range)} minimum`,
    within: withUnit(value, range),
    above: `${withUnit(value, range)}, above the ${withUnit(range.max, range)} maximum`,
  };
  return described[placement(value, range)];
}

export function read(text: string, range: Range): Typed {
  const trimmed = text.trim();
  if (trimmed === "") return { kind: "unset" };
  const number = Number(trimmed.replace(",", "."));
  return Number.isFinite(number) ? { kind: "number", value: snap(number, range) } : { kind: "unreadable" };
}
