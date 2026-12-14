<script setup lang="ts">
import { ref, computed } from 'vue'
import { useData } from 'vitepress'
import { UI_STRINGS, getLocaleKey } from '../i18n/ui'
import BrandIcon from './BrandIcon.vue'

const { lang } = useData()
const t = computed(() => UI_STRINGS[getLocaleKey(lang.value)])

const activeId = ref('cli')
const copiedId = ref<string | null>(null)

const currentTab = computed(
  () => t.value.quickstartTabs.find((x) => x.id === activeId.value) || t.value.quickstartTabs[0],
)

async function copyCode() {
  try {
    await navigator.clipboard.writeText(currentTab.value.code)
    copiedId.value = currentTab.value.id
    setTimeout(() => {
      if (copiedId.value === currentTab.value.id) copiedId.value = null
    }, 1800)
  } catch {
    // Ignore clipboard API failure
  }
}
</script>

<template>
  <div class="qs-card">
    <div class="qs-header">
      <div class="qs-tabs" role="tablist">
        <button
          v-for="tab in t.quickstartTabs"
          :key="tab.id"
          type="button"
          role="tab"
          :aria-selected="activeId === tab.id"
          class="qs-tab"
          :class="{ active: activeId === tab.id }"
          @click="activeId = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>

      <button type="button" class="qs-copy" @click="copyCode">
        <BrandIcon :name="copiedId === currentTab.id ? 'check' : 'copy'" :size="14" />
        <span>{{ copiedId === currentTab.id ? t.copied : t.copy }}</span>
      </button>
    </div>

    <div class="qs-note">{{ currentTab.note }}</div>

    <pre class="qs-pre"><code>{{ currentTab.code }}</code></pre>
  </div>
</template>

<style scoped>
.qs-card {
  background: var(--aildb-surface);
  border: 1px solid var(--aildb-border);
  border-radius: 14px;
  overflow: hidden;
  max-width: 880px;
  margin: 0 auto;
}

.qs-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  background: var(--aildb-sidebar);
  border-bottom: 1px solid var(--aildb-border);
}

.qs-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.qs-tab {
  padding: 6px 12px;
  border-radius: 9px;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--aildb-text-secondary);
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qs-tab:hover {
  background: var(--aildb-surface-alt);
  color: var(--aildb-text);
}

.qs-tab.active {
  background: var(--aildb-surface-hover);
  color: var(--aildb-text);
  border-color: var(--aildb-border);
}

.qs-copy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--aildb-text);
  background: var(--aildb-surface);
  border: 1px solid var(--aildb-border);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.qs-copy:hover {
  background: var(--aildb-surface-hover);
}

.qs-note {
  padding: 12px 18px 0;
  font-size: 0.88rem;
  color: var(--aildb-text-secondary);
}

.qs-pre {
  margin: 12px 16px 16px;
  padding: 16px 18px;
  border-radius: 10px;
  background: var(--aildb-surface-alt);
  border: 1px solid var(--aildb-border);
  overflow-x: auto;
  font-family: var(--vp-font-family-mono);
  font-size: 0.85rem;
  line-height: 1.65;
  color: var(--aildb-text);
}
</style>
