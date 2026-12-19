<script setup lang="ts">
import { computed } from "vue";
import Icon from "../../../parts/Icon.vue";
import type { IconName } from "../../../parts/icons.ts";
import type { InteractionFlag } from "../../../parts/states.ts";

export type DestinationKind = "rail" | "collapsed-rail" | "bar";

const props = withDefaults(
  defineProps<{ icon: IconName; label: string; kind: DestinationKind; current?: boolean; flags?: readonly InteractionFlag[] }>(),
  { current: false, flags: () => [] },
);
defineEmits<{ choose: [] }>();
const stacked = computed(() => props.kind !== "rail");
</script>

<template>
  <a
    href="#"
    class="rp-control destination"
    :class="[kind, flags, { 'is-current': current, stacked }]"
    :aria-current="current ? 'page' : undefined"
    @click.prevent="$emit('choose')"
  >
    <span class="pill">
      <span class="indicator" aria-hidden="true" />
      <span class="rp-state-layer layer" />
      <Icon :name="icon" :filled="current" />
    </span>
    <span class="label" :class="stacked ? 'type-label-medium' : 'type-label-large'">{{ label }}</span>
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
}

.pill {
  display: contents;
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

.layer {
  inset: 0;
  border-radius: var(--radius-brand);
}

.destination:is(:hover, .is-hover) .layer {
  opacity: var(--state-layer-hover);
}

.destination:is(:focus-visible, .is-focus) .layer {
  opacity: var(--state-layer-focus);
}

.destination:is(:active, .is-pressed) .layer {
  opacity: var(--state-layer-pressed);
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
}

.stacked {
  grid-template-columns: minmax(0, 1fr);
  justify-items: center;
  gap: var(--space-4);
  padding-block: var(--space-4);
  padding-inline: 0;
  border-radius: 0;
}

.stacked::before {
  content: none;
}

.stacked > .pill {
  position: relative;
  display: grid;
  place-items: center;
  inline-size: var(--destination-pill);
  block-size: var(--space-32);
  border-radius: var(--radius-pill);
  isolation: isolate;
  outline: var(--focus-width) solid transparent;
  outline-offset: var(--focus-offset);
  transition: outline-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.stacked > .pill > .indicator {
  clip-path: inset(0 50% round var(--radius-pill));
}

.stacked.is-current > .pill > .indicator {
  clip-path: inset(0 0 round var(--radius-pill));
}

.stacked > .pill > .layer {
  border-radius: var(--radius-pill);
}

.stacked:is(:focus-visible, .is-focus) > .pill {
  outline-color: var(--accent);
  transition: none;
}

.collapsed-rail {
  --destination-pill: calc(var(--space-32) * 2 - var(--space-8));
}

.bar {
  --destination-pill: calc(var(--space-32) * 2);
}
</style>
