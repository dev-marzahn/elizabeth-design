<script lang="ts">
export type AvatarShape = "row" | "row-touch" | "row-dense" | "tile";
</script>

<script setup lang="ts">
defineProps<{ shape: AvatarShape; initial?: string | undefined }>();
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

.row-touch {
  inline-size: var(--avatar-touch);
  block-size: var(--avatar-touch);
}

.row-dense {
  inline-size: var(--avatar-dense);
  block-size: var(--avatar-dense);
}

.tile {
  inline-size: var(--image-tile);
  block-size: var(--image-tile);
  border-radius: var(--radius-brand);
}

.avatar > :slotted(*),
.initial {
  grid-area: 1 / 1;
}
</style>
