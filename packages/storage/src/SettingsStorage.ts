import type { Settings } from '@apihive/core'
import { DEFAULT_SETTINGS, deepMerge } from '@apihive/core'
import { StorageEngine } from './StorageEngine'

export class SettingsStorage {
  constructor(private engine: StorageEngine) {}

  async load(): Promise<Settings> {
    const saved = await this.engine.read<Partial<Settings>>('settings.json')
    if (!saved) return { ...DEFAULT_SETTINGS }
    return deepMerge(DEFAULT_SETTINGS, saved)
  }

  async save(settings: Settings): Promise<void> {
    await this.engine.write('settings.json', settings)
  }

  async patch(partial: Partial<Settings>): Promise<Settings> {
    const current = await this.load()
    const updated = deepMerge(current, partial)
    await this.save(updated)
    return updated
  }
}
