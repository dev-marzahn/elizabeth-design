<script setup lang="ts">
import type { PropType } from "vue";
import ExpandHeader from "../parts/ExpandHeader.vue";
import Reveal from "../../../parts/Reveal.vue";
import type { PressableState } from "../../../parts/states.ts";

defineProps({
  open: { type: Boolean, required: true },
  instant: { type: Boolean, default: false },
  headerState: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ toggle: [] }>();
</script>

<template>
  <section class="expandable cf-panel" :class="{ open }">
    <ExpandHeader :open="open" :state="headerState" @toggle="emit('toggle')">
      <span class="type-title-medium">Downloads</span>
    </ExpandHeader>
    <Reveal :open="open" :instant="instant">
      <p class="body type-body-medium">Three films wait for Wi-Fi. The next starts when this one ends.</p>
    </Reveal>
  </section>
</template>

<style scoped>
.expandable {
  --edge: var(--space-20);
  --inner-corner: calc(var(--radius-brand-lg) - var(--hairline));
  --header-inline: var(--edge);
  --header-block: var(--space-12);
  --header-radius: var(--inner-corner);
  display: grid;
}

[data-density="touch"] .expandable {
  --edge: var(--space-16);
}

.expandable.open {
  --header-radius: var(--inner-corner) var(--inner-corner) 0 0;
}

.body {
  margin: 0;
  padding: var(--ring-room) var(--edge) var(--edge);
  color: var(--text-muted);
  text-align: start;
}
</style>
