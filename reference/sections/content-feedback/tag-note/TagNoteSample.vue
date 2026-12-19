<script setup lang="ts">
import { computed } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import { named, oneOf, pressableStates, sampleProps } from "../parts/sampleState.ts";
import { noteSentences } from "../parts/tones.ts";
import NoteBox from "./NoteBox.vue";
import TagChip from "./TagChip.vue";

const props = defineProps(sampleProps);

const tags = {
  Plain: { tone: undefined, mono: false, text: "4K" },
  Mono: { tone: undefined, mono: true, text: "h265" },
  Success: { tone: "success", mono: false, text: "Success" },
  Warning: { tone: "warning", mono: false, text: "Warning" },
  Info: { tone: "info", mono: false, text: "Info" },
  Paused: { tone: "paused", mono: false, text: "Paused" },
  Danger: { tone: "danger", mono: false, text: "Danger" },
} as const;
const noteTones = { Neutral: "neutral", Success: "success", Warning: "warning", Info: "info", Danger: "danger" } as const;
const retryPlaces = { "Inside a note": "inside", "Below a danger note": "below" } as const;
const noteContents = { Sentence: false, "With retry": true } as const;

const tag = computed(() => named(tags, props.variant));
const noteTone = computed(() => named(noteTones, props.variant));
const offersRetry = computed(() => named(noteContents, props.state));
const interaction = computed(() => oneOf(pressableStates, props.state));
</script>

<template>
  <TagChip v-if="size === 'Tag'" :tone="tag.tone" :mono="tag.mono">{{ tag.text }}</TagChip>
  <div v-else-if="size === 'Note'" class="outside">
    <NoteBox :tone="noteTone">
      {{ noteSentences[noteTone] }}
      <template v-if="offersRetry && noteTone !== 'danger'" #action>
        <ActionButton label="Retry" icon="retry" />
      </template>
    </NoteBox>
    <ActionButton v-if="offersRetry && noteTone === 'danger'" label="Retry" icon="retry" />
  </div>
  <NoteBox v-else-if="size === 'Dismiss'" :tone="noteTone" dismissible :dismiss-state="interaction">
    {{ noteSentences[noteTone] }}
  </NoteBox>
  <NoteBox v-else-if="named(retryPlaces, variant) === 'inside'" tone="warning">
    Offline, showing saved films.
    <template #action>
      <ActionButton label="Retry" icon="retry" :state="interaction" />
    </template>
  </NoteBox>
  <div v-else class="outside">
    <NoteBox tone="danger">{{ noteSentences.danger }}</NoteBox>
    <ActionButton label="Retry" icon="retry" :state="interaction" />
  </div>
</template>

<style scoped>
.outside {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
}
</style>
