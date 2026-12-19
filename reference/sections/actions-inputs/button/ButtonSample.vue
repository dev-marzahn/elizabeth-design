<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { pick } from "../parts/look.ts";
import Button from "./Button.vue";
import { buttonSizes, buttonStates, buttonTones } from "./tones.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const tone = computed(() => pick(buttonTones, props.variant));
const shown = computed(() => pick(buttonStates, props.state));
</script>

<template>
  <Button
    :tone="tone.tone"
    :raised="tone.raised"
    :icon="tone.icon"
    :size="pick(buttonSizes, size)"
    :look="shown.look"
    :disabled="shown.disabled"
    :busy="shown.busy"
  >
    {{ tone.label }}
  </Button>
</template>
