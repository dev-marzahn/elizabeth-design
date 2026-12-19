<script setup lang="ts">
import { ref } from "vue";
import ChoiceToggle from "../parts/ChoiceToggle.vue";
import { workbenchItems } from "./items.ts";
import WorkbenchFrame, { type WorkbenchLayout } from "./WorkbenchFrame.vue";

const layouts = [
  { value: "wide", label: "Wide" },
  { value: "narrow", label: "Narrow" },
] as const satisfies readonly { value: WorkbenchLayout; label: string }[];
const layout = ref<WorkbenchLayout>("wide");
const selectedId = ref<number | null>(null);
const showDetail = ref(false);
const first = workbenchItems[0];
const last = workbenchItems[workbenchItems.length - 1] ?? first;

function pick(id: number): void {
  selectedId.value = id;
  showDetail.value = true;
}

function replay(): void {
  selectedId.value = selectedId.value === last.id ? first.id : last.id;
}

defineExpose({ replay });
</script>

<template>
  <div class="live-workbench">
    <ChoiceToggle v-model="layout" label="Layout" :options="layouts" />
    <div class="viewport">
      <WorkbenchFrame :layout="layout" :selected-id="selectedId" :show-detail="showDetail" @pick="pick" @back="showDetail = false" />
    </div>
  </div>
</template>

<style scoped>
.live-workbench {
  display: grid;
  gap: var(--space-12);
  min-inline-size: 0;
  max-inline-size: 100%;
}

.viewport {
  overflow-x: auto;
  padding: var(--space-4);
}
</style>
