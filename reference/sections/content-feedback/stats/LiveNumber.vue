<script setup lang="ts">
defineProps<{ value: number }>();
</script>

<template>
  <span class="live-number">
    <span class="count" :style="{ '--live-number': value }" aria-hidden="true" />
    <span class="rp-visually-hidden" aria-live="polite">{{ value }}</span>
  </span>
</template>

<style scoped>
@property --live-number {
  syntax: "<integer>";
  inherits: false;
  initial-value: 0;
}

.live-number {
  position: relative;
}

.count {
  counter-reset: live-number var(--live-number);
  transition: --live-number var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.count::after {
  content: counter(live-number);
}
</style>
