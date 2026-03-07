<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>Import Collection</h3>
        <button class="btn btn-ghost btn-sm" @click="$emit('close')">×</button>
      </div>
      <div class="modal-body">
        <div class="import-tabs">
          <button v-for="t in tabs" :key="t.id" class="import-tab" :class="{ active: activeTab === t.id }" @click="activeTab = t.id">{{ t.label }}</button>
        </div>
        <div class="import-content">
          <div v-if="activeTab === 'file'">
            <p class="import-hint">Select a Postman v2.1, OpenAPI 3.0, or HAR file</p>
            <input ref="fileInput" type="file" accept=".json,.yaml,.yml,.har" @change="handleFile" style="display:none" />
            <button class="btn btn-primary" @click="(fileInput as HTMLInputElement)?.click()">Choose File</button>
            <span v-if="fileName" class="file-name">{{ fileName }}</span>
          </div>
          <div v-else-if="activeTab === 'curl'">
            <label>Paste cURL command:</label>
            <textarea v-model="curlText" class="curl-textarea" placeholder="curl https://api.example.com/users -H 'Authorization: Bearer token'"></textarea>
          </div>
          <div v-else-if="activeTab === 'url'">
            <label>OpenAPI URL:</label>
            <input v-model="importUrl" type="url" placeholder="https://petstore.swagger.io/v2/swagger.json" class="url-import-input" />
          </div>
        </div>
        <div v-if="error" class="import-error">{{ error }}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" @click="$emit('close')">Cancel</button>
        <button class="btn btn-primary" @click="doImport" :disabled="importing">
          <span v-if="importing" class="spinner"></span>
          Import
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCollectionStore } from '../../stores/collection.store'
import { importPostmanCollection } from '../../utils/postman-importer'
import { importOpenApi } from '../../utils/openapi-parser'
import { parseCurl } from '../../utils/curl-parser'
import { generateId, nowISO } from '@apihive/core'

const emit = defineEmits<{ close: []; imported: [] }>()
const colStore = useCollectionStore()
const fileInput = ref<HTMLInputElement | null>(null)
const activeTab = ref('file')
const curlText = ref('')
const importUrl = ref('')
const fileName = ref('')
const fileData = ref<unknown>(null)
const error = ref('')
const importing = ref(false)

const tabs = [
  { id: 'file', label: 'File' },
  { id: 'curl', label: 'cURL' },
  { id: 'url', label: 'URL' },
]

function handleFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  fileName.value = file.name
  const reader = new FileReader()
  reader.onload = (ev) => {
    try {
      fileData.value = JSON.parse(ev.target?.result as string)
    } catch {
      error.value = 'Invalid JSON file'
    }
  }
  reader.readAsText(file)
}

async function doImport() {
  error.value = ''
  importing.value = true
  try {
    if (activeTab.value === 'file' && fileData.value) {
      const data = fileData.value as Record<string, unknown>
      let col
      if (data.info || data.item) col = importPostmanCollection(data)
      else if (data.openapi || data.swagger) col = importOpenApi(data)
      else col = importPostmanCollection(data)
      await colStore.save(col)
      emit('imported')
    } else if (activeTab.value === 'curl' && curlText.value.trim()) {
      const req = parseCurl(curlText.value.trim())
      if (!req) { error.value = 'Could not parse cURL command'; return }
      const col = await colStore.create('Imported from cURL')
      const item = { id: generateId('req'), type: 'request' as const, name: `${req.method} ${req.url}`, request: req }
      await colStore.addRequest(col.id, item)
      emit('imported')
    } else if (activeTab.value === 'url' && importUrl.value) {
      const resp = await fetch(importUrl.value)
      const data = await resp.json()
      const col = importOpenApi(data)
      await colStore.save(col)
      emit('imported')
    }
  } catch (e: unknown) {
    error.value = String(e)
  } finally {
    importing.value = false
  }
}
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { background: var(--bg-base); border: 1px solid var(--border); border-radius: var(--radius-xl); width: 480px; max-width: 90vw; }
.modal-header { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; border-bottom: 1px solid var(--border); }
.modal-header h3 { font-size: var(--font-size-md); font-weight: 600; }
.modal-body { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
.modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding: 12px 20px; border-top: 1px solid var(--border); }
.import-tabs { display: flex; gap: 2px; }
.import-tab { padding: 4px 12px; background: transparent; border: none; border-radius: var(--radius); cursor: pointer; color: var(--text-muted); font-size: var(--font-size-sm); transition: all var(--transition); }
.import-tab:hover { background: var(--bg-surface0); color: var(--text-primary); }
.import-tab.active { background: var(--bg-surface0); color: var(--accent-blue); }
.import-hint { font-size: var(--font-size-sm); color: var(--text-muted); margin-bottom: 8px; }
.file-name { font-size: var(--font-size-sm); color: var(--accent-green); margin-left: 8px; }
.curl-textarea { width: 100%; height: 100px; padding: 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-family: var(--font-mono); font-size: var(--font-size-sm); resize: vertical; }
.url-import-input { width: 100%; padding: 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-sm); margin-top: 4px; }
.import-error { padding: 8px 12px; background: #f38ba818; border: 1px solid #f38ba840; border-radius: var(--radius); color: var(--accent-red); font-size: var(--font-size-sm); }
label { font-size: var(--font-size-xs); color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
</style>
