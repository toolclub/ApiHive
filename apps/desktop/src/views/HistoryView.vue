<template>
  <div class="history-view">
    <div class="hv-header">
      <h2>Request History</h2>
      <div class="hv-actions">
        <input v-model="search" type="text" placeholder="Search history..." class="hv-search" />
        <button class="btn btn-ghost btn-sm danger" @click="clearHistory" :disabled="records.length === 0">Clear All</button>
      </div>
    </div>
    <div class="hv-list">
      <div
        v-for="record in filteredRecords"
        :key="record.id"
        class="history-item"
        @click="openRecord(record)"
      >
        <span class="hist-method" :style="{ color: getMethodColor(record.method) }">{{ record.method }}</span>
        <span class="hist-url text-truncate">{{ record.url }}</span>
        <StatusBadge :status="record.status" />
        <span class="hist-time mono">{{ formatDuration(record.time) }}</span>
        <span class="hist-size mono">{{ formatBytes(record.size) }}</span>
        <span class="hist-date">{{ formatDate(record.timestamp) }}</span>
      </div>
      <div v-if="filteredRecords.length === 0" class="hv-empty">
        <div class="empty-icon">🕐</div>
        <p>{{ search ? 'No matching results' : 'No request history yet' }}</p>
        <p class="text-muted text-sm">Your request history will appear here</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHistoryStore } from '../stores/history.store'
import { useTabStore } from '../stores/tab.store'
import { useRouter } from 'vue-router'
import { useDialog } from '../composables/useDialog'
import type { HistoryRecord } from '@apihive/core'
import { getMethodColor, formatDuration, formatBytes, formatDate } from '@apihive/core'
import StatusBadge from '../components/common/StatusBadge.vue'

const histStore = useHistoryStore()
const tabStore = useTabStore()
const router = useRouter()
const { showConfirm } = useDialog()
const search = ref('')

const records = computed(() => histStore.records)
const filteredRecords = computed(() => search.value ? histStore.search(search.value) : records.value)

function openRecord(record: HistoryRecord) {
  tabStore.openRequest(record.request, { title: `${record.method} ${record.url}` })
  router.push('/request/new')
}

async function clearHistory() {
  if (await showConfirm('Clear all request history?')) await histStore.clear()
}
</script>

<style scoped>
.history-view { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.hv-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; gap: 12px; flex-wrap: wrap; }
.hv-header h2 { font-size: 16px; font-weight: 700; }
.hv-actions { display: flex; align-items: center; gap: 8px; }
.hv-search { padding: 6px 12px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-size: 12px; width: 220px; }
.hv-list { flex: 1; overflow-y: auto; }
.history-item { display: flex; align-items: center; gap: 12px; padding: 8px 20px; border-bottom: 1px solid var(--border); cursor: pointer; transition: background 150ms ease; }
.history-item:hover { background: var(--bg-surface0); }
.hist-method { font-family: var(--font-mono); font-size: 11px; font-weight: 700; width: 52px; flex-shrink: 0; }
.hist-url { flex: 1; font-size: 12px; font-family: var(--font-mono); min-width: 0; }
.hist-time, .hist-size { font-size: 11px; color: var(--text-muted); flex-shrink: 0; min-width: 60px; text-align: right; }
.hist-date { font-size: 11px; color: var(--text-muted); flex-shrink: 0; min-width: 130px; text-align: right; }
.hv-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 60px 20px; color: var(--text-muted); text-align: center; }
.empty-icon { font-size: 48px; opacity: 0.3; }
.danger:hover { color: var(--accent-red) !important; }
</style>
