<script setup lang="ts">
import { named, sampleProps } from "../../../parts/states.ts";
import NoteBox from "../tag-note/NoteBox.vue";
import ProgressBar from "./ProgressBar.vue";
import { barsByGrid, failedWork, shares, tones } from "./samples.ts";

defineProps(sampleProps);
</script>

<template>
  <ProgressBar v-if="size in barsByGrid" :label="variant" v-bind="named(named(barsByGrid, size), state)" />
  <div v-else-if="size === 'Failed work'" class="failed">
    <ProgressBar :label="variant" v-bind="named(failedWork, state)" />
    <NoteBox tone="danger">Import failed. Check the server, then import again.</NoteBox>
  </div>
  <ProgressBar
    v-else
    v-bind="named(tones, variant)"
    :percent="named(shares, state)"
    :dir="size === 'Right to left' ? 'rtl' : undefined"
  />
</template>

<style scoped>
.failed {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-12);
}
</style>
