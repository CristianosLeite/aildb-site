<script setup lang="ts">
import { ref, computed } from 'vue'
import { useData } from 'vitepress'
import {
  useReleases,
  PLATFORM_ORDER,
  PLATFORM_META,
  RELEASES_PAGE,
  ENGINE_RELEASES_PAGE,
  formatBytes,
  engineOfDesktop,
} from '../composables/useReleases'
import { UI_STRINGS, getLocaleKey } from '../i18n/ui'
import BrandIcon from './BrandIcon.vue'

defineProps<{
  embedded?: boolean
}>()

const { lang } = useData()
const t = computed(() => UI_STRINGS[getLocaleKey(lang.value)])

const {
  releases,
  latestRelease,
  latestEngine,
  selectedRelease,
  selectedTag,
  detectedPlatform,
  activePlatformId,
} = useReleases()

// The engine that the installers of the release that is selected install.
const bundledEngine = computed(() => engineOfDesktop(selectedRelease.value.version))
// The archive of the command line alone for the platform that is detected or chosen.
const cliArchive = computed(
  () => latestEngine.value.archives[activePlatformId.value] || latestEngine.value.archives['linux-x86_64'],
)

const showOffline = ref(false)
const copiedVerify = ref<string | null>(null)

const orderedPlatforms = computed(() => {
  const detected = detectedPlatform.value
  return [...PLATFORM_ORDER].sort((a, b) => {
    if (a === detected) return -1
    if (b === detected) return 1
    return 0
  })
})

function hintText(key: string): string {
  const s = t.value as any
  return s[key] || ''
}

async function copyVerify(platformId: string, filename: string) {
  const meta = (PLATFORM_META as any)[platformId]
  if (!meta) return
  try {
    await navigator.clipboard.writeText(meta.verifyCmd(filename))
    copiedVerify.value = platformId
    setTimeout(() => {
      if (copiedVerify.value === platformId) copiedVerify.value = null
    }, 1800)
  } catch {
    // Ignore clipboard failure
  }
}
</script>

