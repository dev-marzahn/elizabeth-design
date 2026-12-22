<script setup lang="ts">
import { ref } from "vue";
import Button from "../../../parts/Button.vue";
import Choice from "../../../parts/Choice.vue";
import { jump } from "../../../parts/motion.ts";
import { useCycle } from "../parts/cycle.ts";
import ProgressBar from "./ProgressBar.vue";
import type { Progress } from "./progress.ts";
import { budget, nearLimit, onTrack, overLimit, work } from "./samples.ts";

interface Step extends Progress {
  readonly announcement?: string;
}

const bars = [
  {
    label: work,
    action: "Import more",
    ...useCycle<Step>([{ percent: 0 }, { percent: 35 }, { percent: 72 }, { percent: 100, announcement: "Import complete" }]),
  },
  {
    label: budget,
    action: "Spend more",
    ...useCycle<Step>([
      { percent: 60, limit: onTrack },
      { percent: 82, limit: nearLimit, announcement: `${budget}, ${nearLimit.word}` },
      { percent: 124, limit: overLimit, announcement: `${budget}, ${overLimit.word}` },
    ]),
  },
];

const stage = ref<HTMLElement | null>(null);
const rightToLeft = ref(false);

async function replay(): Promise<void> {
  if (!stage.value) return;
  await jump(stage.value, () => bars.forEach((bar) => bar.restart()));
  bars.forEach((bar) => bar.advance());
}

defineExpose({ replay });
</script>

<template>
  <div ref="stage" class="progress-live">
    <div v-for="{ label, action, current, advance } in bars" :key="label" class="step">
      <ProgressBar
        :label="label"
        :percent="current.value.percent"
        :limit="current.value.limit"
        :dir="rightToLeft ? 'rtl' : 'ltr'"
      />
      <span class="rp-visually-hidden" aria-live="polite">{{ current.value.announcement }}</span>
      <Button tone="text" icon="plus" @press="advance">{{ action }}</Button>
    </div>
    <Choice kind="switch" label="Right to left" :value="rightToLeft ? 'on' : 'off'" flush @change="rightToLeft = $event" />
  </div>
</template>

<style scoped>
.progress-live {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-16);
  inline-size: calc(var(--space-32) * 10);
  max-inline-size: 100%;
}

.step {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-8);
  justify-items: start;
}

.step > :first-child {
  justify-self: stretch;
}
</style>
