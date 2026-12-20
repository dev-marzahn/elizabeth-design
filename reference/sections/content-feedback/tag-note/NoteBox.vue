<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import IconButton from "../../../parts/IconButton.vue";
import { controlState, type PressableState } from "../../../parts/states.ts";
import { noteIcons, type NoteTone } from "../parts/tones.ts";

defineProps({
  tone: { type: String as PropType<NoteTone>, required: true },
  dismissible: { type: Boolean, default: false },
  dismissState: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ dismiss: [] }>();
</script>

<template>
  <div class="note" :class="`rp-tone-${tone}`" :role="tone === 'danger' ? 'alert' : 'status'">
    <Icon :name="noteIcons[tone]" size="small" class="mark" />
    <p class="sentence type-body-medium"><slot /></p>
    <slot name="action" />
    <IconButton v-if="dismissible" icon="close" label="Dismiss" v-bind="controlState(dismissState)" @click="emit('dismiss')" />
  </div>
</template>

<style scoped>
.note {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  grid-auto-columns: auto;
  grid-auto-flow: column;
  align-items: center;
  gap: var(--space-12);
  padding: var(--space-8) var(--space-16);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand);
  background-color: var(--surface);
  color: var(--text-muted);
  text-align: start;
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.note:has(> .rp-button:last-child) {
  padding-inline-end: var(--space-8);
}

.rp-tone-danger.note {
  border-color: var(--danger-border);
  background-color: var(--danger-soft);
}

.mark {
  color: var(--tone-text);
  transition: color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.sentence {
  margin: 0;
  padding-block: var(--space-6);
}
</style>
