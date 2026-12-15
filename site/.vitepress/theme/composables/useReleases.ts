import { ref, computed, onMounted } from 'vue'
import {
  RELEASES_API,
  RELEASES_PAGE,
  ENGINE_RELEASES_PAGE,
  PLATFORM_ORDER,
  PLATFORM_META,
  FALLBACK_RELEASES,
  FALLBACK_ENGINE_RELEASES,
  ENGINE_RELEASES_API,
  engineReleases as parseEngineReleases,
  engineOfDesktop,
  detectPlatformFromEnv,
  parseRelease,
  formatBytes,
} from './releases-core.mjs'

export {
  RELEASES_PAGE,
  ENGINE_RELEASES_PAGE,
  PLATFORM_ORDER,
  PLATFORM_META,
  formatBytes,
  engineOfDesktop,
}

const CACHE_KEY = 'aildb-releases-v1'
const ENGINE_CACHE_KEY = 'aildb-engine-releases-v1'
const CACHE_TTL_MS = 10 * 60 * 1000

const engineReleases = ref(FALLBACK_ENGINE_RELEASES)

const releases = ref(FALLBACK_RELEASES)
const selectedTag = ref(FALLBACK_RELEASES[0].tag)
const detectedPlatform = ref<string | null>(null)
const detectedOs = ref<string | null>(null)
const archConfirmed = ref(false)
const siblingPlatform = ref<string | null>(null)
const manualPlatform = ref<string | null>(null)
const liveLoaded = ref(false)

let initialized = false

function readWebglRenderer(): string {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return ''
    const ext = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info')
    if (!ext) return ''
    return String((gl as WebGLRenderingContext).getParameter(ext.UNMASKED_RENDERER_WEBGL) || '')
  } catch {
    return ''
  }
}

async function runDetection() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return
  let uaPlatform = ''
  let uaArch = ''
  try {
    const uad = (navigator as any).userAgentData
    if (uad && typeof uad.getHighEntropyValues === 'function') {
      const high = await uad.getHighEntropyValues(['platform', 'architecture'])
      uaPlatform = high.platform || uad.platform || ''
      uaArch = high.architecture || ''
    } else if (uad && uad.platform) {
      uaPlatform = uad.platform
    }
  } catch {
    // Ignore permission or unsupported API errors
  }

  const res = detectPlatformFromEnv({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    uaPlatform,
    uaArch,
    webglRenderer: readWebglRenderer(),
  })

  detectedPlatform.value = res.platformId
  detectedOs.value = res.os
  archConfirmed.value = res.archConfirmed
  siblingPlatform.value = res.siblingId
}

async function loadGitHubReleases() {
  if (typeof window === 'undefined') return
  try {
    const cached = window.sessionStorage.getItem(CACHE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.data) && parsed.data.length > 0) {
        releases.value = parsed.data
        selectedTag.value = parsed.data[0].tag
        liveLoaded.value = true
        return
      }
    }
  } catch {
    // Ignore storage errors
  }

  try {
    const resp = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!resp.ok) return
    const json = await resp.json()
    if (!Array.isArray(json)) return
    const list = json
      .filter((r: any) => r && !r.draft && Array.isArray(r.assets) && r.assets.length > 0)
      .map(parseRelease)
      .filter((r: any) => Object.keys(r.installers).length > 0)

    if (list.length > 0) {
      releases.value = list
      selectedTag.value = list[0].tag
      liveLoaded.value = true
      try {
        window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: list }))
      } catch {
        // Ignore quota errors
      }
    }
  } catch {
    // Keep baked-in fallback releases
  }
}

// The releases of the engine, asked of GitHub as those of the desktop are:
// the list that is baked in stays when it does not answer.
async function loadEngineReleases() {
  if (typeof window === 'undefined') return
  try {
    const cached = window.sessionStorage.getItem(ENGINE_CACHE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached)
      if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.data) && parsed.data.length > 0) {
        engineReleases.value = parsed.data
        return
      }
    }
  } catch {
    // Ignore storage errors
  }
  try {
    const resp = await fetch(ENGINE_RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!resp.ok) return
    const list = parseEngineReleases(await resp.json())
    if (list.length > 0) {
      engineReleases.value = list
      try {
        window.sessionStorage.setItem(ENGINE_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: list }))
      } catch {
        // Ignore quota errors
      }
    }
  } catch {
    // Keep baked-in fallback releases
  }
}

export function useReleases() {
  onMounted(() => {
    if (!initialized) {
      initialized = true
      runDetection()
      loadGitHubReleases()
      loadEngineReleases()
    }
  })

  const latestRelease = computed(() => releases.value[0] || FALLBACK_RELEASES[0])
  const latestEngine = computed(() => engineReleases.value[0] || FALLBACK_ENGINE_RELEASES[0])

  const selectedRelease = computed(
    () => releases.value.find((r) => r.tag === selectedTag.value) || latestRelease.value,
  )

  const activePlatformId = computed(
    () => manualPlatform.value || detectedPlatform.value || 'linux-x86_64',
  )

  const primaryAsset = computed(() => {
    const rel = latestRelease.value
    return rel.installers[activePlatformId.value] || rel.installers['linux-x86_64']
  })

  function selectPlatform(id: string) {
    manualPlatform.value = id
  }

  return {
    releases,
    latestRelease,
    latestEngine,
    selectedRelease,
    selectedTag,
    detectedPlatform,
    detectedOs,
    archConfirmed,
    siblingPlatform,
    activePlatformId,
    primaryAsset,
    liveLoaded,
    selectPlatform,
  }
}
