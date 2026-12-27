<script setup lang="ts">
import { computed, useId } from "vue";
import type { SampleProps } from "../../../src/entry.ts";
import Button from "../../../parts/Button.vue";
import TextInput from "../../../parts/TextInput.vue";
import { named, hasFlag, stateNamed } from "../../../parts/states.ts";
import { scrollPositions } from "../parts/scrollPositions.ts";
import FilterList from "./FilterList.vue";
import { initialFilters } from "./filters.ts";
import OverlayBody from "../parts/OverlayBody.vue";
import { confirmations, dialogTables, prompt, scrolledSurfaces, surfaces, type SurfaceKind } from "./surfaces.ts";

const props = defineProps<{ size: string; variant: string; state: string }>() satisfies SampleProps;
const titleId = useId();
const working = computed(() => hasFlag(stateNamed(props.state), "is-working"));
const confirmation = computed(() => (props.size === dialogTables.confirm.title ? named(confirmations, props.variant) : null));
const scrolled = computed(() => props.size === dialogTables.scrolled.title);
const surface = computed<SurfaceKind | null>(() => {
  if (scrolled.value) return named(scrolledSurfaces, props.variant);
  return props.size === dialogTables.surfaces.title ? named(surfaces, props.variant) : null;
});
</script>

<template>
  <div class="lo-screen" :class="{ tall: scrolled }" data-density="dense">
    <ul class="behind type-body-medium" aria-hidden="true">
      <li>Margaret</li>
      <li>Ines</li>
      <li>Harriet</li>
    </ul>
    <template v-if="surface">
      <div v-if="surface.scrim" class="lo-scrim" />
      <div
        class="lo-frame"
        :class="[surface.placement === 'bottom' ? 'lo-sheet frozen' : `panel ${surface.placement}`, { 'lo-drawer': surface.placement === 'end', 'lo-raised': surface.raised }]"
        role="dialog"
        :aria-labelledby="titleId"
      >
        <OverlayBody
          :title-id="titleId"
          :title="surface.title"
          :text="surface.text"
          :handle="surface.placement === 'bottom'"
          :closable="surface.actions === null"
          :frozen-at="scrolled ? named(scrollPositions, state) : undefined"
        >
          <FilterList v-if="scrolled" :model-value="initialFilters" />
          <template v-if="surface.actions" #actions>
            <Button tone="text">{{ surface.actions.secondary }}</Button>
            <Button tone="filled">{{ surface.actions.commit }}</Button>
          </template>
        </OverlayBody>
      </div>
    </template>
    <template v-else>
      <div class="lo-scrim" />
      <div class="lo-frame panel center lo-raised" :role="confirmation ? 'alertdialog' : 'dialog'" :aria-labelledby="titleId">
        <OverlayBody v-if="confirmation" :title-id="titleId" :title="confirmation.title" :text="confirmation.text">
          <template #actions>
            <Button tone="text" :disabled="working">Cancel</Button>
            <Button :tone="confirmation.tone" :busy="working">{{ confirmation.commit }}</Button>
          </template>
        </OverlayBody>
        <OverlayBody v-else :title-id="titleId" :title="prompt.title" :text="prompt.text">
          <TextInput :model-value="prompt.value" aria-label="Name" />
          <template #actions>
            <Button tone="text">Cancel</Button>
            <Button tone="filled">Save</Button>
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
}

.center {
  inset-inline: var(--space-8);
  inset-block-start: 50%;
  max-block-size: 100%;
  translate: 0 -50%;
  border-radius: var(--radius-brand-lg);
}

.tall .center {
  max-block-size: calc(100% - var(--space-16));
}

.end {
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 75%;
}

.standing {
  inset-block: var(--space-8);
  inset-inline-end: var(--space-8);
  inline-size: 70%;
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
}
</style>
