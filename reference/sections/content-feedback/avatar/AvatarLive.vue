<script setup lang="ts">
import { ref } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import AvatarPicture from "./AvatarPicture.vue";

const detailed = ref(false);
const scene = ref<"dusk" | "noon">("dusk");
const selected = ref(false);

function replacePicture() {
  scene.value = scene.value === "dusk" ? "noon" : "dusk";
}

defineExpose({ replay: () => (detailed.value = !detailed.value) });
</script>

<template>
  <div class="avatar-live">
    <AvatarPicture v-model:selected="selected" :shape="detailed ? 'tile-56' : 'row-36'" content="image" :scene="scene" />
    <ActionButton label="Replace picture" icon="retry" @press="replacePicture" />
  </div>
</template>

<style scoped>
.avatar-live {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-16);
}
</style>
