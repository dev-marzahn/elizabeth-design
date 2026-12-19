<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";

defineProps({
  open: { type: Boolean, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
  over: { type: String as PropType<"panel" | "rows">, default: "panel" },
});
const emit = defineEmits<{ toggle: [] }>();
</script>

<template>
  <button
    type="button"
    class="header rp-control rp-fills rp-bare"
    :class="[interactionFlags(state), over, { open }]"
    :disabled="hasFlag(state, 'is-disabled')"
    :aria-expanded="open"
    @click="emit('toggle')"
  >
    <slot />
    <Icon size="inline" name="expand" class="turn cf-muted" />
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
  border-radius: var(--radius-small);
  text-align: start;
  transition: background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.header > :slotted(*) {
  text-box: trim-both cap alphabetic;
}

.header.rows {
  padding-inline: calc(var(--space-4) + var(--space-16));
  border-radius: var(--radius-medium);
}

.turn {
  transition: rotate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.open .turn {
  rotate: 0.5turn;
}
</style>
