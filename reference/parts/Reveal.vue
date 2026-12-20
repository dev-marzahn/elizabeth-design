<script setup lang="ts">
defineProps({ open: { type: Boolean, required: true }, instant: Boolean });
</script>

<template>
  <Transition name="rp-reveal" :css="!instant">
    <div v-show="open" class="rp-reveal">
      <div><slot /></div>
    </div>
  </Transition>
</template>
