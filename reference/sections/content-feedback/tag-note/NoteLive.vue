<script setup lang="ts">
import Button from "../../../parts/Button.vue";
import { useCycle } from "../parts/cycle.ts";
import { useShowAgain } from "../../../parts/motion.ts";
import { noteSentences, noteTones } from "../parts/tones.ts";
import NoteBox from "../parts/NoteBox.vue";

const { shown, instant, showAgain } = useShowAgain();
const { current: tone, advance: changeTone } = useCycle(noteTones);

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="note-live" :class="{ instant }">
    <div class="slot">
      <NoteBox class="swap" :class="{ gone: !shown }" :inert="!shown" :tone="tone" dismissible @dismiss="shown = false">
        {{ noteSentences[tone] }}
      </NoteBox>
      <Button tone="text" icon="note" class="swap show" :class="{ gone: shown }" :inert="shown" @press="shown = true">Show note</Button>
    </div>
    <Button tone="text" icon="filter" @press="changeTone">Change tone</Button>
  </div>
</template>

<style scoped>
.note-live {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
  inline-size: calc(var(--space-32) * 11);
  max-inline-size: 100%;
}

.slot {
  display: grid;
  justify-self: stretch;
}

.swap {
  grid-area: 1 / 1;
  transition:
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing),
    visibility var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.swap.gone {
  opacity: 0;
  visibility: hidden;
}

.instant .swap {
  transition: none;
}

.show {
  align-self: center;
  justify-self: start;
}
</style>
