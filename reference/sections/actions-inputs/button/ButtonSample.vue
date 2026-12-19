<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { named } from "../../../parts/states.ts";
import Button from "../../../parts/Button.vue";
import { buttonSizes, buttonStates, buttonTones } from "./tones.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const tone = computed(() => named(buttonTones, props.variant));
const shown = computed(() => named(buttonStates, props.state));
</script>

<template>
  <Button
    :tone="tone.tone"
    :raised="tone.raised"
    :icon="tone.icon"
    :size="named(buttonSizes, size)"
    :look="shown.look"
    :disabled="shown.disabled"
    :busy="shown.busy"
  >
    {{ tone.label }}
  </Button>
</template>
