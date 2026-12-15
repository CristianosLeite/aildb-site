<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import {
  useReleases,
  PLATFORM_META,
  formatBytes,
} from '../composables/useReleases'
import { UI_STRINGS, getLocaleKey } from '../i18n/ui'
import BrandIcon from './BrandIcon.vue'
import DesktopShowcase from './DesktopShowcase.vue'
import QuickstartTabs from './QuickstartTabs.vue'
import DownloadMatrix from './DownloadMatrix.vue'

const { lang } = useData()
const t = computed(() => UI_STRINGS[getLocaleKey(lang.value)])

const {
  latestRelease,
  latestEngine,
  detectedPlatform,
  siblingPlatform,
  activePlatformId,
  primaryAsset,
  selectPlatform,
} = useReleases()

const activeMeta = computed(() => (PLATFORM_META as any)[activePlatformId.value])
const siblingMeta = computed(() =>
  siblingPlatform.value ? (PLATFORM_META as any)[siblingPlatform.value] : null,
)
const altPlatformId = computed(() => {
  if (!siblingPlatform.value || !detectedPlatform.value) return null
  return activePlatformId.value === detectedPlatform.value
    ? siblingPlatform.value
    : detectedPlatform.value
})
const altMeta = computed(() =>
  altPlatformId.value ? (PLATFORM_META as any)[altPlatformId.value] : null,
)
</script>

