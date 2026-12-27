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
  <section class="expandable cf-panel">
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
  --body-block-size: calc(var(--open-block-size) - var(--control-s) - 2 * var(--space-8) - 2 * var(--hairline));
  display: grid;
  align-content: start;
  padding: var(--space-8);
}

.body {
  min-block-size: var(--body-block-size, auto);
  margin: 0;
  padding: var(--ring-room) var(--space-12) var(--space-8);
  color: var(--text-muted);
  text-align: start;
}
</style>
