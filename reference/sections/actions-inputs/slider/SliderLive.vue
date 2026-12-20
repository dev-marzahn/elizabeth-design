<script setup lang="ts">
import { ref } from "vue";
import Slider from "./Slider.vue";
import { budget } from "./sliders.ts";

const spend = ref<number | undefined>(650);
const cap = ref<number>();
</script>

<template>
  <div class="ai-live-sliders">
    <Slider v-model="spend" label="Budget" :range="budget" />
    <Slider v-model="cap" label="Spending alert" :range="budget" />
  </div>
</template>

<style scoped>
.ai-live-sliders {
  display: grid;
  gap: var(--space-16);
  inline-size: var(--ai-stage-slider-inline);
  max-inline-size: 100%;
  min-inline-size: 0;
}
</style>
