<script setup lang="ts">
import Avatar from "../../../parts/Avatar.vue";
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
      <Avatar class="picture" shape="row"><ScenePicture v-if="!bones" :scene="film.scene" /></Avatar>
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
  align-content: start;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;
}

.film {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  min-block-size: var(--list-row);
  padding-block: var(--space-6);
}

.copy {
  display: grid;
  justify-items: start;
}

.bones .picture {
  background-color: var(--surface-2);
}
</style>
