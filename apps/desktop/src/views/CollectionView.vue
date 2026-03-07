<template>
  <div class="collection-view">
    <div class="cv-header">
      <h2>Collections</h2>
      <button class="btn btn-primary btn-sm" @click="createNew">+ New Collection</button>
    </div>
    <div class="cv-list">
      <div
        v-for="col in collections"
        :key="col.id"
        class="col-card"
        @click="openCollection(col.id)"
      >
        <div class="col-card-icon">📁</div>
        <div class="col-card-info">
          <div class="col-card-name">{{ col.name }}</div>
          <div class="col-card-meta">{{ itemCount(col) }} requests · Updated {{ formatDate(col.updatedAt) }}</div>
          <div class="col-card-desc" v-if="col.description">{{ col.description }}</div>
        </div>
        <div class="col-card-actions">
          <button class="btn btn-ghost btn-sm" @click.stop="runCollection(col)" title="Run">▶ Run</button>
          <button class="btn btn-ghost btn-sm" @click.stop="exportCollection(col)" title="Export">Export</button>
          <button class="btn btn-ghost btn-sm danger" @click.stop="deleteCol(col.id)" title="Delete">Delete</button>
        </div>
      </div>
      <div v-if="collections.length === 0" class="cv-empty">
        <div class="empty-icon">📁</div>
        <h3>No Collections Yet</h3>
        <p>Create a collection to organize your API requests.</p>
        <button class="btn btn-primary" @click="createNew">Create Collection</button>
        <div class="import-hint">
          <button class="btn btn-ghost" @click="showImport = true">Or import from Postman / OpenAPI</button>
        </div>
      </div>
    </div>
    <div v-if="runnerCollection" class="runner-overlay" @click.self="runnerCollection = null">
      <div class="runner-panel">
        <CollectionRunner :collection="runnerCollection" @close="runnerCollection = null" />
      </div>
    </div>
    <ImportDialog v-if="showImport" @close="showImport = false" @imported="showImport = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCollectionStore } from '../stores/collection.store'
import { useDialog } from '../composables/useDialog'
import { formatDate } from '@apihive/core'
import type { Collection, CollectionItem } from '@apihive/core'
import CollectionRunner from '../components/collection/CollectionRunner.vue'
import ImportDialog from '../components/collection/ImportDialog.vue'

const router = useRouter()
const colStore = useCollectionStore()
const { showPrompt, showConfirm } = useDialog()
const collections = computed(() => colStore.collections)
const runnerCollection = ref<Collection | null>(null)
const showImport = ref(false)

function itemCount(col: Collection): number {
  function count(items: CollectionItem[]): number {
    return items.reduce((acc, i) => acc + (i.type === 'request' ? 1 : count(i.items)), 0)
  }
  return count(col.items)
}

async function createNew() {
  const name = await showPrompt('Collection name:', 'e.g. My API')
  if (!name) return
  await colStore.create(name)
}

function openCollection(id: string) {
  router.push(`/collection/${id}`)
}

function runCollection(col: Collection) {
  runnerCollection.value = col
}

async function exportCollection(col: Collection) {
  const json = JSON.stringify(col, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${col.name}.json`
  a.click()
  URL.revokeObjectURL(url)
}

async function deleteCol(id: string) {
  if (await showConfirm('Delete this collection and all its requests?')) {
    await colStore.deleteCollection(id)
  }
}
</script>

<style scoped>
.collection-view { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.cv-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.cv-header h2 { font-size: 16px; font-weight: 700; }
.cv-list { flex: 1; overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 10px; }
.col-card { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: var(--bg-mantle); border: 1px solid var(--border); border-radius: 8px; cursor: pointer; transition: all 150ms ease; }
.col-card:hover { border-color: var(--accent-blue); background: var(--bg-surface0); }
.col-card-icon { font-size: 28px; flex-shrink: 0; }
.col-card-info { flex: 1; min-width: 0; }
.col-card-name { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
.col-card-meta { font-size: 11px; color: var(--text-muted); }
.col-card-desc { font-size: 12px; color: var(--text-subtext); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.col-card-actions { display: flex; gap: 4px; flex-shrink: 0; }
.col-card-actions .btn { opacity: 0; transition: opacity 150ms ease; }
.col-card:hover .col-card-actions .btn { opacity: 1; }
.col-card-actions .btn.danger:hover { color: var(--accent-red); }
.cv-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 60px 20px; color: var(--text-muted); text-align: center; }
.empty-icon { font-size: 48px; opacity: 0.3; }
.cv-empty h3 { font-size: 16px; font-weight: 600; color: var(--text-primary); }
.import-hint { margin-top: 4px; }
.runner-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 100; }
.runner-panel { background: var(--bg-base); border: 1px solid var(--border); border-radius: 12px; width: 600px; max-width: 90vw; max-height: 80vh; overflow-y: auto; }
</style>
