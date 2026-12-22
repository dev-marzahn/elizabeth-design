<script setup lang="ts">
import { computed, ref, watch, type PropType } from "vue";
import { extentOf, percentText, type Limit } from "./progress.ts";

const props = defineProps({
  label: { type: String, required: true },
  percent: { type: Number as PropType<number | undefined>, default: undefined },
  amounts: { type: String as PropType<string | undefined>, default: undefined },
  limit: { type: Object as PropType<Limit | undefined>, default: undefined },
});

const extent = computed(() => extentOf(props.percent));

const tone = computed<Limit["tone"] | undefined>((lastTone) =>
  extent.value === "missing" ? lastTone : props.limit?.tone,
);

const followsMissing = ref(false);
watch([() => props.percent, () => props.limit], (_, [lastPercent]) => {
  followsMissing.value = extentOf(lastPercent) === "missing";
});

const reading = computed(() => {
  if (props.percent === undefined) return undefined;
  const value = props.amounts ?? percentText(props.percent);
  const parts = props.limit ? [value, props.limit.word] : [value];
  return {
    shown: parts.join(" · "),
    progressbar: {
      role: "progressbar",
      "aria-label": props.label,
      "aria-valuemin": 0,
      "aria-valuemax": 100,
      "aria-valuenow": Math.min(props.percent, 100),
      "aria-valuetext": parts.join(", "),
    },
  };
});
</script>

<template>
  <div class="progress" :class="[extent, tone && `rp-tone-${tone}`, { 'follows-missing': followsMissing }]">
    <div class="words type-label-medium" aria-hidden="true">
      <span class="label">{{ label }}</span>
      <span class="value cf-figures">{{ reading?.shown ?? "—" }}</span>
    </div>
    <span v-if="!reading" class="rp-visually-hidden">{{ label }}, Not available</span>
    <div class="bar" :style="{ '--percent': `${percent ?? 0}%` }" v-bind="reading?.progressbar">
      <span class="fill" />
      <span class="track" />
    </div>
  </div>
</template>

<style scoped>
@property --filled {
  syntax: "<length-percentage>";
  inherits: true;
  initial-value: 0%;
}

.progress {
  --progress-ink: var(--tone-text, var(--accent));
  --progress-value-ink: var(--tone-text, var(--text-muted));
  display: grid;
  gap: var(--space-6);
  min-inline-size: 0;
  text-align: start;
}

.words {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  column-gap: var(--space-12);
}

.label {
  min-inline-size: 0;
  color: var(--text);
  overflow-wrap: anywhere;
}

.value {
  color: var(--progress-value-ink);
  transition: color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.missing .value {
  color: var(--text-muted);
}

:is(.missing, .follows-missing) .value {
  transition: none;
}

.bar {
  --filled: clamp(
    var(--progress-thickness),
    var(--percent),
    calc(100% - var(--space-4) - var(--progress-thickness))
  );
  position: relative;
  overflow: hidden;
  block-size: var(--progress-thickness);
  border-radius: var(--radius-pill);
  transition: --filled var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

:is(.missing, .empty) .bar {
  --filled: 0%;
}

.full .bar {
  --filled: 100%;
}

.fill,
.track {
  position: absolute;
  inset-block: 0;
  contain: paint;
}

.fill {
  inset-inline-start: 0;
  inline-size: var(--filled);
}

.track {
  inset-inline: min(100%, calc(var(--filled) + min(var(--filled), var(--space-4)))) 0;
}

.fill::before,
.track::before {
  content: "";
  position: absolute;
  inset-block: 0;
  inline-size: max(100%, var(--progress-thickness));
  border-radius: var(--radius-pill);
}

.fill::before {
  inset-inline-end: 0;
  background-color: var(--progress-ink);
}

.track::before {
  inset-inline-start: 0;
  background-color: var(--surface-3);
}

.track::after {
  content: "";
  position: absolute;
  inset-block-start: calc((var(--progress-thickness) - var(--progress-stop)) / 2);
  inset-inline-start: calc(max(100%, var(--progress-thickness)) - (var(--progress-thickness) + var(--progress-stop)) / 2);
  inline-size: var(--progress-stop);
  block-size: var(--progress-stop);
  border-radius: var(--radius-pill);
  background-color: var(--progress-ink);
}

.fill::before,
.track::after {
  transition:
    background-color var(--motion-effects-fast-duration) var(--motion-effects-fast-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.follows-missing .fill::before,
.follows-missing .track::after {
  transition-property: opacity;
}

:is(.missing, .full) .track::after {
  opacity: 0;
}
</style>
