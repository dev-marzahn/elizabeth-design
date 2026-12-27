<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import IconButton from "../../../parts/IconButton.vue";
import Segmented from "../../../parts/Segmented.vue";
import { movesAhead, sharedAxis } from "../parts/sharedAxis.ts";
import Destination from "./Destination.vue";
import { destinations, type NavigationDestination } from "./destinations.ts";
import TopBar from "./TopBar.vue";

const navigations = ["rail", "bar"] as const;
type Navigation = (typeof navigations)[number];
const navigationLabels: Readonly<Record<Navigation, string>> = { rail: "Rail", bar: "Bar" };
const navigation = ref<Navigation>("rail");
const onRail = computed(() => navigation.value === "rail");
const railChosenExpanded = ref(true);
const expandedRailFits = ref(true);
const railExpanded = computed(() => railChosenExpanded.value && expandedRailFits.value);
const canToggleRail = computed(() => onRail.value && expandedRailFits.value);
const example = ref<HTMLElement | null>(null);
const narrowestExpanded = ref<HTMLElement | null>(null);

function measureExpandedRail(): void {
  if (!example.value || !narrowestExpanded.value) return;
  expandedRailFits.value = narrowestExpanded.value.getBoundingClientRect().width <= example.value.getBoundingClientRect().width;
}

const expandedRailRoom = new ResizeObserver(measureExpandedRail);
onMounted(() => {
  for (const box of [example.value, narrowestExpanded.value]) if (box) expandedRailRoom.observe(box);
});
onBeforeUnmount(() => expandedRailRoom.disconnect());
const railItems = ref<HTMLElement | null>(null);
const railInlineSize = ref<string>();
const railItemsSize = new ResizeObserver(([items]) => {
  const inlineSize = items?.borderBoxSize[0]?.inlineSize;
  if (inlineSize) railInlineSize.value = `${inlineSize}px`;
});
watch(railItems, (items) => {
  railItemsSize.disconnect();
  if (items) railItemsSize.observe(items);
}, { flush: "post" });
onBeforeUnmount(() => railItemsSize.disconnect());
const current = ref<NavigationDestination>(destinations[0]);
const contents: Readonly<Record<NavigationDestination["key"], { heading: string; line: string }>> = {
  home: { heading: "4 recent sources", line: "Opened in the last week." },
  library: { heading: "12 sources", line: "3 pinned, the rest in folders." },
  people: { heading: "3 people", line: "Each of them can edit the library." },
};
const content = computed(() => contents[current.value.key]);
const destinationKeys = destinations.map((destination) => destination.key);
const movingAhead = ref(true);
const axis = computed(() => sharedAxis(onRail.value ? "vertical" : "horizontal", movingAhead.value));

function choose(destination: NavigationDestination) {
  movingAhead.value = movesAhead(destinationKeys, current.value.key, destination.key);
  current.value = destination;
}
</script>

<template>
  <div ref="example" class="live-navigation">
    <div ref="narrowestExpanded" class="narrowest-expanded" aria-hidden="true" inert>
      <TopBar v-for="destination in destinations" :key="destination.key" :title="destination.label">
        <template #leading><div class="toggle-slot" /></template>
      </TopBar>
      <div class="body">
        <div class="rail-items">
          <Destination v-for="destination in destinations" :key="destination.key" :icon="destination.icon" :label="destination.label" kind="rail" />
        </div>
        <div class="canvas">
          <div v-for="{ heading, line } in contents" :key="heading">
            <p class="heading type-title-medium">{{ heading }}</p>
            <p class="line type-body-medium">{{ line }}</p>
          </div>
        </div>
      </div>
    </div>
    <Segmented v-model="navigation" caption="Navigation" :options="navigations" :labels="navigationLabels" />
    <div class="frame" :class="{ narrow: !onRail }">
      <TopBar :title="current.label">
        <template #leading>
          <div class="toggle-slot" :class="{ hidden: !canToggleRail }" :inert="!canToggleRail">
            <IconButton
              icon="menu"
              :label="railExpanded ? 'Collapse rail' : 'Expand rail'"
              :aria-expanded="railExpanded"
              @click="railChosenExpanded = !railChosenExpanded"
            />
          </div>
        </template>
      </TopBar>
      <div class="body">
        <Transition name="lo-rail">
          <nav v-if="onRail" class="rail-nav" :style="{ inlineSize: railInlineSize }" aria-label="Rail">
            <Transition name="lo-rail-items">
              <div :key="String(railExpanded)" ref="railItems" class="rail-items" :class="{ collapsed: !railExpanded }">
                <Destination
                  v-for="destination in destinations"
                  :key="destination.key"
                  :icon="destination.icon"
                  :label="destination.label"
                  :kind="railExpanded ? 'rail' : 'collapsed-rail'"
                  :current="destination.key === current.key"
                  @choose="choose(destination)"
                />
              </div>
            </Transition>
          </nav>
        </Transition>
        <div class="canvas">
          <Transition :name="axis">
            <div :key="current.key" class="summary">
              <h5 class="heading type-title-medium">{{ content.heading }}</h5>
              <p class="line type-body-medium">{{ content.line }}</p>
            </div>
          </Transition>
        </div>
      </div>
      <Transition name="lo-bar">
        <nav v-if="!onRail" class="bar-nav" aria-label="Navigation bar">
          <Destination
            v-for="destination in destinations"
            :key="destination.key"
            :icon="destination.icon"
            :label="destination.label"
            kind="bar"
            :current="destination.key === current.key"
            @choose="choose(destination)"
          />
        </nav>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.live-navigation {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  justify-items: start;
  gap: var(--space-12);
  inline-size: var(--lo-stage-navigation-inline);
  min-inline-size: 0;
  max-inline-size: 100%;
}

