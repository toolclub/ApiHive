<template>
  <div class="tab-bar">
    <div class="tabs-scroll">
      <div
        v-for="tab in tabs"
        :key="tab.id"
        class="tab"
        :class="{ active: tab.id === activeTabId }"
        @click="setActive(tab.id)"
        @mousedown.middle.prevent="close(tab.id)"
      >
        <span class="tab-method" :style="{ color: getMethodColor(tab.method) }">{{ tab.method }}</span>
        <span class="tab-title text-truncate">{{ tab.title || 'New Request' }}</span>
        <span v-if="tab.isDirty" class="tab-dirty">●</span>
        <button class="tab-close" @click.stop="close(tab.id)" title="Close">×</button>
      </div>
    </div>
    <button class="new-tab-btn" @click="newTab" title="New Tab (Ctrl+T)">+</button>
  </div>
</template>

<script setup lang="ts">
import { useTabStore } from '../../stores/tab.store'
import { useRouter } from 'vue-router'
import { getMethodColor } from '@apihive/core'
import { storeToRefs } from 'pinia'

const tabStore = useTabStore()
const router = useRouter()
const { tabs, activeTabId } = storeToRefs(tabStore)

function setActive(id: string) {
  tabStore.activeTabId = id
  router.push('/request/new')
}

function close(id: string) {
  tabStore.closeTab(id)
}

function newTab() {
  tabStore.newTab()
  router.push('/request/new')
}
</script>

<style scoped>
.tab-bar {
  display: flex;
  align-items: center;
  height: 36px;
  background: var(--bg-mantle);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  user-select: none;
}

.tabs-scroll {
  display: flex;
  align-items: center;
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  height: 100%;
}

.tabs-scroll::-webkit-scrollbar { height: 2px; }

.tab {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 120px;
  max-width: 200px;
  height: 100%;
  padding: 0 8px;
  border-right: 1px solid var(--border);
  cursor: pointer;
  color: var(--text-muted);
  font-size: var(--font-size-sm);
  transition: all var(--transition);
  flex-shrink: 0;
  position: relative;
}

.tab:hover { color: var(--text-primary); background: var(--bg-surface0); }

.tab.active {
  color: var(--text-primary);
  background: var(--bg-base);
  border-bottom: 2px solid var(--accent-blue);
}

.tab-method {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  font-weight: 700;
  flex-shrink: 0;
}

.tab-title { flex: 1; min-width: 0; }

.tab-dirty { color: var(--accent-blue); font-size: 8px; flex-shrink: 0; }

.tab-close {
  display: none;
  width: 16px;
  height: 16px;
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-muted);
  font-size: 14px;
  line-height: 1;
  border-radius: 3px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
}
.tab:hover .tab-close, .tab.active .tab-close { display: flex; }
.tab-close:hover { color: var(--accent-red); background: var(--bg-surface1); }

.new-tab-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 18px;
  cursor: pointer;
  border-radius: var(--radius);
  margin: 0 4px;
  flex-shrink: 0;
}
.new-tab-btn:hover { color: var(--text-primary); background: var(--bg-surface0); }
</style>
