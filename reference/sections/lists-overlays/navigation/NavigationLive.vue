<script setup lang="ts">
import { computed, ref } from "vue";
import IconButton from "../../../parts/IconButton.vue";
import Segmented from "../../../parts/Segmented.vue";
import WithTooltip from "../popover/WithTooltip.vue";
import Destination from "./Destination.vue";
import { destinations, type NavigationDestination } from "./destinations.ts";
import TopBar from "./TopBar.vue";

const navigations = ["rail", "bar"] as const;
type Navigation = (typeof navigations)[number];
const navigationLabels: Readonly<Record<Navigation, string>> = { rail: "Rail", bar: "Bar" };
const navigation = ref<Navigation>("rail");
const railExpanded = ref(true);
const current = ref<NavigationDestination>(destinations[0]);
const counts: Record<NavigationDestination["key"], string> = { home: "4 recent sources", library: "12 sources", people: "3 people" };
const summary = computed(() => counts[current.value.key]);
</script>

<template>
  <div class="live-navigation">
    <Segmented v-model="navigation" caption="Navigation" :options="navigations" :labels="navigationLabels" />
    <div class="frame">
      <TopBar :title="current.label">
        <template v-if="navigation === 'rail'" #leading>
          <IconButton
            icon="menu"
            class="rail-toggle"
            :label="railExpanded ? 'Collapse rail' : 'Expand rail'"
            :aria-expanded="railExpanded"
            @click="railExpanded = !railExpanded"
          />
        </template>
      </TopBar>
      <div class="body">
        <Transition name="lo-rail">
          <nav v-if="navigation === 'rail'" class="rail-nav" data-density="dense" aria-label="Rail">
            <WithTooltip v-for="destination in destinations" :key="destination.key" :text="destination.label" side="end" :enabled="!railExpanded">
              <Destination
                :icon="destination.icon"
                :label="destination.label"
                kind="rail"
                :compact="!railExpanded"
                :current="destination.key === current.key"
                @choose="current = destination"
              />
            </WithTooltip>
          </nav>
        </Transition>
        <div class="canvas">
          <Transition name="lo-summary">
            <p :key="summary" class="summary type-body-medium">{{ summary }}</p>
          </Transition>
        </div>
      </div>
      <Transition name="lo-bar">
        <nav v-if="navigation === 'bar'" class="bar-nav" data-density="touch" aria-label="Navigation bar">
          <Destination
            v-for="destination in destinations"
            :key="destination.key"
            :icon="destination.icon"
            :label="destination.label"
            kind="bar"
            :current="destination.key === current.key"
            @choose="current = destination"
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
  gap: var(--space-12);
  min-inline-size: 0;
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
}

.rail-toggle {
  margin-inline-start: calc(var(--space-8) * -1);
}

.body {
  position: relative;
  display: flex;
  min-block-size: 0;
}

.rail-nav {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: var(--space-4);
  flex: none;
  padding: var(--space-8);
  border-inline-end: var(--hairline) solid var(--border);
  background: var(--bg-alt);
  transition: translate var(--motion-spatial-default-duration) var(--motion-spatial-default-easing);
}

.canvas {
  display: grid;
  flex: 1;
  align-content: start;
  min-inline-size: 0;
  padding: var(--space-16);
}

.summary {
  grid-area: 1 / 1;
  margin: 0;
  color: var(--text-muted);
}

.bar-nav {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: var(--space-4);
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

.lo-summary-enter-active,
.lo-summary-leave-active {
  transition: opacity var(--motion-effects-default-duration) var(--motion-effects-default-easing);
}

.lo-summary-enter-from,
.lo-summary-leave-to {
  opacity: 0;
}
</style>
