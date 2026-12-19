<script setup lang="ts">
import { ref } from "vue";
import Button from "../../../parts/Button.vue";
import AvatarPicture from "./AvatarPicture.vue";

const detailed = ref(false);
const scene = ref<"dusk" | "noon">("dusk");
const selected = ref(false);

function replacePicture(): void {
  scene.value = scene.value === "dusk" ? "noon" : "dusk";
}

function changeSize(): void {
  detailed.value = !detailed.value;
}

function startOver(): void {
  detailed.value = false;
  scene.value = "dusk";
  selected.value = false;
}

defineExpose({ replay: startOver });
</script>

<template>
  <div class="avatar-live">
    <span class="slot">
      <AvatarPicture v-model:selected="selected" :shape="detailed ? 'tile-56' : 'row-36'" content="image" :scene="scene" />
    </span>
    <div class="actions">
      <Button tone="text" icon="retry" @press="replacePicture">Replace picture</Button>
      <Button tone="text" icon="expand" @press="changeSize">Change size</Button>
    </div>
  </div>
</template>

<style scoped>
.avatar-live {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-16);
}

.slot {
  display: grid;
  place-items: center;
  inline-size: calc(var(--image-tile) + 2 * var(--space-4));
  block-size: calc(var(--image-tile) + 2 * var(--space-4));
}

.actions {
  display: grid;
  gap: var(--space-8);
  justify-items: start;
}
</style>
