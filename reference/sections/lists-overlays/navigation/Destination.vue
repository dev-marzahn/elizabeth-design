<script setup lang="ts">
import Icon from "../../../parts/Icon.vue";
import type { IconName } from "../../../parts/icons.ts";
import type { InteractionFlag } from "../../../parts/states.ts";

export type DestinationKind = "rail" | "icon" | "bar";

withDefaults(
  defineProps<{ icon: IconName; label: string; kind: DestinationKind; current?: boolean; compact?: boolean; flags?: readonly InteractionFlag[] }>(),
  { current: false, compact: false, flags: () => [] },
);
defineEmits<{ choose: [] }>();
</script>

<template>
  <a
    href="#"
    class="rp-control rp-fills destination"
    :class="[kind, flags, { 'is-current': current, compact }]"
    :aria-current="current ? 'page' : undefined"
    :aria-label="kind === 'icon' ? label : undefined"
    @click.prevent="$emit('choose')"
  >
    <span class="indicator" aria-hidden="true" />
    <Icon :name="icon" :filled="current" />
    <span class="label" :class="kind === 'bar' ? 'type-label-medium' : 'type-label-large'" :aria-hidden="kind === 'icon' || undefined">{{ label }}</span>
  </a>
</template>

<style scoped>
.destination {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: var(--space-12);
  min-block-size: var(--target);
  padding-inline: var(--space-12);
  border-radius: var(--radius-brand);
  color: var(--text-muted);
  text-align: start;
  text-decoration: none;
  isolation: isolate;
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    grid-template-columns var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    column-gap var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.indicator {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--accent-soft);
  clip-path: inset(0 50% round var(--radius-brand));
  opacity: 0;
  transition:
    clip-path var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.is-current {
  color: var(--accent-text);
}

.is-current .indicator {
  clip-path: inset(0 0 round var(--radius-brand));
  opacity: 1;
}

.label {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.compact {
  grid-template-columns: auto minmax(0, 0fr);
  column-gap: 0;
}

.compact .label {
  opacity: 0;
}

.icon {
  grid-template-columns: auto;
  justify-content: center;
  inline-size: var(--target);
  padding-inline: 0;
}

.icon .label {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.bar {
  grid-template-columns: auto;
  justify-items: center;
  gap: var(--space-4);
  padding-block: var(--space-8);
  padding-inline: var(--space-4);
}

.bar .indicator {
  position: static;
  z-index: auto;
  grid-area: 1 / 1;
  margin-block: calc(var(--space-4) * -1);
  margin-inline: calc(var(--space-16) * -1);
  clip-path: inset(0 50% round var(--radius-pill));
}

.bar.is-current .indicator {
  clip-path: inset(0 0 round var(--radius-pill));
}

.bar .lo-icon {
  position: relative;
  grid-area: 1 / 1;
}
</style>
