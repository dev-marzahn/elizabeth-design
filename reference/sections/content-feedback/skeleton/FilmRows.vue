<script setup lang="ts">
import ScenePicture from "../parts/ScenePicture.vue";

withDefaults(defineProps<{ bones?: boolean }>(), { bones: false });

const films = [
  { title: "Harbour Lights", detail: "2019 · 1 h 52 min", scene: "dusk" },
  { title: "The Long Field", detail: "2021 · 2 h 4 min", scene: "noon" },
  { title: "Paper Kites", detail: "2016 · 1 h 38 min", scene: "dusk" },
] as const;
</script>

<template>
  <ul class="film-rows" :class="{ bones }" :aria-hidden="bones">
    <li v-for="film in films" :key="film.title" class="film">
      <span class="picture"><ScenePicture v-if="!bones" :scene="film.scene" /></span>
      <span class="copy">
        <span class="type-body-large" :class="{ 'cf-bone': bones }">{{ film.title }}</span>
        <span class="cf-muted type-body-small" :class="{ 'cf-bone': bones }">{{ film.detail }}</span>
      </span>
    </li>
  </ul>
</template>

<style scoped>
.film-rows {
  display: grid;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.film {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  min-block-size: var(--target);
  padding-block: var(--space-4);
}

.picture {
  flex: none;
  inline-size: var(--avatar-dense);
  block-size: var(--avatar-dense);
  overflow: hidden;
  border-radius: 50%;
  background-color: var(--accent-soft);
}

.copy {
  display: grid;
  justify-items: start;
}

.bones .picture {
  background-color: var(--surface-2);
}
</style>
