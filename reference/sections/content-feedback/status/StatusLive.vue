<script setup lang="ts">
import Button from "../../../parts/Button.vue";
import { useCycle } from "../parts/cycle.ts";
import RunningLine from "./RunningLine.vue";
import StatusLabel from "./StatusLabel.vue";
import { statuses } from "./statuses.ts";

const { current: status, advance: changeStatus, restart } = useCycle(statuses);

defineExpose({ replay: restart });
</script>

<template>
  <div class="status-live">
    <div class="readout" aria-live="polite">
      <StatusLabel :status="status" />
      <RunningLine class="running" :class="{ gone: status !== 'Working' }" :aria-hidden="status !== 'Working'" />
    </div>
    <Button tone="text" icon="filter" @press="changeStatus">Change status</Button>
  </div>
</template>

<style scoped>
.status-live {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
  inline-size: calc(var(--space-32) * 6);
  max-inline-size: 100%;
}

.readout {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
}

.running {
  transition:
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    visibility var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.running.gone {
  opacity: 0;
  visibility: hidden;
}
</style>
