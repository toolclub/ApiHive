import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Collection, CollectionItem } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export const useCollectionStore = defineStore('collection', () => {
  const collections = ref<Collection[]>([])
  const activeCollectionId = ref<string | null>(null)

  const api = () => window.electronAPI?.file

  async function loadAll() {
    const f = api()
    if (!f) return
    try {
      const res = await f.list({ dir: 'collections' })
      if (!res.success) return
      const files: string[] = (res as { success: true; data: { files: string[] } }).data.files.filter((x: string) => x !== 'index.json')
      const cols: Collection[] = []
      for (const file of files) {
        const r = await f.read({ path: `collections/${file}` })
        if (r.success && r.data) {
          try { cols.push(JSON.parse(r.data as string)) } catch {}
        }
      }
      collections.value = cols.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    } catch (e) { console.error(e) }
  }

  async function save(col: Collection) {
    const f = api()
    if (!f) return
    col.updatedAt = nowISO()
    await f.write({ path: `collections/${col.id}.json`, content: JSON.stringify(col, null, 2) })
    const idx = collections.value.findIndex(c => c.id === col.id)
    if (idx >= 0) collections.value[idx] = col
    else collections.value.push(col)
  }

  async function create(name: string, description = ''): Promise<Collection> {
    const col: Collection = {
      id: generateId('col'),
      name, description,
      version: '1.0.0',
      variables: [], items: [],
      createdAt: nowISO(), updatedAt: nowISO(),
    }
    await save(col)
    return col
  }

  async function deleteCollection(id: string) {
    const f = api()
    if (f) await f.delete({ path: `collections/${id}.json` })
    collections.value = collections.value.filter(c => c.id !== id)
    if (activeCollectionId.value === id) activeCollectionId.value = null
  }

  async function addRequest(collectionId: string, item: CollectionItem, folderId?: string) {
    const col = collections.value.find(c => c.id === collectionId)
    if (!col) return
    if (folderId) {
      const folder = findFolder(col.items, folderId)
      if (folder && folder.type === 'folder') folder.items.push(item)
    } else {
      col.items.push(item)
    }
    await save(col)
  }

  async function updateRequest(collectionId: string, item: CollectionItem) {
    const col = collections.value.find(c => c.id === collectionId)
    if (!col) return
    updateItemInTree(col.items, item)
    await save(col)
  }

  async function deleteRequest(collectionId: string, itemId: string) {
    const col = collections.value.find(c => c.id === collectionId)
    if (!col) return
    col.items = removeItemFromTree(col.items, itemId)
    await save(col)
  }

  async function importFromPostman(data: unknown): Promise<Collection> {
    const raw = data as Record<string, unknown>
    const info = (raw.info || raw) as Record<string, unknown>
    const col: Collection = {
      id: generateId('col'),
      name: (info.name as string) || 'Imported Collection',
      description: (info.description as string) || '',
      version: '1.0.0',
      variables: [], items: [],
      createdAt: nowISO(), updatedAt: nowISO(),
    }
    const items = raw.item as unknown[] | undefined
    if (items) col.items = convertPostmanItems(items)
    await save(col)
    return col
  }

  function findFolder(items: CollectionItem[], id: string): CollectionItem | undefined {
    for (const item of items) {
      if (item.id === id) return item
      if (item.type === 'folder') {
        const found = findFolder(item.items, id)
        if (found) return found
      }
    }
    return undefined
  }

  function updateItemInTree(items: CollectionItem[], updated: CollectionItem): boolean {
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === updated.id) { items[i] = updated; return true }
      if (items[i].type === 'folder') {
        if (updateItemInTree(items[i].items, updated)) return true
      }
    }
    return false
  }

  function removeItemFromTree(items: CollectionItem[], id: string): CollectionItem[] {
    return items.filter(item => {
      if (item.id === id) return false
      if (item.type === 'folder') item.items = removeItemFromTree(item.items, id)
      return true
    })
  }

  function convertPostmanItems(items: unknown[]): CollectionItem[] {
    return items.map((rawItem) => {
      const item = rawItem as Record<string, unknown>
      if (item.item) {
        return {
          id: generateId('folder'),
          type: 'folder' as const,
          name: (item.name as string) || 'Folder',
          items: convertPostmanItems(item.item as unknown[]),
        }
      }
      const req = item.request as Record<string, unknown> | undefined
      const method = (req?.method as string || 'GET').toUpperCase()
      return {
        id: generateId('req'),
        type: 'request' as const,
        name: (item.name as string) || 'Request',
        request: {
          id: generateId('req'),
          method: method as import('@apihive/core').HttpMethod,
          url: typeof req?.url === 'string' ? req.url : ((req?.url as Record<string, unknown>)?.raw as string) || '',
          headers: [], params: [],
          auth: { type: 'noauth' as const },
          body: null,
        },
      }
    })
  }

  return {
    collections, activeCollectionId,
    loadAll, save, create, deleteCollection,
    addRequest, updateRequest, deleteRequest,
    importFromPostman,
  }
})
