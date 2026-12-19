<script setup lang="ts">
import type { PropType } from "vue";
import Glyph from "./Glyph.vue";
import { frozenStateClass, type PressableState } from "./sampleState.ts";

defineProps({
  open: { type: Boolean, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ toggle: [] }>();
</script>

<template>
  <button
    type="button"
    class="header cf-control"
    :class="[frozenStateClass(state), { open }]"
    :disabled="state === 'Disabled'"
    :aria-expanded="open"
    @click="emit('toggle')"
  >
    <slot />
    <Glyph name="expand" class="turn cf-muted" />
  </button>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border-radius: var(--radius-brand);
  text-align: start;
}

.turn {
  transition: rotate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.open .turn {
  rotate: 0.5turn;
}
</style>
