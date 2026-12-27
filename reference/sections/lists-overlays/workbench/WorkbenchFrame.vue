<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { movesAhead, sharedAxis } from "../parts/sharedAxis.ts";
import { workbenchItems } from "./items.ts";
import WorkbenchDetail from "./WorkbenchDetail.vue";
import WorkbenchPane from "./WorkbenchPane.vue";

export type WorkbenchLayout = "wide" | "narrow";

const props = defineProps<{ layout: WorkbenchLayout; selectedId: number | null; showDetail: boolean }>();
const emit = defineEmits<{ pick: [id: number]; back: []; detailClosed: [] }>();
const selected = computed(() => workbenchItems.find((item) => item.id === props.selectedId) ?? null);
const itemIds: readonly (number | null)[] = workbenchItems.map((item) => item.id);
const pageAxis = computed(() => sharedAxis("horizontal", props.showDetail));
const listAxis = ref(sharedAxis("vertical", true));

watch(
  () => props.selectedId,
  (next, previous) => (listAxis.value = sharedAxis("vertical", movesAhead(itemIds, previous, next))),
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
      <Transition :name="pageAxis" @after-leave="showDetail || emit('detailClosed')">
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
  grid-template-columns: min(var(--list-pane), 100%) minmax(calc(var(--space-32) * 5), 1fr);
  overflow-x: auto;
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
