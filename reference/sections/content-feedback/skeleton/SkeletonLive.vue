<script setup lang="ts">
import { computed, ref } from "vue";
import Button from "../../../parts/Button.vue";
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

defineExpose({ replay: () => finish("loaded") });
</script>

<template>
  <div class="skeleton-live">
    <div class="stage" aria-live="polite" :aria-busy="loading">
      <FilmRows bones class="footprint" />
      <EmptyState kind="failed" class="footprint" />
      <Transition name="rp-fade">
        <FilmRows v-if="placeholder" bones />
      </Transition>
      <Transition name="rp-fade">
        <FilmRows v-if="!loading && outcome === 'loaded'" />
      </Transition>
      <Transition name="rp-fade-default">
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
        <Button tone="text" icon="check" @press="finish('loaded')">Finish loading</Button>
        <Button tone="text" icon="error" @press="finish('failed')">Fail loading</Button>
      </template>
      <template v-else>
        <Button tone="text" icon="retry" @press="start">Reload</Button>
        <Button tone="text" v-if="outcome === 'loaded'" icon="filter" @press="outcome = 'filtered'">Filter to 8K</Button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.skeleton-live {
  display: grid;
  gap: var(--space-12);
  inline-size: calc(var(--space-32) * 11);
  max-inline-size: 100%;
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
