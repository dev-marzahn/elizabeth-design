<script setup lang="ts">
import { ref, useId } from "vue";
import ActionButton from "../parts/ActionButton.vue";
import Overlay from "./Overlay.vue";
import OverlayBody from "./OverlayBody.vue";
import { confirmations, prompt, surfaces } from "./surfaces.ts";

type Opened = "prompt" | "confirm" | "sheet" | "flat-sheet" | "drawer" | null;

const opened = ref<Opened>(null);
const standing = ref(false);
const sheetExpanded = ref(false);
const name = ref(prompt.value);
const outcome = ref("Nothing changed yet");
const ids = { prompt: useId(), confirm: useId(), sheet: useId(), flatSheet: useId(), drawer: useId(), standing: useId() };
const confirmation = confirmations["Danger commit"];
const { "Bottom sheet": sheet, "Scrim-only sheet": flatSheet, "End drawer": drawer, "Standing panel": panel } = surfaces;

function finish(result: string): void {
  outcome.value = result;
  opened.value = null;
}

function openSheet(): void {
  sheetExpanded.value = false;
  opened.value = "sheet";
}

function replay(): void {
  opened.value = "prompt";
}

defineExpose({ replay });
</script>

<template>
  <div class="live-dialogs" data-density="dense">
    <div class="triggers">
      <ActionButton aria-haspopup="dialog" @click="opened = 'prompt'">Rename</ActionButton>
      <ActionButton aria-haspopup="dialog" @click="opened = 'confirm'">Delete</ActionButton>
      <ActionButton aria-haspopup="dialog" @click="openSheet">{{ sheet.label }}</ActionButton>
      <ActionButton aria-haspopup="dialog" @click="opened = 'flat-sheet'">{{ flatSheet.label }}</ActionButton>
      <ActionButton aria-haspopup="dialog" @click="opened = 'drawer'">{{ drawer.label }}</ActionButton>
      <ActionButton :aria-expanded="standing" :aria-controls="ids.standing" @click="standing = !standing">{{ panel.label }}</ActionButton>
    </div>
    <div class="stage">
      <p class="outcome type-body-medium" role="status">{{ outcome }}</p>
      <Transition name="lo-expand">
        <aside v-if="standing" :id="ids.standing" class="standing" :aria-labelledby="`${ids.standing}-title`">
          <OverlayBody :title-id="`${ids.standing}-title`" :title="panel.title" :text="panel.text">
            <template #actions>
              <ActionButton tone="ghost" @click="standing = false">Close</ActionButton>
            </template>
          </OverlayBody>
        </aside>
      </Transition>
    </div>

    <Overlay :open="opened === 'prompt'" placement="center" :labelledby="ids.prompt" @dismiss="opened = null">
      <form @submit.prevent="finish(`Renamed to ${name}`)">
        <OverlayBody :title-id="ids.prompt" :title="prompt.title" :text="prompt.text">
          <input v-model="name" class="lo-field type-body-medium" aria-label="Name" autofocus />
          <template #actions>
            <ActionButton tone="ghost" @click="opened = null">Cancel</ActionButton>
            <ActionButton tone="primary" type="submit">Save</ActionButton>
          </template>
        </OverlayBody>
      </form>
    </Overlay>

    <Overlay :open="opened === 'confirm'" placement="center" :labelledby="ids.confirm" role="alertdialog" @dismiss="opened = null">
      <OverlayBody :title-id="ids.confirm" :title="confirmation.title" :text="confirmation.text">
        <template #actions>
          <ActionButton autofocus @click="opened = null">Cancel</ActionButton>
          <ActionButton :tone="confirmation.tone" @click="finish('Deleted Margaret')">{{ confirmation.commit }}</ActionButton>
        </template>
      </OverlayBody>
    </Overlay>

    <Overlay :open="opened === 'sheet'" placement="bottom" :labelledby="ids.sheet" @dismiss="opened = null">
      <OverlayBody :title-id="ids.sheet" :title="sheet.title" :text="sheet.text">
        <Transition name="lo-collapse">
          <div v-if="sheetExpanded" class="lo-collapsible">
            <p class="more type-body-medium">Newest first keeps today's drafts on top. Name order groups sources by person.</p>
          </div>
        </Transition>
        <template #actions>
          <ActionButton tone="ghost" :aria-expanded="sheetExpanded" @click="sheetExpanded = !sheetExpanded">
            {{ sheetExpanded ? "Show less" : "Show more" }}
          </ActionButton>
          <ActionButton tone="primary" @click="finish('Sorted newest first')">Newest first</ActionButton>
        </template>
      </OverlayBody>
    </Overlay>

    <Overlay :open="opened === 'flat-sheet'" placement="bottom" :raised="false" :labelledby="ids.flatSheet" @dismiss="opened = null">
      <OverlayBody :title-id="ids.flatSheet" :title="flatSheet.title" :text="flatSheet.text">
        <template #actions>
          <ActionButton tone="ghost" @click="opened = null">Cancel</ActionButton>
          <ActionButton tone="primary" @click="finish('Link copied')">Copy link</ActionButton>
        </template>
      </OverlayBody>
    </Overlay>

    <Overlay :open="opened === 'drawer'" placement="end" :labelledby="ids.drawer" @dismiss="opened = null">
      <OverlayBody :title-id="ids.drawer" :title="drawer.title" :text="drawer.text">
        <template #actions>
          <ActionButton tone="ghost" @click="opened = null">Close</ActionButton>
        </template>
      </OverlayBody>
    </Overlay>
  </div>
</template>

<style scoped>
.live-dialogs {
  display: grid;
  gap: var(--space-12);
  text-align: start;
}

.triggers {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-8);
}

.stage {
  position: relative;
  min-block-size: var(--lo-stage-overlay-room-block);
  padding: var(--space-16);
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background: var(--bg);
}

.outcome {
  margin: 0;
  color: var(--text-muted);
}

.standing {
  position: absolute;
  inset-block: var(--space-8);
  inset-inline-end: var(--space-8);
  max-inline-size: calc(100% - var(--space-16));
  overflow: auto;
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background: var(--surface);
  box-shadow: var(--shadow-elev);
}

.more {
  margin: 0;
  color: var(--text-muted);
}
</style>
