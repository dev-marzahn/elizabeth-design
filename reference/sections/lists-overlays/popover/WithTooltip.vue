<script setup lang="ts">
import { ref } from "vue";

withDefaults(defineProps<{ text: string; side?: "below" | "end"; shown?: boolean; enabled?: boolean }>(), {
  side: "below",
  shown: false,
  enabled: true,
});
const dismissed = ref(false);

function dismiss(event: KeyboardEvent): void {
  if (event.key === "Escape") dismissed.value = true;
}
</script>

<template>
  <span
    class="tip-host"
    :class="{ dismissed, shown }"
    @keydown="dismiss"
    @pointerleave="dismissed = false"
    @focusout="dismissed = false"
  >
    <slot />
    <span v-if="enabled" class="lo-tooltip type-label-medium" :class="side" role="tooltip">{{ text }}</span>
  </span>
</template>

<style scoped>
.tip-host {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.lo-tooltip {
  position: absolute;
  z-index: 1;
  padding-block: var(--space-4);
  padding-inline: var(--space-8);
  border-radius: var(--radius-tag);
  background: var(--inverse);
  color: var(--inverse-fg);
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.below {
  inset-block-start: calc(100% + var(--space-4));
  inset-inline-start: 50%;
  translate: -50% 0;
}

.below:dir(rtl) {
  translate: 50% 0;
}

.end {
  inset-block-start: 50%;
  inset-inline-start: calc(100% + var(--space-8));
  translate: 0 -50%;
}

.tip-host:hover > .lo-tooltip,
.tip-host:has(:focus-visible) > .lo-tooltip,
.shown > .lo-tooltip {
  opacity: 1;
}

.dismissed > .lo-tooltip {
  opacity: 0;
}
</style>
