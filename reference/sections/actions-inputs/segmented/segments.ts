import type { IconName } from "../../../parts/icons.ts";
import { named, type StateTable } from "../../../parts/states.ts";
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
  readonly icon: IconName;
  readonly on: boolean;
  readonly picker: boolean;
}

export const chipVariants: StateTable<ChipSample> = {
  Off: { label: "Starred", icon: "star", on: false, picker: false },
  On: { label: "Starred", icon: "star", on: true, picker: false },
  "Picker, unset": { label: "Owner", icon: "pin", on: false, picker: true },
  "Picker, set": { label: "Owner: Ada", icon: "pin", on: true, picker: true },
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
  const layout = named(segmentGrids, size);
  if (layout.kind === "segmented") return { kind: "segmented", lookOn: named(layout.variants, variant).lookOn };
  return { kind: "chip", size: layout.size, chip: named(layout.variants, variant) };
}
