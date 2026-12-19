<script setup lang="ts">
import type { PropType } from "vue";
import Icon from "../../../parts/Icon.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";
import ScenePicture from "../parts/ScenePicture.vue";

defineProps({
  shape: { type: String as PropType<"row-48" | "row-36" | "tile-56">, required: true },
  content: { type: String as PropType<"image" | "initial" | "icon">, required: true },
  scene: { type: String as PropType<"dusk" | "noon">, default: "dusk" },
  label: { type: String, default: "" },
  state: { type: String as PropType<PressableState>, default: "Rest" },
});
const selected = defineModel<boolean>("selected", { default: false });
</script>

<template>
  <button
    type="button"
    class="target rp-control rp-bare"
    :class="[shape, interactionFlags(state), { selected }]"
    :disabled="hasFlag(state, 'is-disabled')"
    :aria-pressed="selected"
    aria-label="Lena Marsh"
    @click="selected = !selected"
  >
    <span class="rp-state-layer" />
    <span class="picture">
      <template v-if="content === 'image'">
        <Transition name="rp-fade">
          <ScenePicture :key="scene" :scene="scene" />
        </Transition>
      </template>
      <span v-else-if="content === 'initial'" class="fallback type-title-medium">L</span>
      <span v-else class="fallback"><Icon name="person" size="small" /></span>
      <span v-if="label" class="caption type-label-small">{{ label }}</span>
    </span>
  </button>
</template>

<style scoped>
.target {
  display: grid;
  place-items: center;
  min-inline-size: var(--target);
  min-block-size: var(--target);
  padding: var(--space-4);
  border-radius: 50%;
}

.target.tile-56 {
  border-radius: calc(var(--radius-brand) + var(--space-4));
}

.picture {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  background-color: var(--accent-soft);
  color: var(--accent-text);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    block-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    border-radius var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.row-48 .picture {
  inline-size: var(--avatar-touch);
  block-size: var(--avatar-touch);
}

.row-36 .picture {
  inline-size: var(--avatar-dense);
  block-size: var(--avatar-dense);
}

.tile-56 .picture {
  inline-size: var(--image-tile);
  block-size: var(--image-tile);
  border-radius: var(--radius-brand);
}

.picture::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow:
    inset 0 0 0 var(--focus-width) var(--accent),
    inset 0 0 0 calc(var(--focus-width) + var(--space-2)) var(--surface);
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.selected .picture::after {
  opacity: 1;
}

.picture > * {
  grid-area: 1 / 1;
}

.caption {
  align-self: end;
  justify-self: stretch;
  padding-block: var(--space-2);
  background-color: var(--picture-shade);
  color: var(--on-avatar);
  text-align: center;
}
</style>
