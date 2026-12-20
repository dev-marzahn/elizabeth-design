<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { interactionStates, named } from "../../../parts/states.ts";
import BackButton from "../../../parts/BackButton.vue";
import IconButton from "../../../parts/IconButton.vue";
import { iconButtonShape } from "./tones.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const sample = computed(() => iconButtonShape(props.size, props.variant));
const shown = computed(() => named(interactionStates, props.state));
</script>

<template>
  <IconButton v-if="sample.kind === 'icon'" v-bind="sample.button" :look="shown.look" :disabled="shown.disabled" />
  <BackButton v-else :destination="sample.destination" :look="shown.look" :disabled="shown.disabled" />
</template>
