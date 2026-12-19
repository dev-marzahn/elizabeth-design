<script setup lang="ts">
import Button from "../../../parts/Button.vue";
import { useCycle } from "../parts/cycle.ts";
import { useShowAgain } from "../../../parts/motion.ts";
import { noteSentences, noteTones } from "../parts/tones.ts";
import NoteBox from "./NoteBox.vue";

const { shown, instant, showAgain } = useShowAgain();
const { current: tone, advance: changeTone } = useCycle(noteTones);

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="note-live">
    <div class="slot">
      <Transition name="rp-fade-default" :css="!instant">
        <NoteBox v-if="shown" :tone="tone" dismissible @dismiss="shown = false">{{ noteSentences[tone] }}</NoteBox>
      </Transition>
    </div>
    <div class="actions">
      <Button tone="ghost" icon="filter" @press="changeTone">Change tone</Button>
      <Button tone="ghost" v-if="!shown" icon="note" @press="shown = true">Show note</Button>
    </div>
  </div>
</template>

<style scoped>
.note-live {
  display: grid;
  gap: var(--space-8);
}

.slot {
  display: grid;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}
</style>
