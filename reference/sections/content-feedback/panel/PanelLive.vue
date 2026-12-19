<script setup lang="ts">
import ExpandablePanel from "./ExpandablePanel.vue";
import LiftPanel from "./LiftPanel.vue";
import { useShowAgain } from "../../../parts/motion.ts";

const { shown, instant, showAgain } = useShowAgain();

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="panels">
    <LiftPanel />
    <ExpandablePanel :class="{ 'row-height': shown }" :open="shown" :instant="instant" @toggle="shown = !shown" />
  </div>
</template>

<style scoped>
.panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(calc(var(--space-32) * 8), 1fr));
  align-items: start;
  gap: var(--space-16);
  inline-size: calc(var(--space-32) * 17);
  max-inline-size: 100%;
}

.row-height {
  align-self: stretch;
}
</style>