<template>
  <div class="dl-root" :class="{ 'dl-embedded': embedded }">
    <div class="dl-toolbar">
      <div class="dl-version-box">
        <label for="aildb-version-select" class="dl-label">{{ t.versionLabel }}</label>
        <select
          id="aildb-version-select"
          v-model="selectedTag"
          class="dl-select aildb-mono"
        >
          <option v-for="rel in releases" :key="rel.tag" :value="rel.tag">
            {{ t.desktopName }} {{ rel.tag }}{{ rel.tag === latestRelease.tag ? ` (${t.latestTag})` : '' }}
          </option>
        </select>
      </div>

      <a
        :href="selectedRelease.htmlUrl || RELEASES_PAGE"
        target="_blank"
        rel="noopener noreferrer"
        class="dl-ext-link"
      >
        <span>{{ t.allReleasesLink }}</span>
        <BrandIcon name="external" :size="14" />
      </a>
    </div>

    <p class="dl-versions" data-test="versions">
      <span class="aildb-mono">{{ t.desktopName }} {{ selectedRelease.tag }}</span>
      <template v-if="bundledEngine">
        <span>{{ t.installsEngine }}</span>
        <span class="aildb-mono">{{ t.engineName }} v{{ bundledEngine }}</span>
      </template>
    </p>

    <div class="dl-grid">
      <div
        v-for="pid in orderedPlatforms"
        :key="pid"
        class="dl-card"
        :class="{ 'dl-card-detected': detectedPlatform === pid }"
      >
        <template v-if="selectedRelease.installers[pid]">
          <div class="dl-card-top">
            <div class="dl-card-title-row">
              <h3>{{ (PLATFORM_META as any)[pid].shortLabel }}</h3>
              <span v-if="detectedPlatform === pid" class="aildb-pill aildb-pill-accent dl-badge">
                {{ t.detectedBadge }}
              </span>
            </div>
            <div class="dl-backends">
              <span
                v-for="b in (PLATFORM_META as any)[pid].backends"
                :key="b"
                class="dl-chip aildb-mono"
              >
                {{ b }}
              </span>
            </div>
          </div>

          <p class="dl-hint">{{ hintText((PLATFORM_META as any)[pid].installHintKey) }}</p>

          <div class="dl-meta aildb-mono">
            <span class="dl-filename" :title="selectedRelease.installers[pid].name">
              {{ selectedRelease.installers[pid].name }}
            </span>
            <span class="dl-size">{{ formatBytes(selectedRelease.installers[pid].size) }}</span>
          </div>

          <div class="dl-actions">
            <a
              :href="selectedRelease.installers[pid].url"
              class="aildb-btn aildb-btn-sm"
              :class="detectedPlatform === pid ? 'aildb-btn-accent' : 'aildb-btn-secondary'"
            >
              <BrandIcon name="download" :size="15" />
              <span>{{ t.downloadBtn }}</span>
            </a>

            <a
              :href="selectedRelease.installers[pid].sha256Url"
              class="dl-sha-link aildb-mono"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ t.sha256Label }}
            </a>

            <button
              type="button"
              class="dl-verify-btn"
              :title="(PLATFORM_META as any)[pid].verifyCmd(selectedRelease.installers[pid].name)"
              @click="copyVerify(pid, selectedRelease.installers[pid].name)"
            >
              <BrandIcon :name="copiedVerify === pid ? 'check' : 'copy'" :size="13" />
              <span>{{ copiedVerify === pid ? t.copied : t.verifyLabel }}</span>
            </button>
          </div>
        </template>
      </div>
    </div>

    <p class="dl-cuda-note">{{ t.cudaNote }}</p>

    <div class="dl-cli" data-test="cli">
      <div class="dl-cli-text">
        <h4>{{ t.cliOnlyHeading }}</h4>
        <p>{{ t.cliOnlyDesc }}</p>
        <div class="dl-meta aildb-mono">
          <span class="dl-filename" :title="cliArchive.name">{{ cliArchive.name }}</span>
          <span class="dl-size">{{ formatBytes(cliArchive.size) }}</span>
        </div>
      </div>
      <div class="dl-cli-links">
        <a :href="cliArchive.url" class="aildb-btn aildb-btn-secondary aildb-btn-sm">
          <BrandIcon name="terminal" :size="14" />
          <span>{{ t.engineName }} {{ latestEngine.tag }}</span>
        </a>
        <a :href="cliArchive.sha256Url" class="dl-sha-link aildb-mono" target="_blank" rel="noopener noreferrer">
          {{ t.sha256Label }}
        </a>
        <a :href="latestEngine.htmlUrl || ENGINE_RELEASES_PAGE" target="_blank" rel="noopener noreferrer" class="dl-ext-link">
          <span>{{ t.cliOnlyLink }}</span>
          <BrandIcon name="external" :size="13" />
        </a>
      </div>
    </div>

    <div class="dl-extra">
      <button
        type="button"
        class="dl-extra-toggle"
        :aria-expanded="showOffline"
        @click="showOffline = !showOffline"
      >
        <span>{{ t.offlineToggle }}</span>
        <BrandIcon
          name="chevron-down"
          :size="15"
          :style="{ transform: showOffline ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }"
        />
      </button>

      <div v-if="showOffline" class="dl-extra-body">
        <div v-if="selectedRelease.cudaPayloads.length > 0" class="dl-extra-block">
          <h4>{{ t.cudaHeading }} ({{ selectedRelease.tag }})</h4>
          <p>{{ t.cudaDesc }}</p>
          <div class="dl-cuda-list">
            <div v-for="p in selectedRelease.cudaPayloads" :key="p.name" class="dl-cuda-row">
              <div class="dl-cuda-info">
                <span class="aildb-mono dl-cuda-name">{{ p.name }}</span>
                <span class="dl-size aildb-mono">{{ formatBytes(p.size) }}</span>
              </div>
              <div class="dl-cuda-links">
                <a :href="p.url" class="aildb-btn aildb-btn-secondary aildb-btn-sm">
                  <BrandIcon name="download" :size="14" />
                  <span>{{ t.downloadBtn }}</span>
                </a>
                <a :href="p.sha256Url" class="dl-sha-link aildb-mono" target="_blank" rel="noopener noreferrer">
                  {{ t.sha256Label }}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dl-root {
  width: 100%;
}

.dl-embedded {
  margin: 24px 0;
}

.dl-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.dl-version-box {
  display: flex;
  align-items: center;
  gap: 10px;
}

.dl-label {
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--aildb-text-secondary);
}

.dl-select {
  appearance: auto;
  padding: 7px 12px;
  border-radius: 9px;
  font-size: 0.88rem;
  background: var(--aildb-surface-alt);
  border: 1px solid var(--aildb-border);
  color: var(--aildb-text);
  cursor: pointer;
}

