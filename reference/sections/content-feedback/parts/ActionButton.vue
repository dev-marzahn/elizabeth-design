<script setup lang="ts">
import type { PropType } from "vue";
import Glyph from "./Glyph.vue";
import type { GlyphName } from "./glyphs.ts";
import { frozenStateClass, type PressableState } from "./sampleState.ts";

defineProps({
  label: { type: String, required: true },
  icon: { type: String as PropType<GlyphName>, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ press: [] }>();
</script>

<template>
  <button
    type="button"
    class="cf-control cf-button type-label-large"
    :class="frozenStateClass(state)"
    :disabled="state === 'Disabled'"
    @click="emit('press')"
  >
    {{ label }}
    <Glyph :name="icon" />
  </button>
</template>
