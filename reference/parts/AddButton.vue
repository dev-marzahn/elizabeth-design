<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "./Icon.vue";
import type { Look } from "./states.ts";

defineProps({
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
const emit = defineEmits<{ press: [] }>();
</script>

<template>
  <button type="button" class="add-button rp-control rp-fills rp-bare type-label-large" :class="look" :disabled="disabled" @click="emit('press')">
    <Icon name="plus" size="small" />
    <slot />
  </button>
</template>

<style scoped>
.add-button {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  inline-size: 100%;
  min-block-size: var(--target);
  padding-inline: var(--space-16);
  border: var(--hairline) dashed var(--border-strong);
  border-radius: var(--radius-brand);
  color: var(--text);
  text-align: start;
  transition: background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}
</style>
