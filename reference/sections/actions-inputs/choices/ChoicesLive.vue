<script setup lang="ts">
import { computed, reactive, ref, useId } from "vue";
import Choice, { type ChoiceValue } from "../../../parts/Choice.vue";

const sync = ref(false);
const notify = reactive({ Mentions: true, Replies: false });
const themes = ["System", "Light", "Dark"] as const;
const theme = ref<(typeof themes)[number]>("System");
const themeGroup = useId();

const allNotifications = computed<ChoiceValue>(() => {
  const chosen = Object.values(notify).filter(Boolean).length;
  return chosen === 0 ? "off" : chosen === Object.keys(notify).length ? "on" : "mixed";
});

function notifyAll(checked: boolean): void {
  notify.Mentions = checked;
  notify.Replies = checked;
}

const onOff = (on: boolean): ChoiceValue => (on ? "on" : "off");
</script>

<template>
  <div class="ai-live-choices">
    <Choice kind="switch" label="Sync over mobile data" :value="onOff(sync)" @change="sync = $event" />
    <fieldset class="group">
      <legend class="caption type-label-medium">Notifications</legend>
      <Choice kind="checkbox" label="All notifications" :value="allNotifications" @change="notifyAll" />
      <div class="nested">
        <Choice kind="checkbox" label="Mentions" :value="onOff(notify.Mentions)" @change="notify.Mentions = $event" />
        <Choice kind="checkbox" label="Replies" :value="onOff(notify.Replies)" @change="notify.Replies = $event" />
      </div>
    </fieldset>
    <fieldset class="group">
      <legend class="caption type-label-medium">Theme</legend>
      <Choice
        v-for="option in themes"
        :key="option"
        kind="radio"
        :name="themeGroup"
        :label="option"
        :value="onOff(theme === option)"
        @change="theme = option"
      />
    </fieldset>
  </div>
</template>

<style scoped>
.ai-live-choices {
  display: grid;
  gap: var(--space-8);
  min-inline-size: 0;
}

.group {
  display: grid;
  margin: 0;
  padding: 0;
  border: none;
}

.caption {
  padding-inline: var(--space-12);
  color: var(--text-muted);
}

.nested {
  display: grid;
  padding-inline-start: var(--space-24);
}
</style>
