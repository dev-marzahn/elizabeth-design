<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../parts/Icon.vue";
import { lookClass, type Look } from "../parts/look.ts";

defineProps({
  destination: { type: String as PropType<string | undefined>, default: undefined },
  look: { type: String as PropType<Look | undefined>, default: undefined },
  disabled: Boolean,
});
</script>

<template>
  <button
    type="button"
    class="ai-control ai-button ai-fills ghost type-label-large"
    :class="[lookClass(look), { 'icon-only': !destination }]"
    :aria-label="destination ? `Back to ${destination}` : 'Back'"
    :title="destination ? undefined : 'Back'"
    :disabled="disabled"
  >
    <Icon name="back" :size="destination ? 'inline' : 'default'" />
    <span v-if="destination">{{ destination }}</span>
  </button>
</template>
