<script setup lang="ts">
import { computed, ref } from "vue";
import { usePressDemo } from "../../../parts/press.ts";
import Button from "../../../parts/Button.vue";

const live = ref<HTMLElement | null>(null);
const demo = usePressDemo(live);
const saves = ref(0);
const outcome = computed(() => (saves.value === 0 ? "Not saved yet" : saves.value === 1 ? "Saved" : `Saved ${saves.value} times`));

defineExpose({ replay: demo.replay });
</script>

<template>
  <div ref="live" class="ai-live-button" @pointerdown="demo.takeOver" @keydown="demo.takeOver">
    <Button tone="primary" icon="check" raised :look="demo.look.value" @press="saves += 1">Save</Button>
    <p class="outcome type-body-medium" role="status">{{ outcome }}</p>
  </div>
</template>

<style scoped>
.ai-live-button {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-16);
}

.outcome {
  margin: 0;
  color: var(--text-muted);
}
</style>
