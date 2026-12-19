<script setup lang="ts">
import type { PropType } from "vue";
import Button from "./Button.vue";
import Icon from "./Icon.vue";
import IconButton from "./IconButton.vue";
import type { Look } from "./states.ts";

defineProps({
  destination: { type: String as PropType<string | undefined>, default: undefined },
  look: { type: String as PropType<Look | undefined>, default: undefined },
  disabled: Boolean,
});
</script>

<template>
  <Button v-if="destination" tone="ghost" :look="look" :disabled="disabled" :aria-label="`Back to ${destination}`">
    <template #lead><Icon name="back" size="inline" /></template>
    {{ destination }}
  </Button>
  <IconButton v-else icon="back" label="Back" :look="look" :disabled="disabled" />
</template>
