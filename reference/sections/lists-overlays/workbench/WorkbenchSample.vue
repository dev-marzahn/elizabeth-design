<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { byVariant } from "../parts/states.ts";
import { workbenchTables } from "./items.ts";
import WorkbenchFrame, { type WorkbenchLayout } from "./WorkbenchFrame.vue";

interface FrameState {
  readonly selectedId: number | null;
  readonly showDetail: boolean;
}

interface LayoutSample {
  readonly layout: WorkbenchLayout;
  readonly density: "touch" | "dense";
  readonly variants: Readonly<Record<string, FrameState>>;
}

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const layouts: Readonly<Record<string, LayoutSample>> = {
  [workbenchTables.wide.title]: {
    layout: "wide",
    density: "dense",
    variants: { "Before selection": { selectedId: null, showDetail: false }, Selected: { selectedId: 2, showDetail: false } },
  },
  [workbenchTables.narrow.title]: {
    layout: "narrow",
    density: "touch",
    variants: { List: { selectedId: 2, showDetail: false }, Detail: { selectedId: 2, showDetail: true } },
  },
};
const sample = computed(() => {
  const layout = byVariant(layouts, props.size);
  return { ...layout, frame: byVariant(layout.variants, props.variant) };
});
</script>

<template>
  <WorkbenchFrame :layout="sample.layout" :selected-id="sample.frame.selectedId" :show-detail="sample.frame.showDetail" :data-density="sample.density" />
</template>
