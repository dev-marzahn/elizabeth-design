<script setup lang="ts">
import { computed } from "vue";
import { workbenchItems } from "./items.ts";
import { provideNameHandOff } from "./nameHandOff.ts";
import WorkbenchDetail from "./WorkbenchDetail.vue";
import WorkbenchPane from "./WorkbenchPane.vue";

export type WorkbenchLayout = "wide" | "narrow";

const props = defineProps<{ layout: WorkbenchLayout; selectedId: number | null; showDetail: boolean }>();
const emit = defineEmits<{ pick: [id: number]; back: [] }>();
const handOffName = provideNameHandOff();
const selected = computed(() => workbenchItems.find((item) => item.id === props.selectedId) ?? null);
const direction = computed(() => (props.showDetail ? "lo-forward" : "lo-backward"));

function opensNewDetail(id: number): boolean {
  return props.layout === "narrow" || id !== props.selectedId;
}

function pick(id: number, nameFrom: DOMRect): void {
  if (opensNewDetail(id)) handOffName(nameFrom);
  emit("pick", id);
}
</script>

<template>
  <div class="frame" :class="layout">
    <template v-if="layout === 'wide'">
      <WorkbenchPane class="side" :items="workbenchItems" :selected-id="selectedId" @select="pick" />
      <div class="canvas">
        <Transition name="lo-swap">
          <WorkbenchDetail :key="selectedId ?? 'overview'" class="layer" :item="selected" :narrow="false" />
        </Transition>
      </div>
    </template>
    <div v-else class="canvas">
      <Transition :name="direction">
        <WorkbenchDetail v-if="showDetail" key="detail" class="layer" :item="selected" narrow @back="emit('back')" />
        <WorkbenchPane v-else key="list" class="layer" :items="workbenchItems" :selected-id="selectedId" @select="pick" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.frame {
  --lo-ahead: 100%;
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

.lo-swap-enter-active {
  transition: opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.lo-swap-leave-active {
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.lo-swap-enter-from,
.lo-swap-leave-to {
  opacity: 0;
}

.frame:dir(rtl) {
  --lo-ahead: -100%;
}

.lo-forward-enter-active,
.lo-forward-leave-active,
.lo-backward-enter-active,
.lo-backward-leave-active {
  transition:
    translate var(--motion-spatial-slow-duration) var(--motion-spatial-slow-easing),
    opacity var(--motion-effects-slow-duration) var(--motion-effects-slow-easing);
}

.lo-forward-enter-from,
.lo-backward-leave-to {
  translate: var(--lo-ahead) 0;
  opacity: 0;
}

.lo-forward-leave-to,
.lo-backward-enter-from {
  translate: calc(var(--lo-ahead) * -1) 0;
  opacity: 0;
}
</style>
