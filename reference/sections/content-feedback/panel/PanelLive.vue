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
    <ExpandablePanel :open="shown" :instant="instant" @toggle="shown = !shown" />
  </div>
</template>

<style scoped>
.panels {
  display: flex;
  flex-wrap: wrap;
  align-items: start;
  gap: var(--space-16);
}
</style>
