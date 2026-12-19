<script setup lang="ts">
import Icon from "./Icon.vue";

defineProps<{ on: boolean; icons?: boolean; standalone?: boolean }>();
</script>

<template>
  <span class="track" :class="{ on, icons, standalone }" aria-hidden="true">
    <span class="knob">
      <span v-if="standalone" class="halo" />
      <span class="thumb">
        <Icon v-if="icons" class="glyph" :name="on ? 'check' : 'close'" size="inline" />
      </span>
    </span>
  </span>
</template>

<style scoped>
.track {
  --direction: 1;
  position: relative;
  display: block;
  flex: none;
  isolation: isolate;
  inline-size: var(--switch-width);
  block-size: var(--switch-height);
  border: var(--focus-width) solid var(--text-subtle);
  border-radius: var(--radius-pill);
  outline: var(--focus-width) solid transparent;
  outline-offset: var(--focus-offset);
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

.rp-control:is(:has(:focus-visible), .is-focus) .standalone {
  outline-color: var(--accent);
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

.halo {
  position: absolute;
  inset: calc((100% - var(--target)) / 2);
  border-radius: var(--radius-pill);
  background-color: var(--text);
  opacity: 0;
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on .halo {
  background-color: var(--accent);
}

.rp-control:is(:hover, .is-hover) .halo {
  opacity: var(--state-layer-hover);
}

.rp-control:is(:has(:focus-visible), .is-focus) .halo {
  opacity: var(--state-layer-focus);
}

.rp-control:is(:active, .is-pressed) .halo {
  opacity: var(--state-layer-pressed);
}

.thumb {
  --thumb: var(--switch-thumb-off);
  display: grid;
  place-items: center;
  inline-size: var(--thumb);
  block-size: var(--thumb);
  border-radius: var(--radius-pill);
  background-color: var(--text-subtle);
  transition:
    inline-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    block-size var(--motion-spatial-fast-duration) var(--motion-spatial-fast-easing),
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.on .thumb,
.icons .thumb {
  --thumb: var(--switch-thumb-on);
}

.on .thumb {
  background-color: var(--accent-fg);
}

.rp-control:is(:active, .is-pressed) .thumb {
  --thumb: var(--switch-thumb-pressed);
}

.thumb > .glyph {
  inline-size: var(--space-12);
  block-size: var(--space-12);
  color: var(--surface-2);
}

.on .thumb > .glyph {
  color: var(--accent);
}

.rp-control:is(:disabled, :has(:disabled), .is-disabled) .track {
  border-color: transparent;
  background-color: transparent;
}

.rp-control:is(:disabled, :has(:disabled), .is-disabled) .track::before {
  content: "";
  position: absolute;
  inset: calc(var(--focus-width) * -1);
  z-index: -1;
  border: var(--focus-width) solid var(--text);
  border-radius: inherit;
  opacity: var(--disabled-container-alpha);
}

.rp-control:is(:disabled, :has(:disabled), .is-disabled) .track.on::before {
  background-color: var(--text);
}

.rp-control:is(:disabled, :has(:disabled), .is-disabled) .thumb {
  background-color: var(--text);
  opacity: var(--disabled-alpha);
}

.rp-control:is(:disabled, :has(:disabled), .is-disabled) .on .thumb {
  background-color: var(--surface);
  opacity: 1;
}

.rp-control:is(:disabled, :has(:disabled), .is-disabled) .on .thumb > .glyph {
  color: var(--text);
  opacity: var(--disabled-alpha);
}
</style>
