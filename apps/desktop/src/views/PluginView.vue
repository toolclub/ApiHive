<template>
  <div class="plugin-view">
    <div class="pv-header">
      <h2>Plugin Manager</h2>
      <div class="pv-actions">
        <button class="btn btn-ghost btn-sm" @click="loadFromFolder">Load from Folder</button>
        <button class="btn btn-primary btn-sm" @click="browsing = !browsing">Browse Plugins</button>
      </div>
    </div>

    <div class="pv-content">
      <!-- Installed plugins -->
      <div class="pv-section">
        <h3>Installed Plugins ({{ pluginStore.installedPlugins.length }})</h3>
        <div class="plugin-list" v-if="pluginStore.installedPlugins.length > 0">
          <div v-for="plugin in pluginStore.installedPlugins" :key="plugin.manifest.id" class="plugin-card installed">
            <div class="plugin-card-icon">🧩</div>
            <div class="plugin-card-info">
              <div class="plugin-card-name">{{ plugin.manifest.name }}</div>
              <div class="plugin-card-meta">v{{ plugin.manifest.version }} · {{ plugin.manifest.description }}</div>
              <div class="plugin-permissions">
                <span v-for="p in plugin.manifest.permissions" :key="p" class="perm-tag">{{ p }}</span>
              </div>
            </div>
            <div class="plugin-card-actions">
              <button class="btn btn-ghost btn-sm" @click="pluginStore.togglePlugin(plugin.manifest.id)">
                {{ plugin.enabled ? 'Disable' : 'Enable' }}
              </button>
              <button class="btn btn-ghost btn-sm danger" @click="pluginStore.uninstall(plugin.manifest.id)">Uninstall</button>
            </div>
          </div>
        </div>
        <div v-else class="plugin-empty">No plugins installed yet.</div>
      </div>

      <!-- Browse official plugins -->
      <div class="pv-section" v-if="browsing">
        <h3>Official Plugins</h3>
        <div class="plugin-list">
          <div v-for="plugin in pluginStore.officialPlugins" :key="plugin.id" class="plugin-card">
            <div class="plugin-card-icon">🧩</div>
            <div class="plugin-card-info">
              <div class="plugin-card-name">{{ plugin.name }}</div>
              <div class="plugin-card-meta">{{ plugin.description }}</div>
              <div class="plugin-permissions">
                <span v-for="p in plugin.permissions" :key="p" class="perm-tag">{{ p }}</span>
              </div>
            </div>
            <div class="plugin-card-actions">
              <button
                class="btn btn-primary btn-sm"
                :disabled="isInstalled(plugin.id)"
                @click="installPlugin(plugin)"
              >
                {{ isInstalled(plugin.id) ? 'Installed' : 'Install' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { usePluginStore } from '../stores/plugin.store'
import type { PluginManifest } from '@apihive/core'

const pluginStore = usePluginStore()
const browsing = ref(false)

function isInstalled(id: string): boolean {
  return pluginStore.installedPlugins.some(p => p.manifest.id === id)
}

async function installPlugin(manifest: PluginManifest) {
  await pluginStore.install(manifest, `plugins/${manifest.id}`)
}

async function loadFromFolder() {
  if (window.electronAPI) {
    const res = await window.electronAPI.file.showDialog({ type: 'open', filters: [] })
    const r = res as { success: boolean; data?: { filePath?: string } }
    if (r.success && r.data?.filePath) {
      const loadRes = await window.electronAPI.plugin.load({ pluginDir: r.data.filePath })
      const lr = loadRes as { success: boolean; data?: { manifest: PluginManifest } }
      if (lr.success && lr.data) {
        await pluginStore.install(lr.data.manifest, r.data.filePath)
      }
    }
  }
}
</script>

<style scoped>
.plugin-view { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.pv-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.pv-header h2 { font-size: 16px; font-weight: 700; }
.pv-actions { display: flex; gap: 8px; }
.pv-content { flex: 1; overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 20px; }
.pv-section { display: flex; flex-direction: column; gap: 10px; }
.pv-section h3 { font-size: 13px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
.plugin-list { display: flex; flex-direction: column; gap: 8px; }
.plugin-card { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: var(--bg-mantle); border: 1px solid var(--border); border-radius: 8px; transition: all 150ms ease; }
.plugin-card:hover { border-color: var(--accent-blue); }
.plugin-card-icon { font-size: 28px; flex-shrink: 0; }
.plugin-card-info { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.plugin-card-name { font-size: 14px; font-weight: 600; }
.plugin-card-meta { font-size: 12px; color: var(--text-muted); }
.plugin-permissions { display: flex; gap: 4px; flex-wrap: wrap; }
.perm-tag { font-size: 10px; padding: 1px 6px; background: var(--bg-surface0); border-radius: 999px; color: var(--text-subtext); font-family: var(--font-mono); }
.plugin-card-actions { display: flex; gap: 4px; flex-shrink: 0; }
.plugin-card-actions .danger:hover { color: var(--accent-red); }
.plugin-empty { padding: 16px; color: var(--text-muted); font-size: 13px; background: var(--bg-mantle); border: 1px dashed var(--border); border-radius: 8px; text-align: center; }
</style>
