<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";

defineProps({ state: { type: String as PropType<PressableState>, default: "Rest" } });
</script>

<template>
  <button type="button" class="lift rp-control rp-fills rp-bare cf-panel cf-inset" :class="interactionFlags(state)" :disabled="hasFlag(state, 'is-disabled')">
    <span class="copy">
      <span class="cf-eyebrow type-label-medium">Library</span>
      <span class="type-title-medium">Films</span>
      <span class="cf-muted cf-figures type-body-medium">1284 titles</span>
    </span>
    <Icon size="inline" name="chevron" class="cf-muted" />
  </button>
</template>

<style scoped>
.lift {
  display: flex;
  align-items: center;
  gap: var(--space-16);
  text-align: start;
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    box-shadow var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.lift:hover,
.lift:focus-visible,
.lift.is-hover,
.lift.is-focus,
.lift.is-pressed {
  box-shadow: var(--shadow-elevated);
}

.copy {
  display: grid;
  gap: var(--space-2);
}
</style>
