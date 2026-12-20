<script setup lang="ts">
import { computed } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import { named } from "../../../parts/states.ts";
import Button from "../../../parts/Button.vue";
import { buttonForms, buttonStates, buttonTones } from "./tones.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const tone = computed(() => named(buttonTones, props.variant));
const form = computed(() => named(buttonForms, props.size));
const shown = computed(() => named(buttonStates, props.state));
</script>

<template>
  <Button
    :tone="tone.tone"
    :icon="tone.icon"
    :size="form.size"
    :shape="form.shape"
    :look="shown.look"
    :disabled="shown.disabled"
    :busy="shown.busy"
  >
    {{ tone.label }}
  </Button>
</template>