.dl-select:focus {
  outline: none;
  border-color: var(--aildb-accent);
}

.dl-ext-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.86rem;
  color: var(--aildb-accent) !important;
  text-decoration: none !important;
}

.dl-ext-link:hover {
  text-decoration: underline !important;
}

.dl-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 14px;
}

.dl-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  padding: 18px;
  border-radius: 12px;
  background: var(--aildb-surface);
  border: 1px solid var(--aildb-border);
  transition: border-color 0.15s ease;
}

.dl-card:hover {
  border-color: var(--aildb-border-strong);
}

.dl-card-detected {
  border-color: var(--aildb-accent);
  box-shadow: 0 0 0 1px var(--aildb-accent-soft);
}

.dl-card-top {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dl-card-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.dl-card-title-row h3 {
  margin: 0 !important;
  font-size: 1.02rem !important;
  font-weight: 600 !important;
  color: var(--aildb-text);
  border: none !important;
  padding: 0 !important;
}

.dl-badge {
  font-size: 0.72rem;
  padding: 3px 9px;
}

.dl-backends {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.dl-chip {
  font-size: 0.73rem;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--aildb-surface-alt);
  border: 1px solid var(--aildb-border);
  color: var(--aildb-text-secondary);
}

.dl-hint {
  margin: 0 !important;
  font-size: 0.85rem;
  line-height: 1.45;
  color: var(--aildb-text-secondary);
}

.dl-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--aildb-surface-alt);
  border: 1px solid var(--aildb-border);
  font-size: 0.76rem;
  color: var(--aildb-text-secondary);
}

.dl-filename {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dl-size {
  flex-shrink: 0;
  color: var(--aildb-text-muted);
}

.dl-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.dl-sha-link {
  font-size: 0.78rem;
  color: var(--aildb-text-secondary) !important;
  text-decoration: none !important;
  padding: 4px 6px;
}

.dl-sha-link:hover {
  color: var(--aildb-accent) !important;
}

.dl-verify-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  padding: 5px 9px;
  border-radius: 8px;
  font-size: 0.76rem;
  color: var(--aildb-text-secondary);
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
}

.dl-verify-btn:hover {
  background: var(--aildb-surface-alt);
  border-color: var(--aildb-border);
  color: var(--aildb-text);
}

.dl-cuda-note {
  margin: 14px 0 0 !important;
  font-size: 0.82rem;
  color: var(--aildb-text-muted);
}

.dl-versions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: baseline;
  margin: 0 0 14px !important;
  font-size: 0.86rem;
  color: var(--aildb-text-muted);
}

.dl-cli {
  margin-top: 18px;
  padding: 16px 18px;
  border: 1px solid var(--aildb-border);
  border-radius: 12px;
  background: var(--aildb-surface);
  display: flex;
  flex-wrap: wrap;
  gap: 14px 24px;
  align-items: center;
  justify-content: space-between;
}

.dl-cli h4 {
  margin: 0 0 4px;
  font-size: 0.95rem;
}

.dl-cli p {
  margin: 0 0 8px !important;
  font-size: 0.85rem;
  color: var(--aildb-text-muted);
}

.dl-cli-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.dl-extra {
  margin-top: 18px;
  border: 1px solid var(--aildb-border);
  border-radius: 12px;
  background: var(--aildb-surface);
  overflow: hidden;
}

.dl-extra-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 18px;
  font-size: 0.88rem;
  font-weight: 550;
  color: var(--aildb-text);
  background: transparent;
  border: none;
  cursor: pointer;
}

.dl-extra-toggle:hover {
  background: var(--aildb-surface-alt);
}

.dl-extra-body {
  padding: 4px 18px 18px;
  border-top: 1px solid var(--aildb-border);
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.dl-extra-block h4 {
  margin: 14px 0 6px !important;
  font-size: 0.94rem !important;
  font-weight: 600 !important;
  color: var(--aildb-text);
}

.dl-extra-block p {
  margin: 0 0 12px !important;
  font-size: 0.85rem;
  color: var(--aildb-text-secondary);
}

.dl-cuda-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dl-cuda-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 9px;
  background: var(--aildb-surface-alt);
  border: 1px solid var(--aildb-border);
}

.dl-cuda-info {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.dl-cuda-name {
  font-size: 0.8rem;
  color: var(--aildb-text);
}

.dl-cuda-links {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
