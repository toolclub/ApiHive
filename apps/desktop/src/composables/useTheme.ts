import { ref, watch, onMounted } from 'vue'
import { useSettingsStore } from '../stores/settings.store'

const theme = ref<'dark' | 'light'>('dark')

export function useTheme() {
  const settingsStore = useSettingsStore()

  function applyTheme(t: 'dark' | 'light'): void {
    theme.value = t
    document.documentElement.setAttribute('data-theme', t)
    document.documentElement.classList.toggle('dark', t === 'dark')
    document.documentElement.classList.toggle('light', t === 'light')
  }

  function initTheme(): void {
    const saved = settingsStore.settings.theme
    const resolved = saved === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : saved
    applyTheme(resolved as 'dark' | 'light')
  }

  function toggleTheme(): void {
    const next = theme.value === 'dark' ? 'light' : 'dark'
    applyTheme(next)
    settingsStore.patch({ theme: next })
  }

  return { theme, applyTheme, initTheme, toggleTheme }
}
