<script setup lang="ts">
import type { PropType } from "vue";
import { glyphStrokes, type GlyphName } from "./glyphs.ts";

defineProps({
  name: { type: String as PropType<GlyphName>, required: true },
  size: { type: String as PropType<"inline" | "small" | "default">, default: "inline" },
});
</script>

<template>
  <svg class="glyph" :class="[`size-${size}`, { directional: name === 'chevron' }]" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path v-for="path in glyphStrokes[name]" :key="path" :d="path" />
  </svg>
</template>

<style scoped>
.glyph {
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: var(--space-2);
  stroke-linecap: round;
  stroke-linejoin: round;
}

.size-inline {
  inline-size: var(--icon-inline);
  block-size: var(--icon-inline);
}

.size-small {
  inline-size: var(--icon-small);
  block-size: var(--icon-small);
}

.size-default {
  inline-size: var(--icon-default);
  block-size: var(--icon-default);
}

.directional:dir(rtl) {
  scale: -1 1;
}
</style>
