import type { Component } from "vue";

export interface SampleProps {
  readonly size: string;
  readonly variant: string;
  readonly state: string;
}

export type SampleWidth = "fixed" | "own";

export interface ComparisonSize {
  readonly title: string;
  readonly variants: readonly string[];
  readonly states: readonly string[];
  readonly width: SampleWidth;
}

export interface Replayable {
  replay(): void;
}

export interface LiveExample {
  readonly prompt: string;
  readonly instruction: string;
  readonly component: Component;
  readonly replayable: boolean;
  readonly containsPanel?: boolean;
}

export interface Entry {
  readonly id: string;
  readonly label: string;
  readonly name: string;
  readonly rule: string;
  readonly sample: Component<SampleProps>;
  readonly sizes: readonly ComparisonSize[];
  readonly live?: LiveExample;
}

export interface CatalogueGroup {
  readonly title: string;
  readonly entries: readonly Entry[];
}

export type Section = readonly CatalogueGroup[];

export const sharedStates = ["Rest", "Hover", "Focus", "Pressed", "Disabled", "Loading"] as const;

export function isReplayable(instance: unknown): instance is Replayable {
  return typeof instance === "object" && instance !== null && "replay" in instance && typeof instance.replay === "function";
}
