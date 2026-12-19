<script setup lang="ts">
import { ref } from "vue";
import { springDuration } from "../../../parts/motion.ts";
import Segmented from "../../../parts/Segmented.vue";
import { workbenchItems } from "./items.ts";
import WorkbenchFrame, { type WorkbenchLayout } from "./WorkbenchFrame.vue";

const layouts = ["wide", "narrow"] as const satisfies readonly WorkbenchLayout[];
const layoutLabels: Readonly<Record<WorkbenchLayout, string>> = { wide: "Wide", narrow: "Narrow" };
const layout = ref<WorkbenchLayout>("wide");
const selectedId = ref<number | null>(null);
const showDetail = ref(false);
const first = workbenchItems[0];
const last = workbenchItems[workbenchItems.length - 1] ?? first;

function pick(id: number): void {
  selectedId.value = id;
  showDetail.value = true;
}

function moveSelectionOutOfSight(): void {
  selectedId.value = selectedId.value === last.id ? first.id : last.id;
}

function replay(): void {
  if (layout.value === "wide" || !showDetail.value) {
    moveSelectionOutOfSight();
    return;
  }
  showDetail.value = false;
  setTimeout(moveSelectionOutOfSight, springDuration("spatial", "slow"));
}

defineExpose({ replay });
</script>

<template>
  <div class="live-workbench">
    <Segmented v-model="layout" caption="Layout" :options="layouts" :labels="layoutLabels" />
    <div class="viewport">
      <WorkbenchFrame :layout="layout" :selected-id="selectedId" :show-detail="showDetail" @pick="pick" @back="showDetail = false" />
    </div>
  </div>
</template>

<style scoped>
.live-workbench {
  display: grid;
  gap: var(--space-12);
  inline-size: calc(var(--space-32) * 24);
  min-inline-size: 0;
  max-inline-size: 100%;
}

.viewport {
  overflow-x: auto;
  padding: var(--space-4);
}
</style>
