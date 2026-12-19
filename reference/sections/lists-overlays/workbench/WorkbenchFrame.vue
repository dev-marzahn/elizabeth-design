<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { workbenchItems } from "./items.ts";
import WorkbenchDetail from "./WorkbenchDetail.vue";
import WorkbenchPane from "./WorkbenchPane.vue";

export type WorkbenchLayout = "wide" | "narrow";

const props = defineProps<{ layout: WorkbenchLayout; selectedId: number | null; showDetail: boolean }>();
const emit = defineEmits<{ pick: [id: number]; back: [] }>();
const selected = computed(() => workbenchItems.find((item) => item.id === props.selectedId) ?? null);
const pageAxis = computed(() => (props.showDetail ? "lo-forward" : "lo-backward"));
const listAxis = ref<"lo-later" | "lo-earlier">("lo-later");

function listPosition(id: number | null): number {
  return workbenchItems.findIndex((item) => item.id === id);
}

watch(
  () => props.selectedId,
  (next, previous) => (listAxis.value = listPosition(next) < listPosition(previous) ? "lo-earlier" : "lo-later"),
);
</script>

<template>
  <div class="frame" :class="layout">
    <template v-if="layout === 'wide'">
      <WorkbenchPane class="side" :items="workbenchItems" :selected-id="selectedId" @select="emit('pick', $event)" />
      <div class="canvas">
        <Transition :name="listAxis">
          <WorkbenchDetail :key="selectedId ?? 'overview'" class="layer" :item="selected" :narrow="false" />
        </Transition>
      </div>
    </template>
    <div v-else class="canvas">
      <Transition :name="pageAxis">
        <WorkbenchDetail v-if="showDetail" key="detail" class="layer" :item="selected" narrow @back="emit('back')" />
        <WorkbenchPane v-else key="list" class="layer" :items="workbenchItems" :selected-id="selectedId" @select="emit('pick', $event)" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.frame {
  display: grid;
  overflow: hidden;
  block-size: var(--lo-stage-workbench-block);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background: var(--bg);
  text-align: start;
}

.wide {
  inline-size: 100%;
  grid-template-columns: var(--list-pane) minmax(0, 1fr);
}

.narrow {
  inline-size: var(--lo-stage-workbench-narrow-inline);
  max-inline-size: 100%;
}

.side {
  border-inline-end: var(--hairline) solid var(--border);
}

.canvas {
  display: grid;
  overflow: hidden;
  min-block-size: 0;
}

.layer {
  grid-area: 1 / 1;
  min-block-size: 0;
}
</style>
