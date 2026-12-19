<script setup lang="ts">
import { computed, ref } from "vue";
import IconButton from "../../../parts/IconButton.vue";
import Segmented from "../../../parts/Segmented.vue";
import Destination from "./Destination.vue";
import { destinations, type NavigationDestination } from "./destinations.ts";
import TopBar from "./TopBar.vue";

const navigations = ["rail", "bar"] as const;
type Navigation = (typeof navigations)[number];
const navigationLabels: Readonly<Record<Navigation, string>> = { rail: "Rail", bar: "Bar" };
const navigation = ref<Navigation>("rail");
const railExpanded = ref(true);
const current = ref<NavigationDestination>(destinations[0]);
const contents: Readonly<Record<NavigationDestination["key"], { heading: string; line: string }>> = {
  home: { heading: "4 recent sources", line: "Opened in the last week." },
  library: { heading: "12 sources", line: "3 pinned, the rest in folders." },
  people: { heading: "3 people", line: "Each of them can edit the library." },
};
const content = computed(() => contents[current.value.key]);
const onRail = computed(() => navigation.value === "rail");
const movingAhead = ref(true);
const axis = computed(() => {
  if (onRail.value) return movingAhead.value ? "lo-later" : "lo-earlier";
  return movingAhead.value ? "lo-forward" : "lo-backward";
});

function destinationPosition(key: NavigationDestination["key"]): number {
  return destinations.findIndex((destination) => destination.key === key);
}

function choose(destination: NavigationDestination) {
  movingAhead.value = destinationPosition(destination.key) > destinationPosition(current.value.key);
  current.value = destination;
}
</script>

<template>
  <div class="live-navigation">
    <Segmented v-model="navigation" caption="Navigation" :options="navigations" :labels="navigationLabels" />
    <div class="frame" :class="{ narrow: !onRail }">
      <TopBar :title="current.label">
        <template #leading>
          <div class="toggle-slot" :class="{ hidden: !onRail }" :inert="!onRail">
            <IconButton
              icon="menu"
              :label="railExpanded ? 'Collapse rail' : 'Expand rail'"
              :aria-expanded="railExpanded"
              @click="railExpanded = !railExpanded"
            />
          </div>
        </template>
      </TopBar>
      <div class="body">
        <Transition name="lo-rail">
          <nav v-if="onRail" class="rail-nav" :class="{ collapsed: !railExpanded }" data-density="dense" aria-label="Rail">
            <Transition name="lo-rail-items">
              <div :key="String(railExpanded)" class="rail-items">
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
        <nav v-if="!onRail" class="bar-nav" data-density="touch" aria-label="Navigation bar">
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

.frame {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  inline-size: var(--lo-stage-navigation-inline);
  max-inline-size: 100%;
  block-size: var(--lo-stage-navigation-block);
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
  inline-size: var(--button-s);
  margin-inline: calc(var(--space-8) * -1) 0;
  transition:
    inline-size var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    margin var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    opacity var(--motion-effects-fast-duration) var(--motion-effects-fast-easing);
}

.toggle-slot.hidden {
  inline-size: 0;
  margin-inline: 0 calc(var(--space-8) * -1);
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
  inline-size: calc(var(--space-32) * 4);
  padding: var(--space-8);
  overflow: hidden;
  border-inline-end: var(--hairline) solid var(--border);
  background: var(--bg-alt);
  transition:
    translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing),
    inline-size var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.rail-nav.collapsed {
  inline-size: calc(var(--space-32) * 2 + var(--space-8));
}

.rail-items {
  display: grid;
  grid-area: 1 / 1;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.collapsed .rail-items {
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
