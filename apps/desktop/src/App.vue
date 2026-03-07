<template>
  <div class="app-shell" :data-theme="theme">
    <aside class="sidebar-icons">
      <div class="sidebar-logo" title="ApiHive">
        <span class="logo-bee">🐝</span>
      </div>
      <nav class="sidebar-nav">
        <button
          v-for="item in navItems"
          :key="item.path"
          class="nav-btn"
          :class="{ active: isActive(item.path) }"
          :title="item.label"
          @click="navigate(item.path)"
        >
          <span class="nav-icon" v-html="item.icon"></span>
        </button>
      </nav>
      <div class="sidebar-bottom">
        <button class="nav-btn" :class="{ active: isActive('/settings') }" title="Settings" @click="navigate('/settings')">
          <span class="nav-icon" v-html="icons.settings"></span>
        </button>
        <button class="nav-btn theme-btn" :title="theme === 'dark' ? 'Light Mode' : 'Dark Mode'" @click="toggleTheme">
          <span class="nav-icon" v-html="theme === 'dark' ? icons.sun : icons.moon"></span>
        </button>
      </div>
    </aside>

    <div class="main-area">
      <router-view v-slot="{ Component }">
        <component :is="Component" />
      </router-view>
    </div>
    <AppDialog />
  </div>
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useSettingsStore } from './stores/settings.store'
import { useCollectionStore } from './stores/collection.store'
import { useEnvironmentStore } from './stores/environment.store'
import { useHistoryStore } from './stores/history.store'
import { usePluginStore } from './stores/plugin.store'
import { useTheme } from './composables/useTheme'
import { useShortcut } from './composables/useShortcut'
import { useTabStore } from './stores/tab.store'
import AppDialog from './components/common/AppDialog.vue'

const router = useRouter()
const route = useRoute()
const settingsStore = useSettingsStore()
const collectionStore = useCollectionStore()
const envStore = useEnvironmentStore()
const historyStore = useHistoryStore()
const pluginStore = usePluginStore()
const tabStore = useTabStore()
const { theme, toggleTheme, initTheme } = useTheme()

const icons = {
  collection: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/><path d="M3 7l9 6 9-6"/></svg>`,
  history: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>`,
  environment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14"/></svg>`,
  mock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
  plugins: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
}

const navItems = [
  { path: '/request/new', label: 'Request', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z"/></svg>` },
  { path: '/collection/all', label: 'Collections', icon: icons.collection },
  { path: '/history', label: 'History', icon: icons.history },
  { path: '/environment', label: 'Environments', icon: icons.environment },
  { path: '/mock', label: 'Mock Server', icon: icons.mock },
  { path: '/plugins', label: 'Plugins', icon: icons.plugins },
]

function isActive(path: string): boolean {
  if (path === '/request/new') return route.path.startsWith('/request')
  if (path === '/collection/all') return route.path.startsWith('/collection')
  return route.path === path
}

function navigate(path: string) {
  if (path === '/collection/all') router.push('/collection/all')
  else router.push(path)
}

useShortcut('ctrl+t', () => { tabStore.newTab(); router.push('/request/new') })
useShortcut('ctrl+,', () => router.push('/settings'))

onMounted(async () => {
  await settingsStore.load()
  initTheme()
  await Promise.all([
    collectionStore.loadAll(),
    envStore.loadAll(),
    historyStore.loadRecent(),
    pluginStore.load(),
  ])
})
</script>

<style scoped>
.app-shell {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: var(--bg-base);
}

.sidebar-icons {
  display: flex;
  flex-direction: column;
  width: var(--sidebar-icon-width);
  height: 100%;
  background: var(--bg-crust);
  border-right: 1px solid var(--border);
  flex-shrink: 0;
  z-index: 10;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 48px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.logo-bee {
  font-size: 22px;
  line-height: 1;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 8px 0;
  gap: 2px;
  overflow-y: auto;
}

.sidebar-bottom {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 0;
  border-top: 1px solid var(--border);
}

.nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 40px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  transition: all var(--transition);
  position: relative;
}

.nav-btn:hover {
  color: var(--text-primary);
  background: var(--bg-surface0);
}

.nav-btn.active {
  color: var(--accent-blue);
  background: var(--bg-surface0);
}

.nav-btn.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 20px;
  background: var(--accent-blue);
  border-radius: 0 2px 2px 0;
}

.nav-icon {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav-icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.main-area {
  flex: 1;
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
</style>
