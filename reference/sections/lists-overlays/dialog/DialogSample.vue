<script setup lang="ts">
import { computed, useId } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import ActionButton from "../parts/ActionButton.vue";
import { byVariant, hasFlag } from "../parts/states.ts";
import OverlayBody from "./OverlayBody.vue";
import { confirmations, dialogTables, prompt, surfaces } from "./surfaces.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const titleId = useId();
const working = computed(() => hasFlag(props.state, "is-working"));
const confirmation = computed(() => (props.size === dialogTables.confirm.title ? byVariant(confirmations, props.variant) : null));
const surface = computed(() => (props.size === dialogTables.surfaces.title ? byVariant(surfaces, props.variant) : null));
</script>

<template>
  <div class="lo-screen" data-density="dense">
    <ul class="behind type-body-medium" aria-hidden="true">
      <li>Margaret</li>
      <li>Ines</li>
      <li>Harriet</li>
    </ul>
    <template v-if="surface">
      <div v-if="surface.scrim" class="lo-scrim" />
      <div
        :class="[surface.placement === 'bottom' ? 'lo-sheet frozen' : `panel ${surface.placement}`, { 'lo-raised': surface.raised }]"
        role="dialog"
        :aria-labelledby="titleId"
      >
        <OverlayBody :title-id="titleId" :title="surface.title" :text="surface.text" />
      </div>
    </template>
    <template v-else>
      <div class="lo-scrim" />
      <div class="panel center lo-raised" :role="confirmation ? 'alertdialog' : 'dialog'" :aria-labelledby="titleId">
        <OverlayBody v-if="confirmation" :title-id="titleId" :title="confirmation.title" :text="confirmation.text">
          <template #actions>
            <ActionButton :class="{ 'is-disabled': working }">Cancel</ActionButton>
            <ActionButton :tone="confirmation.tone" :busy="working">{{ confirmation.commit }}</ActionButton>
          </template>
        </OverlayBody>
        <OverlayBody v-else :title-id="titleId" :title="prompt.title" :text="prompt.text">
          <input class="lo-field type-body-medium" :value="prompt.value" aria-label="Name" />
          <template #actions>
            <ActionButton tone="ghost">Cancel</ActionButton>
            <ActionButton tone="primary">Save</ActionButton>
          </template>
        </OverlayBody>
      </div>
    </template>
  </div>
</template>

<style scoped>
.behind {
  display: grid;
  gap: var(--space-12);
  margin: 0;
  padding: var(--space-16);
  list-style: none;
  color: var(--text);
}

.panel {
  position: absolute;
  background: var(--surface);
}

.center {
  inset-inline: var(--space-8);
  inset-block-start: 50%;
  translate: 0 -50%;
  border-radius: var(--radius-brand-lg);
}

.end {
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 75%;
  background: var(--bg-alt);
}

.standing {
  inset-block: var(--space-8);
  inset-inline-end: var(--space-8);
  inline-size: 70%;
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
}
</style>
