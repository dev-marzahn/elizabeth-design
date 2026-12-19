<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";

defineProps({
  open: { type: Boolean, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ toggle: [] }>();
</script>

<template>
  <button
    type="button"
    class="header rp-control rp-bare"
    :class="[interactionFlags(state), { open }]"
    :disabled="hasFlag(state, 'is-disabled')"
    :aria-expanded="open"
    @click="emit('toggle')"
  >
    <span class="rp-state-layer" />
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
  isolation: isolate;
  min-block-size: var(--target);
  padding: var(--header-block, 0) var(--header-inline, var(--space-12));
  border-radius: var(--header-radius, var(--radius-brand));
  background: none;
  color: inherit;
  text-align: start;
}

.turn {
  transition: rotate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.open .turn {
  rotate: 0.5turn;
}
</style>
