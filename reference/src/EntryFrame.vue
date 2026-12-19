<script setup lang="ts">
import { ref } from "vue";
import ComparisonGrid from "./ComparisonGrid.vue";
import { isReplayable, type Entry } from "./entry.ts";
import ShellIcon from "./ShellIcon.vue";

const props = defineProps<{
  entry: Entry;
  group: string;
  fullTablesOnly: boolean;
}>();

const live = ref<unknown>(null);

function replay(): void {
  if (!isReplayable(live.value)) throw new Error(`${props.entry.name}: expose replay() on the live component or set replayable to false`);
  live.value.replay();
}
</script>

<template>
  <article class="entry" :aria-labelledby="entry.id">
    <header class="heading">
      <p class="eyebrow type-label-medium">{{ group }}</p>
      <h2 :id="entry.id" class="name type-headline-large" tabindex="-1">{{ entry.name }}</h2>
      <p class="rule type-body-large">{{ entry.rule }}</p>
    </header>
    <section v-if="entry.live" class="try" :class="{ bare: entry.live.containsPanel }" aria-label="Try it">
      <div class="copy">
        <h3 class="prompt type-title-medium">{{ entry.live.prompt }}</h3>
        <p class="instruction type-body-medium">{{ entry.live.instruction }}</p>
      </div>
      <div class="controls">
        <component :is="entry.live.component" ref="live" />
        <button v-if="entry.live.replayable" type="button" class="replay shell-control shell-button type-label-large" @click="replay">
          Replay
          <ShellIcon name="replay" />
        </button>
      </div>
    </section>
    <div class="comparison">
      <ComparisonGrid
        v-for="size in entry.sizes"
        :key="size.title"
        :size="size"
        :sample="entry.sample"
        :full-table-only="fullTablesOnly"
      />
    </div>
  </article>
</template>

<style scoped>
.entry {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-24);
  min-inline-size: 0;
}

.heading {
  display: grid;
}

.eyebrow {
  margin: 0;
  color: var(--text-muted);
}

.name {
  margin: var(--space-6) 0 0;
  outline: none;
}

.rule {
  margin: var(--space-8) 0 0;
  color: var(--text);
}

.try {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-16);
  padding: var(--space-20);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background: var(--surface);
  box-shadow: var(--shadow-soft);
}

[data-density="touch"] .try {
  flex-direction: column;
  align-items: stretch;
  gap: var(--space-8);
  padding: var(--space-16);
}

.try.bare {
  padding: 0;
  border: none;
  background: none;
  box-shadow: none;
}

.copy {
  display: grid;
  gap: var(--space-4);
}

.prompt,
.instruction {
  margin: 0;
}

.instruction {
  color: var(--text-muted);
}

.controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-16);
}

[data-density="touch"] .controls {
  justify-content: space-between;
  gap: var(--space-8);
}

.heading, .copy, .controls {
  min-inline-size: 0;
  overflow-wrap: anywhere;
}

.comparison {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-32);
  margin-block-start: var(--space-8);
}

[data-density="touch"] .comparison {
  gap: var(--space-24);
  margin-block-start: 0;
}
</style>
