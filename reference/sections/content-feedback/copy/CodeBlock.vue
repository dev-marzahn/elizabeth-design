<script setup lang="ts">
import { computed, ref } from "vue";
import CopyButton from "./CopyButton.vue";
import CopyFailureNote from "./CopyFailureNote.vue";

const props = withDefaults(defineProps<{ header: boolean; sunken: boolean; copyFailed?: boolean }>(), { copyFailed: false });

const code = "docker run --detach --name regent --publish 8080:8080 --volume /srv/films:/films regent/server:latest";
const failed = ref(false);
const showsFailure = computed(() => failed.value || props.copyFailed);
</script>

<template>
  <div class="code-copy">
    <figure class="code-block" :class="sunken ? 'sunken' : 'cf-panel'">
      <figcaption v-if="header" class="header">
        <span class="cf-muted type-label-medium">Shell</span>
        <CopyButton :text="code" @copied="failed = false" @failed="failed = true" />
      </figcaption>
      <pre class="body type-code" tabindex="0"><code>{{ code }}</code></pre>
    </figure>
    <CopyFailureNote :shown="showsFailure" @dismiss="failed = false">Couldn’t copy. Select the command and copy it by hand.</CopyFailureNote>
  </div>
</template>

<style scoped>
.code-copy {
  display: grid;
  gap: var(--space-8);
  min-inline-size: 0;
}

.code-block {
  display: grid;
  min-inline-size: 0;
  margin: 0;
  overflow: hidden;
}

.sunken {
  border: var(--hairline) solid var(--border-subtle);
  border-radius: var(--radius-brand);
  background-color: var(--bg-alt);
  color: var(--text);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-8);
  padding-inline: var(--space-16) var(--space-4);
  border-block-end: var(--hairline) solid var(--border-subtle);
}

.body {
  margin: 0;
  padding: var(--space-12) var(--space-16);
  overflow-x: auto;
  outline: none;
}

.body:focus-visible {
  outline: var(--focus-width) solid var(--accent);
  outline-offset: calc(var(--focus-width) * -1);
}
</style>
