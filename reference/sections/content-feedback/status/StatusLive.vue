<script setup lang="ts">
import { useCycle } from "../parts/cycle.ts";
import RunningLine from "./RunningLine.vue";
import StatusLabel from "./StatusLabel.vue";
import { statuses } from "./statuses.ts";

const { current: status, advance } = useCycle(statuses);

defineExpose({ replay: advance });
</script>

<template>
  <div class="status-live" aria-live="polite">
    <StatusLabel :status="status" />
    <Transition name="cf-fade-fast">
      <RunningLine v-if="status === 'Working'" />
    </Transition>
  </div>
</template>

<style scoped>
.status-live {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
}
</style>
