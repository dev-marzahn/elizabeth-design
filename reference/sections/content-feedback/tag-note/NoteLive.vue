<script setup lang="ts">
import ActionButton from "../parts/ActionButton.vue";
import { useCycle } from "../parts/cycle.ts";
import { useShowAgain } from "../parts/showAgain.ts";
import { noteSentences, noteTones } from "../parts/tones.ts";
import NoteBox from "./NoteBox.vue";

const { shown, instant, showAgain } = useShowAgain();
const { current: tone, advance: changeTone } = useCycle(noteTones);

defineExpose({ replay: showAgain });
</script>

<template>
  <div class="note-live">
    <div class="slot">
      <Transition name="cf-fade-default" :css="!instant">
        <NoteBox v-if="shown" :tone="tone" dismissible @dismiss="shown = false">{{ noteSentences[tone] }}</NoteBox>
      </Transition>
    </div>
    <div class="actions">
      <ActionButton label="Change tone" icon="filter" @press="changeTone" />
      <ActionButton v-if="!shown" label="Show note" icon="note" @press="shown = true" />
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
