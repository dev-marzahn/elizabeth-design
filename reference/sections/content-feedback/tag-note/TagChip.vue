<script setup lang="ts">
import type { PropType } from "vue";
import type { StatusTone } from "../../../parts/statuses.ts";

defineProps({
  tone: { type: String as PropType<StatusTone | undefined>, default: undefined },
  mono: { type: Boolean, default: false },
});
</script>

<template>
  <span class="tag type-label-medium" :class="[tone ? ['toned', `rp-tone-${tone}`] : [], { 'cf-mono': mono }]">
    <slot />
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  padding: var(--space-2) var(--space-8);
  border-radius: var(--radius-tag);
  background-color: var(--surface-2);
  color: var(--text-muted);
  white-space: nowrap;
  transition: color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.toned {
  color: var(--tone-text);
}
</style>
