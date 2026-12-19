import { pick, type StateTable } from "../parts/look.ts";
import type { ChipSize } from "./FilterChip.vue";

export const periods: readonly string[] = ["Day", "Week", "Month", "Quarter", "Year"];

export function following(options: readonly string[], current: string): string {
  const next = options[(options.indexOf(current) + 1) % options.length];
  if (next === undefined) throw new Error("A segmented control needs at least one option");
  return next;
}

export const segmentedVariants: StateTable<{ readonly lookOn: string }> = {
  "Active segment": { lookOn: "Week" },
  "Other segment": { lookOn: "Month" },
};

export interface ChipSample {
  readonly label: string;
  readonly on: boolean;
  readonly picker: boolean;
}

export const chipVariants: StateTable<ChipSample> = {
  Off: { label: "Starred", on: false, picker: false },
  On: { label: "Starred", on: true, picker: false },
  "Picker, unset": { label: "Owner", on: false, picker: true },
  "Picker, set": { label: "Owner: Ada", on: true, picker: true },
};

export type SegmentGrid =
  | { readonly kind: "segmented"; readonly variants: typeof segmentedVariants }
  | { readonly kind: "chip"; readonly size: ChipSize; readonly variants: typeof chipVariants };

export const segmentGrids: StateTable<SegmentGrid> = {
  Segmented: { kind: "segmented", variants: segmentedVariants },
  "FilterChip, 32": { kind: "chip", size: "regular", variants: chipVariants },
  "FilterChip, 28": { kind: "chip", size: "dense", variants: chipVariants },
};

export type SegmentShape =
  | { readonly kind: "segmented"; readonly lookOn: string }
  | { readonly kind: "chip"; readonly size: ChipSize; readonly chip: ChipSample };

export function segmentShape(size: string, variant: string): SegmentShape {
  const layout = pick(segmentGrids, size);
  if (layout.kind === "segmented") return { kind: "segmented", lookOn: pick(layout.variants, variant).lookOn };
  return { kind: "chip", size: layout.size, chip: pick(layout.variants, variant) };
}
