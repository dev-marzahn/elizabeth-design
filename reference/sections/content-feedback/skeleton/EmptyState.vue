<script setup lang="ts">
import type { PropType } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import Glyph from "../parts/Glyph.vue";
import type { PressableState } from "../parts/sampleState.ts";

defineProps({
  kind: { type: String as PropType<"empty" | "filtered" | "failed">, required: true },
  state: { type: String as PropType<PressableState>, default: "Rest" },
});
const emit = defineEmits<{ act: [] }>();
</script>

<template>
  <div class="empty-state" :class="kind">
    <template v-if="kind === 'empty'">
      <Glyph name="inbox" size="default" class="mark" />
      <h3 class="heading type-title-medium">No films yet</h3>
      <p class="next cf-muted type-body-medium">Add a folder to start your library.</p>
      <ActionButton label="Add folder" icon="folder" :state="state" @press="emit('act')" />
    </template>
    <template v-else-if="kind === 'filtered'">
      <p class="next cf-muted type-body-medium">No films match 8K.</p>
      <ActionButton label="Clear" icon="close" :state="state" @press="emit('act')" />
    </template>
    <template v-else>
      <Glyph name="danger" size="default" class="mark failed-mark" />
      <h3 class="heading type-title-medium">Couldn’t load films</h3>
      <p class="next cf-muted type-body-medium">The server didn’t answer.</p>
      <ActionButton label="Retry" icon="retry" :state="state" @press="emit('act')" />
    </template>
  </div>
</template>

<style scoped>
.empty-state {
  display: grid;
  justify-items: center;
  gap: var(--space-8);
  padding: var(--space-24) var(--space-16);
  text-align: center;
}

.filtered {
  justify-items: start;
  padding: var(--space-8) 0;
  text-align: start;
}

.mark {
  color: var(--text-muted);
}

.failed-mark {
  color: var(--danger-text);
}

.heading,
.next {
  margin: 0;
}
</style>
