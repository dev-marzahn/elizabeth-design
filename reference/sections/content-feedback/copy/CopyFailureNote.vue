<script setup lang="ts">
import NoteBox from "../tag-note/NoteBox.vue";

defineProps<{ shown: boolean }>();
const emit = defineEmits<{ dismiss: [] }>();
</script>

<template>
  <Transition name="cf-fade-default">
    <NoteBox v-if="shown" tone="danger" dismissible @dismiss="emit('dismiss')"><slot /></NoteBox>
  </Transition>
</template>
