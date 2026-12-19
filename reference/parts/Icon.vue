<script setup lang="ts">
import { computed, type PropType } from "vue";
import { directionalIcons, fillable, iconShape, solidIcons, type IconName, type IconSize } from "./icons.ts";

const props = defineProps({
  name: { type: String as PropType<IconName>, required: true },
  size: { type: String as PropType<IconSize>, default: "default" },
  filled: Boolean,
});

const drawnFilled = computed(() => props.filled && fillable(props.name));
</script>

<template>
  <svg
    class="rp-icon"
    :class="[size, { solid: solidIcons.has(name), filled: drawnFilled, directional: directionalIcons.has(name) }]"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="path in iconShape(name, drawnFilled)" :key="path" :d="path" />
  </svg>
</template>

<style scoped>
.rp-icon {
  flex: none;
  inline-size: var(--icon-default);
  block-size: var(--icon-default);
  fill: currentColor;
  fill-opacity: 0;
  stroke: currentColor;
  stroke-width: var(--icon-stroke);
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: fill-opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

path {
  vector-effect: non-scaling-stroke;
}

.small {
  inline-size: var(--icon-small);
  block-size: var(--icon-small);
}

.inline {
  inline-size: var(--icon-inline);
  block-size: var(--icon-inline);
}

.filled,
.solid {
  fill-opacity: 1;
  stroke: none;
}

.directional:dir(rtl) {
  scale: -1 1;
}
</style>
