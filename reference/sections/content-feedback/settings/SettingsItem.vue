<script setup lang="ts">
defineProps<{ placeholder: boolean }>();
</script>

<template>
  <li class="item">
    <Transition name="cf-fade-fast">
      <div v-show="!placeholder" class="layer"><slot /></div>
    </Transition>
    <Transition name="cf-fade-fast">
      <div v-show="placeholder" class="layer"><slot name="skeleton" /></div>
    </Transition>
  </li>
</template>

<style scoped>
.item {
  display: grid;
}

.layer {
  display: grid;
  grid-area: 1 / 1;
}
</style>
