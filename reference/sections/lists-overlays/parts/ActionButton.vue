<script setup lang="ts">
import ProgressRing from "./ProgressRing.vue";

withDefaults(defineProps<{ tone?: "primary" | "secondary" | "ghost" | "danger"; busy?: boolean }>(), { tone: "secondary", busy: false });
</script>

<template>
  <button
    type="button"
    class="lo-control action type-label-large"
    :class="[tone, { 'shared-fills': tone === 'secondary' || tone === 'ghost' }]"
    :aria-disabled="busy || undefined"
    :aria-busy="busy || undefined"
  >
    <span class="label"><slot /></span>
    <ProgressRing v-if="busy" />
  </button>
</template>

<style scoped>
.action {
  display: inline-grid;
  grid-template-areas: "stack";
  place-items: center;
  min-block-size: calc(var(--target-dense) + var(--space-8));
  padding-inline: var(--space-12);
  border: none;
  border-radius: var(--radius-brand);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-radius var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.action > * {
  grid-area: stack;
}

.action:active,
.action.is-pressed {
  border-radius: var(--radius-tag);
}

.primary {
  border-radius: var(--radius-pill);
  background: var(--accent);
  color: var(--accent-fg);
}

.primary:active,
.primary.is-pressed {
  border-radius: var(--radius-brand);
}

.primary:hover,
.primary.is-hover,
.primary:active,
.primary.is-pressed {
  background: var(--accent-hover);
}

.secondary {
  border: var(--hairline) solid var(--border-strong);
  background: var(--surface);
  color: var(--text);
  box-shadow: var(--shadow-soft);
}

.ghost {
  background: transparent;
  color: var(--text-muted);
}

.danger {
  background: var(--danger);
  color: var(--on-danger);
}

.danger:hover,
.danger.is-hover,
.danger:active,
.danger.is-pressed {
  background: var(--danger-text);
}

[aria-busy] {
  pointer-events: none;
}

[aria-busy] .label {
  visibility: hidden;
}
</style>
