<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import ExpandablePanel from "./ExpandablePanel.vue";
import LiftPanel from "./LiftPanel.vue";
import { useShowAgain } from "../../../parts/motion.ts";

const { shown, instant, showAgain } = useShowAgain();

const lift = ref<InstanceType<typeof LiftPanel>>();
const liftBlockSize = ref<number>();
const openBlockSize = computed(() => (liftBlockSize.value ? { "--open-block-size": `${liftBlockSize.value}px` } : {}));

const observer = new ResizeObserver(([entry]) => {
  liftBlockSize.value = entry?.borderBoxSize[0]?.blockSize;
});
onMounted(() => {
  const liftElement: unknown = lift.value?.$el;
  if (liftElement instanceof Element) observer.observe(liftElement);
});
onBeforeUnmount(() => observer.disconnect());

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="panels">
    <LiftPanel ref="lift" />
    <ExpandablePanel :style="openBlockSize" :open="shown" :instant="instant" @toggle="shown = !shown" />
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
</style>