<template>
  <div class="aildb-home">
    <!-- Hero -->
    <section class="hero-section">
      <div class="aildb-container">
        <div class="hero-center">
          <div class="aildb-pill aildb-pill-accent hero-badge">
            <BrandIcon name="brand" :size="15" />
            <span class="aildb-mono">{{ t.desktopName }} {{ latestRelease.tag }}</span>
            <span>·</span>
            <span class="aildb-mono">{{ t.engineName }} {{ latestEngine.tag }}</span>
            <span>·</span>
            <span>{{ t.badge }}</span>
          </div>

          <h1 class="hero-title">{{ t.heroTitle }}</h1>
          <p class="hero-subtitle">{{ t.heroSubtitle }}</p>

          <div class="hero-actions">
            <a
              v-if="detectedPlatform && primaryAsset"
              :href="primaryAsset.url"
              class="aildb-btn aildb-btn-accent hero-cta"
            >
              <BrandIcon name="download" :size="18" />
              <span>{{ t.downloadFor }} {{ activeMeta.shortLabel }}</span>
              <span class="hero-cta-meta aildb-mono">
                {{ t.desktopName }} {{ latestRelease.tag }} · {{ formatBytes(primaryAsset.size) }}
              </span>
            </a>
            <a v-else href="#downloads" class="aildb-btn aildb-btn-accent hero-cta">
              <BrandIcon name="download" :size="18" />
              <span>{{ t.downloadGeneric }}</span>
              <span class="hero-cta-meta aildb-mono">{{ t.desktopName }} {{ latestRelease.tag }}</span>
            </a>

            <a :href="withBase(t.docsPath)" class="aildb-btn aildb-btn-secondary hero-cta">
              <span>{{ t.readDocs }}</span>
              <BrandIcon name="arrow-right" :size="16" />
            </a>
          </div>

          <div class="hero-sublinks">
            <a href="#downloads" class="hero-link">{{ t.otherDownloads }} ↓</a>
            <template v-if="detectedPlatform && altMeta && altPlatformId">
              <span class="hero-dot">·</span>
              <button
                type="button"
                class="hero-arch-switch"
                @click="selectPlatform(altPlatformId)"
              >
                {{ t.switchArchPrefix }} {{ altMeta.archLabel }}?
              </button>
            </template>
          </div>

          <p class="hero-note">{{ t.includesNote }}</p>
        </div>

        <DesktopShowcase />
      </div>
    </section>

    <!-- Features -->
    <section class="aildb-section">
      <div class="aildb-container">
        <div class="aildb-section-header">
          <h2>{{ t.featuresHeading }}</h2>
          <p>{{ t.featuresSubtitle }}</p>
        </div>

        <div class="features-grid">
          <div v-for="feat in t.features" :key="feat.title" class="aildb-card feat-card">
            <div class="feat-icon">
              <BrandIcon :name="feat.icon" :size="20" />
            </div>
            <h3>{{ feat.title }}</h3>
            <p>{{ feat.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Developer Quickstart -->
    <section class="aildb-section">
      <div class="aildb-container">
        <div class="aildb-section-header">
          <h2>{{ t.quickstartHeading }}</h2>
          <p>{{ t.quickstartSubtitle }}</p>
        </div>

        <QuickstartTabs />
      </div>
    </section>

    <!-- Performance Strip -->
    <section class="aildb-section">
      <div class="aildb-container">
        <div class="perf-box">
          <div class="perf-head">
            <span class="aildb-pill aildb-pill-accent">{{ t.perfBadge }}</span>
            <h2>{{ t.perfHeading }}</h2>
            <p>{{ t.perfSubtitle }}</p>
          </div>

          <div class="perf-grid">
            <div v-for="stat in t.perfStats" :key="stat.label" class="perf-stat">
              <div class="perf-val aildb-mono">{{ stat.value }}</div>
              <div class="perf-label">{{ stat.label }}</div>
              <div class="perf-detail aildb-mono">{{ stat.detail }}</div>
            </div>
          </div>

          <div class="perf-foot">
            <p>{{ t.perfFootnote }}</p>
            <a :href="withBase(t.perfDocsPath)" class="perf-more">
              <span>{{ t.perfLink }}</span>
              <BrandIcon name="arrow-right" :size="15" />
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Downloads Matrix -->
    <section id="downloads" class="aildb-section">
      <div class="aildb-container">
        <div class="aildb-section-header">
          <h2>{{ t.downloadsHeading }}</h2>
          <p>{{ t.downloadsSubtitle }}</p>
        </div>

        <DownloadMatrix />
      </div>
    </section>

    <!-- Two-Repo Ecosystem -->
    <section class="aildb-section">
      <div class="aildb-container">
        <div class="aildb-section-header">
          <h2>{{ t.ecosystemHeading }}</h2>
          <p>{{ t.ecosystemSubtitle }}</p>
        </div>

        <div class="eco-grid">
          <div class="aildb-card eco-card">
            <div class="eco-head">
              <div class="feat-icon">
                <BrandIcon name="terminal" :size="19" />
              </div>
              <h3 class="aildb-mono">{{ t.engineRepoTitle }}</h3>
            </div>
            <p>{{ t.engineRepoDesc }}</p>
            <a
              href="https://github.com/nighttware/aildb"
              target="_blank"
              rel="noopener noreferrer"
              class="aildb-btn aildb-btn-secondary aildb-btn-sm"
            >
              <span>{{ t.viewOnGithub }}</span>
              <BrandIcon name="external" :size="14" />
            </a>
          </div>

          <div class="aildb-card eco-card">
            <div class="eco-head">
              <div class="feat-icon">
                <BrandIcon name="brand" :size="19" />
              </div>
              <h3 class="aildb-mono">{{ t.desktopRepoTitle }}</h3>
            </div>
            <p>{{ t.desktopRepoDesc }}</p>
            <div class="eco-links">
              <a
                href="https://github.com/nighttware/aildb-desktop"
                target="_blank"
                rel="noopener noreferrer"
                class="aildb-btn aildb-btn-secondary aildb-btn-sm"
              >
                <span>{{ t.viewOnGithub }}</span>
                <BrandIcon name="external" :size="14" />
              </a>
              <a :href="withBase(t.docsPath)" class="aildb-btn aildb-btn-accent aildb-btn-sm">
                <span>{{ t.startBuilding }}</span>
                <BrandIcon name="arrow-right" :size="14" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-section {
  padding: 58px 0 76px;
}

.hero-center {
  max-width: 780px;
  margin: 0 auto;
  text-align: center;
}

.hero-badge {
  margin-bottom: 22px;
}

.hero-title {
  font-size: clamp(2rem, 4.6vw, 3.15rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.12;
  margin: 0 0 18px;
  color: var(--aildb-text);
}

.hero-subtitle {
  font-size: clamp(1rem, 1.8vw, 1.14rem);
  line-height: 1.65;
  color: var(--aildb-text-secondary);
  margin: 0 auto 28px;
  max-width: 680px;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
}

.hero-cta {
  padding: 13px 22px;
  font-size: 0.96rem;
}

.hero-cta-meta {
  font-size: 0.78rem;
  opacity: 0.88;
  padding-left: 6px;
  border-left: 1px solid rgba(255, 255, 255, 0.28);
}

.hero-sublinks {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 0.88rem;
}

.hero-link {
  color: var(--aildb-accent) !important;
  text-decoration: none !important;
  font-weight: 500;
}

.hero-link:hover {
  text-decoration: underline !important;
}

.hero-dot {
  color: var(--aildb-text-muted);
}

.hero-arch-switch {
  background: none;
  border: none;
  padding: 0;
  font-size: 0.88rem;
  color: var(--aildb-text-secondary);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.hero-arch-switch:hover {
  color: var(--aildb-text);
}

.hero-note {
  margin: 10px auto 0;
  max-width: 580px;
  font-size: 0.82rem;
  color: var(--aildb-text-muted);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 16px;
}

.feat-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.feat-icon {
  width: 38px;
  height: 38px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--aildb-accent-soft);
  color: var(--aildb-accent);
  flex-shrink: 0;
}

.feat-card h3 {
  margin: 4px 0 0;
  font-size: 1.04rem;
  font-weight: 600;
  color: var(--aildb-text);
}

.feat-card p {
  margin: 0;
  font-size: 0.91rem;
  line-height: 1.58;
  color: var(--aildb-text-secondary);
}

.perf-box {
  background: var(--aildb-surface);
  border: 1px solid var(--aildb-border);
  border-radius: 16px;
  padding: 34px 28px;
}

.perf-head {
  max-width: 660px;
  margin-bottom: 26px;
}

.perf-head h2 {
  margin: 14px 0 10px;
  font-size: clamp(1.5rem, 2.8vw, 2rem);
  font-weight: 650;
  letter-spacing: -0.025em;
  color: var(--aildb-text);
}

.perf-head p {
  margin: 0;
  font-size: 0.96rem;
  line-height: 1.6;
  color: var(--aildb-text-secondary);
}

.perf-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}

.perf-stat {
  padding: 18px;
  border-radius: 12px;
  background: var(--aildb-surface-alt);
  border: 1px solid var(--aildb-border);
}

.perf-val {
  font-size: 1.65rem;
  font-weight: 700;
  color: var(--aildb-accent);
  line-height: 1.15;
}

.perf-label {
  margin-top: 6px;
  font-size: 0.9rem;
  font-weight: 550;
  color: var(--aildb-text);
}

.perf-detail {
  margin-top: 4px;
  font-size: 0.76rem;
  color: var(--aildb-text-muted);
}

.perf-foot {
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid var(--aildb-border);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.perf-foot p {
  margin: 0;
  font-size: 0.8rem;
  color: var(--aildb-text-muted);
  max-width: 720px;
}

.perf-more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.88rem;
  font-weight: 550;
  color: var(--aildb-accent) !important;
  text-decoration: none !important;
}

.perf-more:hover {
  text-decoration: underline !important;
}

.eco-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 16px;
}

.eco-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 14px;
}

.eco-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.eco-head h3 {
  margin: 0;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--aildb-text);
}

.eco-card p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.58;
  color: var(--aildb-text-secondary);
}

.eco-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

@media (max-width: 640px) {
  .hero-section {
    padding: 36px 0 54px;
  }

  .perf-box {
    padding: 24px 18px;
  }
}
</style>
