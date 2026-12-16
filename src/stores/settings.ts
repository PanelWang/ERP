import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { darkTheme } from 'naive-ui'
import type { GlobalThemeOverrides } from 'naive-ui'
import { i18n, LOCALE_KEY } from '../i18n'
import type { AppLocale } from '../i18n'

export type ThemeName = 'blue' | 'graphite' | 'teal'
export const THEME_KEY = 'erp-theme'
const palettes: Record<ThemeName, { primary: string; hover: string; pressed: string }> = {
  blue: { primary: '#1463D6', hover: '#2778EC', pressed: '#0D4EAD' },
  graphite: { primary: '#4BA3FF', hover: '#6EB5FF', pressed: '#3288DF' },
  teal: { primary: '#087E75', hover: '#14998E', pressed: '#05665F' },
}

export const useSettingsStore = defineStore('settings', () => {
  const savedTheme = localStorage.getItem(THEME_KEY)
  const theme = ref<ThemeName>(savedTheme === 'graphite' || savedTheme === 'teal' ? savedTheme : 'blue')
  const locale = ref<AppLocale>(i18n.global.locale.value)
  const naiveTheme = computed(() => theme.value === 'graphite' ? darkTheme : null)
  const overrides = computed<GlobalThemeOverrides>(() => {
    const palette = palettes[theme.value]
    return {
      common: {
        primaryColor: palette.primary,
        primaryColorHover: palette.hover,
        primaryColorPressed: palette.pressed,
        primaryColorSuppl: palette.hover,
        borderRadius: '8px',
      },
      Popover: { borderRadius: '10px', boxShadow: '0 14px 40px rgba(15, 35, 60, .16)' },
      Menu: {
        itemHeight: '38px',
        itemColorActiveInverted: 'rgba(20, 99, 214, .58)',
        itemColorActiveHoverInverted: 'rgba(20, 99, 214, .68)',
        itemColorActiveCollapsedInverted: 'rgba(20, 99, 214, .58)',
        itemColorHoverInverted: 'rgba(255, 255, 255, .075)',
        itemTextColorActiveInverted: '#FFFFFF',
        itemTextColorActiveHoverInverted: '#FFFFFF',
        itemTextColorHoverInverted: '#EAF0F6',
      },
    }
  })

  watch(theme, (value) => {
    localStorage.setItem(THEME_KEY, value)
    document.documentElement.dataset.theme = value
  }, { immediate: true })
  watch(locale, (value) => {
    localStorage.setItem(LOCALE_KEY, value)
    i18n.global.locale.value = value
    document.documentElement.lang = value
    document.title = i18n.global.t('app.name')
  }, { immediate: true })

  return { theme, locale, naiveTheme, overrides }
})
