<script setup lang="ts">
import { computed, ref } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import { useDelayedPlaceholder } from "../parts/delayedPlaceholder.ts";
import EmptyState from "./EmptyState.vue";
import FilmRows from "./FilmRows.vue";

type Outcome = "loaded" | "filtered" | "failed";

const outcome = ref<Outcome>("loaded");
const { loading, placeholder, start, stop } = useDelayedPlaceholder();
const emptyKind = computed(() => (outcome.value === "loaded" ? undefined : outcome.value));

function finish(next: Outcome): void {
  stop();
  outcome.value = next;
}

function recover(): void {
  if (outcome.value === "filtered") finish("loaded");
  else start();
}

defineExpose({ replay: start });
</script>

<template>
  <div class="skeleton-live">
    <div class="stage" aria-live="polite" :aria-busy="loading">
      <FilmRows bones class="footprint" />
      <Transition name="cf-fade-fast">
        <FilmRows v-if="placeholder" bones />
      </Transition>
      <Transition name="cf-fade-fast">
        <FilmRows v-if="!loading && outcome === 'loaded'" />
      </Transition>
      <Transition name="cf-fade-default">
        <EmptyState
          v-if="!loading && emptyKind"
          :key="emptyKind"
          :kind="emptyKind"
          @act="recover"
        />
      </Transition>
    </div>
    <div class="controls">
      <template v-if="loading">
        <ActionButton label="Finish loading" icon="check" @press="finish('loaded')" />
        <ActionButton label="Fail loading" icon="danger" @press="finish('failed')" />
      </template>
      <template v-else>
        <ActionButton label="Reload" icon="retry" @press="start" />
        <ActionButton v-if="outcome === 'loaded'" label="Filter to 8K" icon="filter" @press="outcome = 'filtered'" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.skeleton-live {
  display: grid;
  gap: var(--space-12);
}

.stage {
  display: grid;
}

.stage > * {
  grid-area: 1 / 1;
}

.footprint {
  visibility: hidden;
}

.controls {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}
</style>
