import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { watch } from 'vue'
import './style.css'

import BrandIcon from './components/BrandIcon.vue'
import ThemeImage from './components/ThemeImage.vue'
import DownloadMatrix from './components/DownloadMatrix.vue'
import DesktopShowcase from './components/DesktopShowcase.vue'
import QuickstartTabs from './components/QuickstartTabs.vue'
import HomePage from './components/HomePage.vue'

function detectRouteLocale(path: string): 'en' | 'pt' | 'es' {
  if (/\/pt(\/|$)/.test(path)) return 'pt'
  if (/\/es(\/|$)/.test(path)) return 'es'
  return 'en'
}

export default {
  extends: DefaultTheme,
  enhanceApp({ app, router }) {
    app.component('BrandIcon', BrandIcon)
    app.component('ThemeImage', ThemeImage)
    app.component('DownloadMatrix', DownloadMatrix)
    app.component('DesktopShowcase', DesktopShowcase)
    app.component('QuickstartTabs', QuickstartTabs)
    app.component('HomePage', HomePage)

    // Persist manual language selection when user navigates to another locale
    if (typeof window !== 'undefined') {
      let prevLocale = detectRouteLocale(router.route.path)
      watch(
        () => router.route.path,
        (nextPath) => {
          const nextLocale = detectRouteLocale(nextPath)
          if (nextLocale !== prevLocale) {
            try {
              window.localStorage.setItem('aildb-lang', nextLocale)
            } catch {
              // Ignore storage restrictions
            }
            prevLocale = nextLocale
          }
        },
      )
    }
  },
} satisfies Theme
