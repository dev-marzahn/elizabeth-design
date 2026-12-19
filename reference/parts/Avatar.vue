<script lang="ts">
export type AvatarShape = "row" | "row-48" | "row-36" | "tile-56";
</script>

<script setup lang="ts">
withDefaults(defineProps<{ shape: AvatarShape; initial?: string | undefined }>(), { initial: undefined });
</script>

<template>
  <span class="avatar" :class="shape">
    <span v-if="initial" class="initial type-title-medium" aria-hidden="true">{{ initial }}</span>
    <slot />
  </span>
</template>

<style scoped>
.avatar {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  overflow: hidden;
  inline-size: var(--avatar);
  block-size: var(--avatar);
  border-radius: 50%;
  background-color: var(--accent-container);
  color: var(--on-accent-container);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    block-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    border-radius var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.row-48 {
  inline-size: var(--avatar-touch);
  block-size: var(--avatar-touch);
}

.row-36 {
  inline-size: var(--avatar-dense);
  block-size: var(--avatar-dense);
}

.tile-56 {
  inline-size: var(--image-tile);
  block-size: var(--image-tile);
  border-radius: var(--radius-brand);
}

.avatar > :slotted(*),
.initial {
  grid-area: 1 / 1;
}
</style>
