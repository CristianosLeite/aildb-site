// Pure ESM module for OS/architecture detection and GitHub release asset parsing.
// Shared between the VitePress Vue composables and Node unit tests.

export const REPO_DESKTOP = 'CristianosLeite/aildb-desktop'
export const REPO_ENGINE = 'CristianosLeite/aildb'
export const RELEASES_API = `https://api.github.com/repos/${REPO_DESKTOP}/releases?per_page=20`
export const RELEASES_PAGE = `https://github.com/${REPO_DESKTOP}/releases`
export const ENGINE_RELEASES_PAGE = `https://github.com/${REPO_ENGINE}/releases`

export const PLATFORM_ORDER = [
  'linux-x86_64',
  'linux-aarch64',
  'windows-x86_64',
  'macos-aarch64',
  'macos-x86_64',
]

export const PLATFORM_META = {
  'linux-x86_64': {
    id: 'linux-x86_64',
    os: 'linux',
    arch: 'x86_64',
    shortLabel: 'Linux (x86_64)',
    archLabel: 'x86_64',
    ext: '.tar.gz',
    backends: ['CPU', 'Vulkan', 'CUDA*'],
    verifyCmd: (name) => `sha256sum -c ${name}.sha256`,
    installHintKey: 'linuxHint',
  },
  'linux-aarch64': {
    id: 'linux-aarch64',
    os: 'linux',
    arch: 'aarch64',
    shortLabel: 'Linux (ARM64)',
    archLabel: 'ARM64',
    ext: '.tar.gz',
    backends: ['CPU', 'Vulkan'],
    verifyCmd: (name) => `sha256sum -c ${name}.sha256`,
    installHintKey: 'linuxHint',
  },
  'windows-x86_64': {
    id: 'windows-x86_64',
    os: 'windows',
    arch: 'x86_64',
    shortLabel: 'Windows (x86_64)',
    archLabel: 'x86_64',
    ext: '.exe',
    backends: ['CPU', 'Vulkan', 'CUDA*'],
    verifyCmd: (name) => `Get-FileHash .\\${name} -Algorithm SHA256`,
    installHintKey: 'windowsHint',
  },
  'macos-aarch64': {
    id: 'macos-aarch64',
    os: 'macos',
    arch: 'aarch64',
    shortLabel: 'macOS (Apple Silicon)',
    archLabel: 'Apple Silicon',
    ext: '.dmg',
    backends: ['Metal'],
    verifyCmd: (name) => `shasum -a 256 -c ${name}.sha256`,
    installHintKey: 'macosHint',
  },
  'macos-x86_64': {
    id: 'macos-x86_64',
    os: 'macos',
    arch: 'x86_64',
    shortLabel: 'macOS (Intel)',
    archLabel: 'Intel x86_64',
    ext: '.dmg',
    backends: ['CPU'],
    verifyCmd: (name) => `shasum -a 256 -c ${name}.sha256`,
    installHintKey: 'macosHint',
  },
}

/**
 * Detect OS and CPU architecture from browser environment hints.
 * @param {object} env
 * @param {string} [env.userAgent]
 * @param {string} [env.platform]
 * @param {string} [env.uaPlatform] High-entropy UA-CH platform
 * @param {string} [env.uaArch] High-entropy UA-CH architecture
 * @param {string} [env.webglRenderer] Optional WebGL unmasked renderer string
 * @returns {{ platformId: string | null, os: string | null, archConfirmed: boolean, siblingId: string | null }}
 */
