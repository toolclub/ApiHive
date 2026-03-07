<template>
  <div class="tree-item">
    <div
      class="item-row"
      :class="{ folder: item.type === 'folder', expanded: item.type === 'folder' && isExpanded }"
      @click="handleClick"
    >
      <span v-if="item.type === 'folder'" class="item-toggle">{{ isExpanded ? '▼' : '▶' }}</span>
      <span v-else class="item-method" :style="{ color: getMethodColor(item.request.method) }">{{ item.request.method }}</span>
      <span class="item-name text-truncate">{{ item.name }}</span>
      <div class="item-actions">
        <button v-if="item.type === 'folder'" class="item-action-btn" @click.stop="addToFolder" title="Add">+</button>
        <button class="item-action-btn danger" @click.stop="deleteItem" title="Delete">×</button>
      </div>
    </div>
    <div v-if="item.type === 'folder' && isExpanded" class="item-children">
      <CollectionItem
        v-for="child in item.items"
        :key="child.id"
        :item="child"
        :collection-id="collectionId"
        @open="$emit('open', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { CollectionItem as CollectionItemType } from '@apihive/core'
import { getMethodColor, generateId } from '@apihive/core'
import { useCollectionStore } from '../../stores/collection.store'
import { useDialog } from '../../composables/useDialog'

const props = defineProps<{ item: CollectionItemType; collectionId: string }>()
const emit = defineEmits<{ open: [item: CollectionItemType] }>()

const colStore = useCollectionStore()
const { showPrompt, showConfirm } = useDialog()
const isExpanded = ref(false)

function handleClick() {
  if (props.item.type === 'folder') isExpanded.value = !isExpanded.value
  else emit('open', props.item)
}

async function addToFolder() {
  const name = await showPrompt('Request name:', 'e.g. Get Users') || 'New Request'
  const newItem: CollectionItemType = {
    id: generateId('req'), type: 'request', name,
    request: { id: generateId('req'), method: 'GET', url: '', headers: [], params: [], auth: { type: 'noauth' }, body: null },
  }
  await colStore.addRequest(props.collectionId, newItem, props.item.id)
}

async function deleteItem() {
  if (await showConfirm('Delete this item?')) await colStore.deleteRequest(props.collectionId, props.item.id)
}
</script>

<style scoped>
.tree-item { }
.item-row { display: flex; align-items: center; gap: 6px; padding: 4px 8px; cursor: pointer; border-radius: var(--radius); transition: all var(--transition); }
.item-row:hover { background: var(--bg-surface0); }
.item-row:hover .item-actions { display: flex; }
.item-toggle { font-size: 9px; color: var(--text-muted); width: 10px; flex-shrink: 0; }
.item-method { font-family: var(--font-mono); font-size: var(--font-size-xs); font-weight: 700; width: 46px; flex-shrink: 0; }
.item-name { flex: 1; font-size: var(--font-size-sm); }
.item-actions { display: none; gap: 2px; }
.item-action-btn { width: 18px; height: 18px; background: transparent; border: none; cursor: pointer; color: var(--text-muted); font-size: 14px; display: flex; align-items: center; justify-content: center; border-radius: 3px; }
.item-action-btn:hover { background: var(--bg-surface1); }
.item-action-btn.danger:hover { color: var(--accent-red); }
.item-children { padding-left: 14px; }
</style>
