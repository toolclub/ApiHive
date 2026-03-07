import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { InstalledPlugin, PluginManifest } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export const usePluginStore = defineStore('plugin', () => {
  const installedPlugins = ref<InstalledPlugin[]>([])
  const activePlugins = ref<string[]>([])

  const api = () => window.electronAPI?.file

  async function load() {
    const f = api()
    if (!f) return
    try {
      const res = await f.read({ path: 'plugins/installed.json' })
      if (res.success && res.data) {
        installedPlugins.value = JSON.parse(res.data as string)
        activePlugins.value = installedPlugins.value.filter(p => p.enabled).map(p => p.manifest.id)
      }
    } catch {}
  }

  async function saveRegistry() {
    const f = api()
    if (!f) return
    await f.write({ path: 'plugins/installed.json', content: JSON.stringify(installedPlugins.value, null, 2) })
  }

  async function install(manifest: PluginManifest, dir: string) {
    const plugin: InstalledPlugin = { manifest, dir, enabled: true, installedAt: nowISO() }
    installedPlugins.value.push(plugin)
    await saveRegistry()
  }

  async function uninstall(id: string) {
    installedPlugins.value = installedPlugins.value.filter(p => p.manifest.id !== id)
    activePlugins.value = activePlugins.value.filter(p => p !== id)
    await saveRegistry()
  }

  async function togglePlugin(id: string) {
    const plugin = installedPlugins.value.find(p => p.manifest.id === id)
    if (!plugin) return
    plugin.enabled = !plugin.enabled
    if (plugin.enabled) activePlugins.value.push(id)
    else activePlugins.value = activePlugins.value.filter(p => p !== id)
    await saveRegistry()
  }

  // Built-in official plugins
  const officialPlugins: PluginManifest[] = [
    { id: 'apihive-jwt-decoder', name: 'JWT Decoder', version: '1.0.0', apiVersion: '^1.0.0', permissions: ['response:read', 'ui:panel'], description: 'Decode JWT tokens in responses' },
    { id: 'apihive-graphql-explorer', name: 'GraphQL Explorer', version: '1.0.0', apiVersion: '^1.0.0', permissions: ['request:read', 'ui:panel'], description: 'GraphQL schema browser' },
    { id: 'apihive-grpc', name: 'gRPC', version: '1.0.0', apiVersion: '^1.0.0', permissions: ['request:read', 'request:write', 'ui:panel'], description: 'Test gRPC endpoints' },
    { id: 'apihive-aws-sig4', name: 'AWS Signature v4', version: '1.0.0', apiVersion: '^1.0.0', permissions: ['request:write'], description: 'Auto-sign requests with AWS SigV4' },
  ]

  return { installedPlugins, activePlugins, officialPlugins, load, install, uninstall, togglePlugin }
})
