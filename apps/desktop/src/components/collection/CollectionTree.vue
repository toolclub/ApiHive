<template>
  <div class="collection-tree">
    <div class="tree-toolbar">
      <span class="tree-title">Collections</span>
      <div class="tree-actions">
        <button class="btn btn-ghost btn-sm" @click="showImport = true" title="Import">Import</button>
        <button class="btn btn-ghost btn-sm" @click="createCollection" title="New Collection">+</button>
      </div>
    </div>

    <div class="tree-search">
      <input v-model="search" type="text" placeholder="Search..." class="search-input" />
    </div>

    <div class="tree-list" v-if="filteredCollections.length > 0">
      <div v-for="col in filteredCollections" :key="col.id" class="collection-node">
        <div class="collection-header" :class="{ expanded: expandedCols.has(col.id) }" @click="toggleCol(col.id)">
          <span class="col-toggle">{{ expandedCols.has(col.id) ? '▼' : '▶' }}</span>
          <span class="col-icon">📁</span>
          <span class="col-name text-truncate">{{ col.name }}</span>
          <div class="col-actions">
            <button class="col-action-btn" @click.stop="addRequest(col.id)" title="Add Request">+</button>
            <button class="col-action-btn danger" @click.stop="deleteCol(col.id)" title="Delete">×</button>
          </div>
        </div>
        <div v-if="expandedCols.has(col.id)" class="col-items">
          <TreeItem
            v-for="item in col.items"
            :key="item.id"
            :item="item"
            :collection-id="col.id"
            @open="openItem"
          />
          <div v-if="col.items.length === 0" class="empty-col">No requests yet. Click + to add.</div>
        </div>
      </div>
    </div>

    <div v-else class="tree-empty">
      <p>No collections yet.</p>
      <button class="btn btn-primary btn-sm" @click="createCollection">Create Collection</button>
    </div>

    <ImportDialog v-if="showImport" @close="showImport = false" @imported="showImport = false" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCollectionStore } from '../../stores/collection.store'
import { useTabStore } from '../../stores/tab.store'
import { useRouter } from 'vue-router'
import { useDialog } from '../../composables/useDialog'
import type { CollectionItem } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'
import ImportDialog from './ImportDialog.vue'
import TreeItem from './CollectionItem.vue'

const emit = defineEmits<{ select: [item: CollectionItem] }>()

const colStore = useCollectionStore()
const tabStore = useTabStore()
const router = useRouter()
const { showPrompt, showConfirm } = useDialog()

const search = ref('')
const expandedCols = ref(new Set<string>())
const showImport = ref(false)

const filteredCollections = computed(() => {
  if (!search.value) return colStore.collections
  const q = search.value.toLowerCase()
  return colStore.collections.filter(c => c.name.toLowerCase().includes(q))
})

function toggleCol(id: string) {
  if (expandedCols.value.has(id)) expandedCols.value.delete(id)
  else expandedCols.value.add(id)
}

async function createCollection() {
  const name = await showPrompt('Collection name:', 'e.g. My API')
  if (!name) return
  const col = await colStore.create(name)
  expandedCols.value.add(col.id)
}

async function addRequest(collectionId: string) {
  const name = await showPrompt('Request name:', 'e.g. Get Users') || 'New Request'
  const item: CollectionItem = {
    id: generateId('req'), type: 'request', name,
    request: { id: generateId('req'), method: 'GET', url: '', headers: [], params: [], auth: { type: 'noauth' }, body: null },
  }
  await colStore.addRequest(collectionId, item)
}

async function deleteCol(id: string) {
  if (await showConfirm('Delete this collection?')) await colStore.deleteCollection(id)
}

function openItem(item: CollectionItem) {
  if (item.type === 'request') {
    tabStore.openRequest(item.request, { title: item.name, requestId: item.id })
    router.push('/request/new')
  }
}
</script>

<style scoped>
.collection-tree { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.tree-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.tree-title { font-size: var(--font-size-xs); font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.tree-actions { display: flex; gap: 4px; }
.tree-search { padding: 6px 8px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.search-input { width: 100%; padding: 5px 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); font-size: var(--font-size-sm); }
.tree-list { flex: 1; overflow-y: auto; padding: 4px 0; }
.collection-node { margin-bottom: 2px; }
.collection-header { display: flex; align-items: center; gap: 6px; padding: 5px 8px; cursor: pointer; border-radius: var(--radius); transition: all var(--transition); }
.collection-header:hover { background: var(--bg-surface0); }
.collection-header:hover .col-actions { display: flex; }
.col-toggle { font-size: 9px; color: var(--text-muted); width: 10px; flex-shrink: 0; }
.col-icon { font-size: 13px; flex-shrink: 0; }
.col-name { flex: 1; font-size: var(--font-size-sm); font-weight: 600; }
.col-actions { display: none; gap: 2px; }
.col-action-btn { width: 18px; height: 18px; background: transparent; border: none; cursor: pointer; color: var(--text-muted); font-size: 14px; display: flex; align-items: center; justify-content: center; border-radius: 3px; }
.col-action-btn:hover { background: var(--bg-surface1); color: var(--text-primary); }
.col-action-btn.danger:hover { color: var(--accent-red); }
.col-items { padding-left: 18px; }
.empty-col { padding: 4px 8px; font-size: var(--font-size-xs); color: var(--text-muted); }
.tree-empty { padding: 20px; text-align: center; color: var(--text-muted); display: flex; flex-direction: column; gap: 8px; align-items: center; }
</style>