.narrowest-expanded {
  position: fixed;
  visibility: hidden;
  inline-size: min-content;
  border: var(--hairline) solid;
}

.narrowest-expanded,
.narrowest-expanded :deep(.titles) {
  overflow-wrap: normal;
}

.narrowest-expanded .rail-items {
  flex: none;
  margin-inline-end: var(--hairline);
}

.frame {
  display: grid;
  grid-template-rows: auto 1fr auto;
  inline-size: var(--lo-stage-navigation-inline);
  max-inline-size: 100%;
  min-block-size: var(--lo-stage-navigation-block);
  overflow: hidden;
  border: var(--hairline) solid var(--border);
  border-radius: var(--radius-brand-lg);
  background: var(--bg);
  text-align: start;
  transition: inline-size var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.frame.narrow {
  inline-size: var(--lo-stage-navigation-narrow-inline);
}

.toggle-slot {
  display: flex;
  flex: none;
  inline-size: var(--control-s);
  margin-inline: calc(var(--space-8) * -1) var(--space-8);
  transition:
    inline-size var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    margin var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.toggle-slot.hidden {
  inline-size: 0;
  margin-inline: 0;
  overflow: hidden;
  opacity: 0;
}

.body {
  position: relative;
  display: flex;
  min-block-size: 0;
}

.rail-nav {
  display: grid;
  flex: none;
  align-content: start;
  grid-template-columns: minmax(0, 1fr);
  box-sizing: content-box;
  overflow: hidden;
  border-inline-end: var(--hairline) solid var(--border);
  background: var(--bg-alt);
  transition:
    translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    inline-size var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.rail-items {
  --rail-inline: var(--lo-stage-rail-inline);
  display: grid;
  grid-area: 1 / 1;
  justify-self: start;
  align-content: start;
  gap: var(--space-4);
  inline-size: min-content;
  min-inline-size: calc(var(--rail-inline) - var(--hairline));
  padding: var(--space-8);
}

.rail-items.collapsed {
  --rail-inline: var(--lo-stage-rail-collapsed-inline);
  gap: var(--space-8);
}

.lo-rail-items-enter-active {
  transition: opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing) var(--motion-effects-fast-duration);
}

.lo-rail-items-leave-active {
  transition: opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.lo-rail-items-enter-from,
.lo-rail-items-leave-to {
  opacity: 0;
}

.canvas {
  display: grid;
  flex: 1;
  align-content: start;
  min-inline-size: 0;
  padding: var(--space-16);
  overflow: hidden;
}

.summary {
  display: grid;
  grid-area: 1 / 1;
  gap: var(--space-4);
}

.heading,
.line {
  margin: 0;
}

.heading {
  color: var(--text);
}

.line {
  color: var(--text-muted);
}

.bar-nav {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding-block: var(--space-8);
  padding-inline: var(--space-4);
  border-block-start: var(--hairline) solid var(--border);
  background: var(--surface);
  transition: translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.lo-rail-enter-from,
.lo-rail-leave-to {
  translate: -100% 0;
}

.lo-rail-enter-from:dir(rtl),
.lo-rail-leave-to:dir(rtl) {
  translate: 100% 0;
}

.lo-rail-leave-active {
  position: absolute;
  block-size: 100%;
}

.lo-bar-enter-from,
.lo-bar-leave-to {
  translate: 0 100%;
}
</style>
