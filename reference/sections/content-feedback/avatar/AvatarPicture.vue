<script setup lang="ts">
import type { PropType } from "vue";
import Avatar, { type AvatarShape } from "../../../parts/Avatar.vue";
import Icon from "../../../parts/Icon.vue";
import { hasFlag, interactionFlags, type PressableState } from "../../../parts/states.ts";
import ScenePicture from "../parts/ScenePicture.vue";

defineProps({
  shape: { type: String as PropType<Exclude<AvatarShape, "row">>, required: true },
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
    <Avatar class="picture" :shape="shape" :initial="content === 'initial' ? 'L' : undefined">
      <Transition v-if="content === 'image'" name="rp-fade">
        <ScenePicture :key="scene" :scene="scene" />
      </Transition>
      <Icon v-else-if="content === 'icon'" name="person" size="small" />
      <span v-if="label" class="caption type-label-small">{{ label }}</span>
    </Avatar>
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

.caption {
  align-self: end;
  justify-self: stretch;
  padding-block: var(--space-2);
  background-color: var(--picture-shade);
  color: var(--on-avatar);
  text-align: center;
}
</style>
