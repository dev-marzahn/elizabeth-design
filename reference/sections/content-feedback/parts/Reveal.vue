<script setup lang="ts">
defineProps<{ open: boolean; instant?: boolean }>();
</script>

<template>
  <div class="reveal" :class="{ open, instant }" :inert="!open">
    <div class="clip">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.reveal {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.reveal.open {
  grid-template-rows: 1fr;
  opacity: 1;
}

.reveal.instant {
  transition: none;
}

.clip {
  min-block-size: 0;
  overflow: clip;
  overflow-clip-margin: calc(var(--focus-width) + var(--focus-offset));
}
</style>
