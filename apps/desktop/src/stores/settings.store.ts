import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import type { Settings } from '@apihive/core'
import { DEFAULT_SETTINGS, deepMerge } from '@apihive/core'

declare global {
  interface Window {
    electronAPI?: {
      file: {
        read(args: { path: string }): Promise<{ success: boolean; data?: string | null }>
        write(args: { path: string; content: string }): Promise<{ success: boolean }>
      }
    }
  }
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<Settings>(deepMerge({} as Settings, DEFAULT_SETTINGS))
  const loaded = ref(false)

  async function load() {
    if (!window.electronAPI) {
      loaded.value = true
      return
    }
    try {
      const res = await window.electronAPI.file.read({ path: 'settings.json' })
      if (res.success && res.data) {
        const saved = JSON.parse(res.data)
        settings.value = deepMerge(deepMerge({} as Settings, DEFAULT_SETTINGS), saved)
      }
    } catch {}
    loaded.value = true
  }

  async function save() {
    if (!window.electronAPI) return
    await window.electronAPI.file.write({ path: 'settings.json', content: JSON.stringify(settings.value, null, 2) })
  }

  function patch(partial: Partial<Settings>) {
    settings.value = deepMerge(settings.value, partial)
    save()
  }

  return { settings, loaded, load, save, patch }
})
