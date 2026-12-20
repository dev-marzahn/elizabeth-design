<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { interactionStates, named } from "../../../parts/states.ts";
import FilterChip from "./FilterChip.vue";
import Segmented from "../../../parts/Segmented.vue";
import { periods, segmentShape } from "./segments.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const sample = computed(() => segmentShape(props.size, props.variant));
const shown = computed(() => named(interactionStates, props.state));
</script>

<template>
  <div v-if="sample.kind === 'segmented'" class="whole-track">
    <Segmented
      caption="Period"
      :options="periods.slice(0, 3)"
      model-value="Week"
      :look-on="sample.lookOn"
      :look="shown.look"
      :disabled="shown.disabled"
    />
  </div>
  <FilterChip
    v-else
    :icon="sample.chip.icon"
    :label="sample.chip.label"
    :on="sample.chip.on"
    :picker="sample.chip.picker"
    :size="sample.size"
    :look="shown.look"
    :disabled="shown.disabled"
  />
</template>

<style scoped>
.whole-track {
  display: grid;
  grid-template-columns: max-content;
  padding-inline: var(--ring-room);
}
</style>
