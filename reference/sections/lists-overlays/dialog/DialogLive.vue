<script setup lang="ts">
import { ref, useId } from "vue";
import Button from "../../../parts/Button.vue";
import TextInput from "../../../parts/TextInput.vue";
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
      <Button tone="secondary" aria-haspopup="dialog" @press="opened = 'prompt'">Rename</Button>
      <Button tone="secondary" aria-haspopup="dialog" @press="opened = 'confirm'">Delete</Button>
      <Button tone="secondary" aria-haspopup="dialog" @press="openSheet">{{ sheet.label }}</Button>
      <Button tone="secondary" aria-haspopup="dialog" @press="opened = 'flat-sheet'">{{ flatSheet.label }}</Button>
      <Button tone="secondary" aria-haspopup="dialog" @press="opened = 'drawer'">{{ drawer.label }}</Button>
      <Button tone="secondary" :aria-expanded="standing" :aria-controls="ids.standing" @press="standing = !standing">{{ panel.label }}</Button>
    </div>
    <div class="stage">
      <p class="outcome type-body-medium" role="status">{{ outcome }}</p>
      <Transition name="rp-overlay">
        <aside v-if="standing" :id="ids.standing" class="standing" :aria-labelledby="`${ids.standing}-title`">
          <OverlayBody :title-id="`${ids.standing}-title`" :title="panel.title" :text="panel.text">
            <template #actions>
              <Button tone="ghost" @press="standing = false">Close</Button>
            </template>
          </OverlayBody>
        </aside>
      </Transition>
    </div>

    <Overlay :open="opened === 'prompt'" placement="center" :labelledby="ids.prompt" @dismiss="opened = null">
      <form @submit.prevent="finish(`Renamed to ${name}`)">
        <OverlayBody :title-id="ids.prompt" :title="prompt.title" :text="prompt.text">
          <TextInput v-model="name" aria-label="Name" autofocus />
          <template #actions>
            <Button tone="ghost" @press="opened = null">Cancel</Button>
            <Button tone="primary" type="submit">Save</Button>
          </template>
        </OverlayBody>
      </form>
    </Overlay>

    <Overlay :open="opened === 'confirm'" placement="center" :labelledby="ids.confirm" role="alertdialog" @dismiss="opened = null">
      <OverlayBody :title-id="ids.confirm" :title="confirmation.title" :text="confirmation.text">
        <template #actions>
          <Button tone="secondary" autofocus @press="opened = null">Cancel</Button>
          <Button :tone="confirmation.tone" @press="finish('Deleted Margaret')">{{ confirmation.commit }}</Button>
        </template>
      </OverlayBody>
    </Overlay>

    <Overlay :open="opened === 'sheet'" placement="bottom" :labelledby="ids.sheet" @dismiss="opened = null">
      <OverlayBody :title-id="ids.sheet" :title="sheet.title" :text="sheet.text">
        <template #more>
          <Transition name="rp-reveal">
            <div v-if="sheetExpanded" class="rp-reveal">
              <div>
                <p class="more type-body-medium">Newest first keeps today's drafts on top. Name order groups sources by person.</p>
              </div>
            </div>
          </Transition>
        </template>
        <template #actions>
          <Button tone="ghost" :aria-expanded="sheetExpanded" @press="sheetExpanded = !sheetExpanded">
            {{ sheetExpanded ? "Show less" : "Show more" }}
          </Button>
          <Button tone="primary" @press="finish('Sorted newest first')">Newest first</Button>
        </template>
      </OverlayBody>
    </Overlay>

    <Overlay :open="opened === 'flat-sheet'" placement="bottom" :raised="false" :labelledby="ids.flatSheet" @dismiss="opened = null">
      <OverlayBody :title-id="ids.flatSheet" :title="flatSheet.title" :text="flatSheet.text">
        <template #actions>
          <Button tone="ghost" @press="opened = null">Cancel</Button>
          <Button tone="primary" @press="finish('Link copied')">Copy link</Button>
        </template>
      </OverlayBody>
    </Overlay>

    <Overlay :open="opened === 'drawer'" placement="end" :labelledby="ids.drawer" @dismiss="opened = null">
      <OverlayBody :title-id="ids.drawer" :title="drawer.title" :text="drawer.text">
        <template #actions>
          <Button tone="ghost" @press="opened = null">Close</Button>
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
  padding-block-start: var(--space-12);
  color: var(--text-muted);
}
</style>
