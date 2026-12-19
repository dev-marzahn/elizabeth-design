<script setup lang="ts">
import type { PropType } from "vue";
import Glyph from "../parts/Glyph.vue";
import { frozenStateClass, type PressableState } from "../parts/sampleState.ts";
import { noteGlyphs, type NoteTone } from "../parts/tones.ts";

defineProps({
  tone: { type: String as PropType<NoteTone>, required: true },
  dismissible: { type: Boolean, default: false },
  dismissState: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ dismiss: [] }>();
</script>

<template>
  <div class="note" :class="`cf-tone-${tone}`" :role="tone === 'danger' ? 'alert' : 'status'">
    <Glyph :name="noteGlyphs[tone]" size="small" class="mark" />
    <p class="sentence type-body-medium"><slot /></p>
    <slot name="action" />
    <button
      v-if="dismissible"
      type="button"
      class="dismiss cf-control cf-button icon-only"
      :class="frozenStateClass(dismissState)"
      :disabled="dismissState === 'Disabled'"
      aria-label="Dismiss"
      @click="emit('dismiss')"
    >
      <Glyph name="close" />
    </button>
  </div>
</template>

<style scoped>
.note {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8) var(--space-12);
  padding: var(--space-8) var(--space-8) var(--space-8) var(--space-16);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand);
  background-color: var(--surface);
  color: var(--text);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.cf-tone-danger.note {
  border-color: var(--danger-border);
  background-color: var(--danger-soft);
  color: var(--danger-text);
}

.mark,
.dismiss {
  color: var(--tone-text);
  transition:
    color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-radius var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.sentence {
  flex: 1 1 auto;
  margin: 0;
  padding-block: var(--space-6);
}
</style>
