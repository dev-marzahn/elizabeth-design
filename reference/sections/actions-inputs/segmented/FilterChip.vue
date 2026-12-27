<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import type { IconName } from "../../../parts/icons.ts";
import type { Look } from "../../../parts/states.ts";

defineProps({
  label: { type: String, required: true },
  icon: { type: String as PropType<IconName>, required: true },
  on: { type: Boolean, required: true },
  picker: Boolean,
  expanded: Boolean,
  disabled: Boolean,
  look: { type: String as PropType<Look | undefined>, default: undefined },
});
</script>

<template>
  <button
    type="button"
    class="rp-control rp-reach rp-edged ai-filter-chip type-label-large"
    :class="[look, { on }]"
    :aria-pressed="picker ? undefined : on"
    :aria-haspopup="picker ? 'listbox' : undefined"
    :aria-expanded="picker ? expanded : undefined"
    :disabled="disabled"
  >
    <span class="rp-state-layer" />
    <Icon :name="icon" size="inline" :filled="on" />
    <span>{{ label }}</span>
    <Icon v-if="picker" name="expand" size="inline" class="arrow" :class="{ turned: expanded }" />
  </button>
</template>

<style scoped>
.ai-filter-chip {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-6);
  isolation: isolate;
  block-size: fit-content;
  min-block-size: var(--control-xs);
  padding-inline: var(--space-12);
  border: var(--hairline) solid var(--border-strong);
  border-radius: var(--radius-brand);
  background-color: transparent;
  color: var(--text-muted);
  white-space: nowrap;
}

.ai-filter-chip.on:enabled {
  border-color: transparent;
  background-color: var(--accent-soft);
  color: var(--accent-text);
}

.ai-filter-chip.on:disabled::after {
  content: none;
}

.ai-filter-chip.on:disabled > .rp-state-layer {
  opacity: var(--disabled-container-alpha);
}

.arrow {
  transition: rotate var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.arrow.turned {
  rotate: 0.5turn;
}
</style>
