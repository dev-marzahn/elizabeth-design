<script setup lang="ts">
import { ref, watch } from "vue";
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

const selectionMoveAwaitsList = ref(false);

function pick(id: number): void {
  selectionMoveAwaitsList.value = false;
  selectedId.value = id;
  showDetail.value = true;
}

function moveSelectionOutOfSight(): void {
  selectedId.value = selectedId.value === last.id ? first.id : last.id;
}

function listInSight(): void {
  if (!selectionMoveAwaitsList.value) return;
  selectionMoveAwaitsList.value = false;
  moveSelectionOutOfSight();
}

watch(layout, listInSight);

function replay(): void {
  if (layout.value === "narrow" && showDetail.value) {
    showDetail.value = false;
    selectionMoveAwaitsList.value = true;
    return;
  }
  selectionMoveAwaitsList.value = false;
  moveSelectionOutOfSight();
}

defineExpose({ replay });
</script>

<template>
  <div class="live-workbench">
    <Segmented v-model="layout" caption="Layout" :options="layouts" :labels="layoutLabels" />
    <div class="viewport">
      <WorkbenchFrame :layout="layout" :selected-id="selectedId" :show-detail="showDetail" @pick="pick" @back="showDetail = false" @detail-closed="listInSight" />
    </div>
  </div>
</template>

<style scoped>
.live-workbench {
  display: grid;
  gap: var(--space-12);
  inline-size: var(--lo-stage-workbench-inline);
  min-inline-size: 0;
  max-inline-size: 100%;
}

.viewport {
  overflow-x: auto;
  padding: var(--space-4);
}
</style>
