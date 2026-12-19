<script setup lang="ts">
defineProps<{ on: boolean }>();
</script>

<template>
  <span class="track" :class="{ on }" aria-hidden="true">
    <span class="knob"><span class="thumb" /></span>
  </span>
</template>

<style scoped>
.track {
  --direction: 1;
  position: relative;
  display: block;
  flex: none;
  inline-size: var(--switch-width);
  block-size: var(--switch-height);
  border: var(--focus-width) solid var(--text-subtle);
  border-radius: var(--radius-pill);
  background-color: var(--surface-2);
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    border-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.track:dir(rtl) {
  --direction: -1;
}

.track.on {
  border-color: var(--accent);
  background-color: var(--accent);
}

.rp-control:is(:hover, .is-hover, :active, .is-pressed) .track.on {
  border-color: var(--accent-hover);
  background-color: var(--accent-hover);
}

.knob {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  transition: translate var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing);
}

.on .knob {
  translate: calc((var(--switch-width) - var(--switch-height)) * var(--direction)) 0;
}

.thumb {
  inline-size: var(--switch-thumb-off);
  block-size: var(--switch-thumb-off);
  border-radius: var(--radius-pill);
  background-color: var(--text-subtle);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    block-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on .thumb {
  inline-size: var(--switch-thumb-on);
  block-size: var(--switch-thumb-on);
  background-color: var(--accent-fg);
}
</style>
