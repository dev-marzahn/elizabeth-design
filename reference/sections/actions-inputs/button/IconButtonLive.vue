<script setup lang="ts">
import { ref } from "vue";
import { usePressDemo } from "../../../parts/press.ts";
import BackButton from "../../../parts/BackButton.vue";
import IconButton from "../../../parts/IconButton.vue";

const live = ref<HTMLElement | null>(null);
const demo = usePressDemo(live);
const pinned = ref(false);
const outcome = ref("Not pinned");

function togglePin(): void {
  pinned.value = !pinned.value;
  outcome.value = pinned.value ? "Pinned" : "Unpinned";
}

defineExpose({ replay: demo.replay });
</script>

<template>
  <div ref="live" class="ai-live-icon-buttons" @pointerdown="demo.takeOver" @keydown="demo.takeOver">
    <BackButton destination="Projects" @click="outcome = 'Went back to Projects'" />
    <IconButton icon="pin" label="Pin" :on="pinned" :look="demo.look.value" @click="togglePin" />
    <p class="outcome type-body-medium" role="status">{{ outcome }}</p>
  </div>
</template>

<style scoped>
.ai-live-icon-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
}

.outcome {
  margin: 0;
  color: var(--text-muted);
}
</style>
