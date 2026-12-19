<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { interactionStates, pick } from "../parts/look.ts";
import Slider from "./Slider.vue";
import { budget, sliderVariants } from "./sliders.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const sample = computed(() => pick(sliderVariants, props.variant));
const shown = computed(() => pick(interactionStates, props.state));
</script>

<template>
  <Slider label="Budget" :range="budget" :model-value="sample.value" :look="shown.look" :disabled="shown.disabled" />
</template>