export function detectPlatformFromEnv(env = {}) {
  const ua = String(env.userAgent || '').toLowerCase()
  const plat = String(env.platform || '').toLowerCase()
  const uaPlatform = String(env.uaPlatform || '').toLowerCase()
  const uaArch = String(env.uaArch || '').toLowerCase()
  const renderer = String(env.webglRenderer || '').toLowerCase()

  // Ignore mobile OSes for desktop installer recommendation
  if (/android|iphone|ipad|ipod/.test(ua)) {
    return { platformId: null, os: 'mobile', archConfirmed: false, siblingId: null }
  }

  let os = null
  if (uaPlatform.includes('win') || ua.includes('windows') || plat.includes('win')) {
    os = 'windows'
  } else if (uaPlatform.includes('mac') || ua.includes('mac os') || ua.includes('macintosh') || plat.includes('mac')) {
    os = 'macos'
  } else if (uaPlatform.includes('linux') || ua.includes('linux') || plat.includes('linux') || ua.includes('x11')) {
    os = 'linux'
  }

  if (!os) {
    return { platformId: null, os: null, archConfirmed: false, siblingId: null }
  }

  if (os === 'windows') {
    return {
      platformId: 'windows-x86_64',
      os: 'windows',
      archConfirmed: true,
      siblingId: null,
    }
  }

  if (os === 'macos') {
    const isArmHint =
      uaArch === 'arm' ||
      uaArch === 'arm64' ||
      renderer.includes('apple m') ||
      renderer.includes('apple gpu')
    const isIntelHint =
      uaArch === 'x86' ||
      renderer.includes('intel') ||
      renderer.includes('amd') ||
      renderer.includes('radeon')

    if (isArmHint) {
      return {
        platformId: 'macos-aarch64',
        os: 'macos',
        archConfirmed: true,
        siblingId: 'macos-x86_64',
      }
    }
    if (isIntelHint) {
      return {
        platformId: 'macos-x86_64',
        os: 'macos',
        archConfirmed: true,
        siblingId: 'macos-aarch64',
      }
    }
    // Safari and Firefox mask Apple Silicon as Intel in navigator.userAgent;
    // default to Apple Silicon while showing a one-click Intel toggle.
    return {
      platformId: 'macos-aarch64',
      os: 'macos',
      archConfirmed: false,
      siblingId: 'macos-x86_64',
    }
  }

  // Linux
  const isLinuxArm =
    uaArch === 'arm' ||
    uaArch === 'arm64' ||
    ua.includes('aarch64') ||
    ua.includes('arm64') ||
    plat.includes('aarch64') ||
    plat.includes('arm')

  if (isLinuxArm) {
    return {
      platformId: 'linux-aarch64',
      os: 'linux',
      archConfirmed: true,
      siblingId: 'linux-x86_64',
    }
  }

  const isLinuxX86 =
    uaArch === 'x86' ||
    ua.includes('x86_64') ||
    ua.includes('amd64') ||
    plat.includes('x86_64')

  return {
    platformId: 'linux-x86_64',
    os: 'linux',
    archConfirmed: isLinuxX86,
    siblingId: 'linux-aarch64',
  }
}

const INSTALLER_RE = /^aildb-installer-(.+)-(x86_64|aarch64)-(linux\.tar\.gz|windows\.exe|macos\.dmg)$/
const CUDA_PAYLOAD_RE = /^aildb-payload-(.+)-(x86_64|aarch64)-(linux|windows)-cuda\.tar\.gz$/

/**
 * Parse a GitHub Release API payload into structured installer and CUDA assets.
 * @param {object} raw
 */
