<script setup lang="ts">
import { ref } from "vue";
import ExpandablePanel from "./ExpandablePanel.vue";
import LiftPanel from "./LiftPanel.vue";
import { useShowAgain } from "../../../parts/motion.ts";

const { shown, instant, showAgain } = useShowAgain();
const fillsRow = ref(shown.value);

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="panels">
    <LiftPanel />
    <ExpandablePanel
      :class="{ 'fills-row': fillsRow }"
      :open="shown"
      :instant="instant"
      @toggle="shown = !shown"
      @opened="fillsRow = true"
      @closing="fillsRow = false"
    />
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

.fills-row {
  align-self: stretch;
}
</style>
