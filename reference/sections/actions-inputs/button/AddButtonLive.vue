<script setup lang="ts">
import { computed, ref } from "vue";
import AddButton from "../../../parts/AddButton.vue";

const created = ref(0);
const outcome = computed(() => {
  if (created.value === 0) return "No presets yet";
  return `Created ${created.value} ${created.value === 1 ? "preset" : "presets"}`;
});

defineExpose({ replay: () => (created.value = 0) });
</script>

<template>
  <div class="ai-live-add">
    <AddButton @press="created += 1">Create a preset</AddButton>
    <p class="outcome type-body-medium" role="status">{{ outcome }}</p>
  </div>
</template>

<style scoped>
.ai-live-add {
  display: grid;
  gap: var(--space-8);
  inline-size: var(--ai-stage-add-inline);
  max-inline-size: 100%;
}

.outcome {
  margin: 0;
  color: var(--text-muted);
}
</style>
