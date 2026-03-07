import { ipcMain } from 'electron'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'
import type { PluginManifest } from '@apihive/core'

const loadedPlugins = new Map<string, PluginManifest>()

export function register(): void {
  ipcMain.handle('plugin:load', async (_e, { pluginDir }: { pluginDir: string }) => {
    try {
      const manifestPath = join(pluginDir, 'manifest.json')
      if (!existsSync(manifestPath)) return { success: false, error: 'manifest.json not found' }
      const manifest: PluginManifest = JSON.parse(readFileSync(manifestPath, 'utf-8'))
      loadedPlugins.set(manifest.id, manifest)
      return { success: true, data: { manifest } }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('plugin:unload', async (_e, { pluginId }: { pluginId: string }) => {
    loadedPlugins.delete(pluginId)
    return { success: true, data: null }
  })

  ipcMain.handle('plugin:list', async () => {
    return { success: true, data: { plugins: Array.from(loadedPlugins.values()) } }
  })

  ipcMain.handle('plugin:getManifest', async (_e, { pluginId }: { pluginId: string }) => {
    const manifest = loadedPlugins.get(pluginId)
    if (!manifest) return { success: false, error: 'Plugin not found' }
    return { success: true, data: { manifest } }
  })
}
