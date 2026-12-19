<script setup lang="ts">
import { ref, useId } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import Snackbar from "./Snackbar.vue";

const archived = ref(false);
const shown = ref(false);
const showing = ref(0);
const toggleId = useId();

function archive(): void {
  archived.value = true;
  showing.value += 1;
  shown.value = true;
}

function restore(): void {
  archived.value = false;
  shown.value = false;
}

function focusToggle(): void {
  document.getElementById(toggleId)?.focus();
}

function undo(): void {
  restore();
  focusToggle();
}

function dismiss(): void {
  shown.value = false;
  focusToggle();
}

defineExpose({ replay: archive });
</script>

<template>
  <div class="live-snackbar" data-density="dense">
    <div class="controls">
      <ActionButton :id="toggleId" @click="archived ? restore() : archive()">{{ archived ? "Restore Margaret" : "Archive Margaret" }}</ActionButton>
      <p class="outcome type-body-medium">{{ archived ? "Margaret is archived" : "Margaret is in Today" }}</p>
    </div>
    <div class="stage" role="status">
      <Transition name="lo-snack" mode="out-in">
        <Snackbar v-if="shown" :key="showing" class="snack" message="Archived Margaret" action="Undo" @act="undo" @dismiss="dismiss" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.live-snackbar {
  display: grid;
  inline-size: min(100%, var(--lo-stage-snackbar-live-inline));
  gap: var(--space-12);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-12);
}

.outcome {
  margin: 0;
  color: var(--text-muted);
}

.stage {
  position: relative;
  block-size: var(--lo-stage-snackbar-live-block);
  overflow: hidden;
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background: var(--bg-alt);
}

.snack {
  position: absolute;
  inset-inline: var(--space-16);
  inset-block-end: var(--space-16);
}

.lo-snack-enter-active,
.lo-snack-leave-active {
  transition:
    translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.lo-snack-enter-from,
.lo-snack-leave-to {
  translate: 0 calc(100% + var(--space-16));
  opacity: 0;
}
</style>
