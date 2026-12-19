<script setup lang="ts">
defineProps({ open: { type: Boolean, required: true }, instant: Boolean });
const emit = defineEmits<{ opened: []; closing: [] }>();
</script>

<template>
  <Transition name="rp-reveal" :css="!instant" @after-enter="emit('opened')" @before-leave="emit('closing')">
    <div v-show="open" class="rp-reveal">
      <div><slot /></div>
    </div>
  </Transition>
</template>