export function parseRelease(raw) {
  const assets = Array.isArray(raw.assets) ? raw.assets : []
  const shaByName = new Map()

  for (const a of assets) {
    if (a && typeof a.name === 'string' && a.name.endsWith('.sha256')) {
      shaByName.set(a.name.slice(0, -7), a.browser_download_url || a.url)
    }
  }

  const installers = {}
  const cudaPayloads = []

  for (const a of assets) {
    if (!a || typeof a.name !== 'string' || a.name.endsWith('.sha256')) continue
    const url = a.browser_download_url || a.url

    const instMatch = a.name.match(INSTALLER_RE)
    if (instMatch) {
      const arch = instMatch[2]
      const tail = instMatch[3]
      const os = tail.startsWith('linux') ? 'linux' : tail.startsWith('windows') ? 'windows' : 'macos'
      const platformId = `${os}-${arch}`
      installers[platformId] = {
        platformId,
        name: a.name,
        url,
        size: Number(a.size) || 0,
        sha256Url: shaByName.get(a.name) || `${url}.sha256`,
      }
      continue
    }

    const cudaMatch = a.name.match(CUDA_PAYLOAD_RE)
    if (cudaMatch) {
      cudaPayloads.push({
        platformId: `${cudaMatch[3]}-${cudaMatch[2]}`,
        os: cudaMatch[3],
        arch: cudaMatch[2],
        name: a.name,
        url,
        size: Number(a.size) || 0,
        sha256Url: shaByName.get(a.name) || `${url}.sha256`,
      })
    }
  }

  return {
    tag: raw.tag_name || raw.tagName || '',
    version: String(raw.tag_name || raw.tagName || '').replace(/^v/, ''),
    name: raw.name || raw.tag_name || '',
    publishedAt: raw.published_at || raw.publishedAt || '',
    htmlUrl: raw.html_url || `${RELEASES_PAGE}/tag/${raw.tag_name || raw.tagName}`,
    prerelease: Boolean(raw.prerelease),
    installers,
    cudaPayloads,
  }
}

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return ''
  const mb = bytes / (1024 * 1024)
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(2)} GB`
  }
  return `${mb.toFixed(1)} MB`
}

function makeFallbackRelease(version, publishedAt, sizes) {
  const tag = `v${version}`
  const base = `${RELEASES_PAGE}/download/${tag}`
  const makeInst = (platformId, file, size) => ({
    platformId,
    name: file,
    url: `${base}/${file}`,
    size,
    sha256Url: `${base}/${file}.sha256`,
  })
  const makeCuda = (os, arch, file, size) => ({
    platformId: `${os}-${arch}`,
    os,
    arch,
    name: file,
    url: `${base}/${file}`,
    size,
    sha256Url: `${base}/${file}.sha256`,
  })

  return {
    tag,
    version,
    name: `aildb-desktop ${version}`,
    publishedAt,
    htmlUrl: `${RELEASES_PAGE}/tag/${tag}`,
    prerelease: false,
    installers: {
      'linux-x86_64': makeInst('linux-x86_64', `aildb-installer-${version}-x86_64-linux.tar.gz`, sizes.linuxX64),
      'linux-aarch64': makeInst('linux-aarch64', `aildb-installer-${version}-aarch64-linux.tar.gz`, sizes.linuxArm64),
      'windows-x86_64': makeInst('windows-x86_64', `aildb-installer-${version}-x86_64-windows.exe`, sizes.winX64),
      'macos-aarch64': makeInst('macos-aarch64', `aildb-installer-${version}-aarch64-macos.dmg`, sizes.macArm64),
      'macos-x86_64': makeInst('macos-x86_64', `aildb-installer-${version}-x86_64-macos.dmg`, sizes.macX64),
    },
    cudaPayloads: [
      makeCuda('linux', 'x86_64', `aildb-payload-${version}-x86_64-linux-cuda.tar.gz`, sizes.cudaLinux),
      makeCuda('windows', 'x86_64', `aildb-payload-${version}-x86_64-windows-cuda.tar.gz`, sizes.cudaWin),
    ],
  }
}

export const FALLBACK_RELEASES = [
  makeFallbackRelease('0.1.1', '2026-12-14T08:09:31Z', {
    linuxX64: 54120408,
    linuxArm64: 52955630,
    winX64: 63396352,
    macArm64: 17719255,
    macX64: 18889154,
    cudaLinux: 1027241584,
    cudaWin: 663559829,
  }),
  makeFallbackRelease('0.1.0', '2026-12-14T01:49:27Z', {
    linuxX64: 53991614,
    linuxArm64: 52849810,
    winX64: 63285760,
    macArm64: 17673110,
    macX64: 18836790,
    cudaLinux: 1027231291,
    cudaWin: 663374504,
  }),
]
