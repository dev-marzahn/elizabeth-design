<script lang="ts">
const outlines = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  back: "M19 12H5m6-6-6 6 6 6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  chevron: "m6 9 6 6 6-6",
  close: "M6 6l12 12M18 6 6 18",
  error: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v5m0 3.5v.01",
  pin: "M9 4h6l-1 6 3 3H7l3-3-1-6Zm3 9v7",
  plus: "M12 5v14M5 12h14",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.6-1.9L20 20",
  star: "m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z",
  trash: "M5 7h14M10 7V4.5h4V7m-7 0 1 13h8l1-13",
} as const;

export type IconName = keyof typeof outlines;
export type IconSize = "default" | "small" | "inline";
const directional: ReadonlySet<IconName> = new Set(["arrow", "back"]);
</script>

<script setup lang="ts">
import type { PropType } from "vue";

defineProps({
  name: { type: String as PropType<IconName>, required: true },
  size: { type: String as PropType<IconSize>, default: "default" },
  filled: Boolean,
});
</script>

<template>
  <svg class="ai-icon" :class="[size, { filled, directional: directional.has(name) }]" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path :d="outlines[name]" />
  </svg>
</template>

<style scoped>
.ai-icon {
  flex: none;
  inline-size: var(--icon-default);
  block-size: var(--icon-default);
  fill: currentColor;
  fill-opacity: 0;
  stroke: currentColor;
  stroke-width: var(--focus-width);
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: fill-opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.small {
  inline-size: var(--icon-small);
  block-size: var(--icon-small);
}

.inline {
  inline-size: var(--icon-inline);
  block-size: var(--icon-inline);
}

.filled {
  fill-opacity: 1;
}

.directional:dir(rtl) {
  scale: -1 1;
}
</style>
