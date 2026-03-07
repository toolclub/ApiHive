<template>
  <div class="request-view">
    <div class="sidebar-panel" :style="{ width: sidebarWidth + 'px' }">
      <CollectionTree />
    </div>
    <div class="sidebar-resizer" @mousedown.prevent="startSidebarResize"></div>
    <div class="main-content">
      <TabBar />
      <RequestUrl
        v-if="currentTab"
        v-model:method="currentTab.requestConfig.method"
        v-model:url="currentTab.requestConfig.url"
        :is-loading="currentTab.isLoading"
        @send="sendRequest"
        @cancel="cancelRequest"
      />
      <div class="request-toolbar">
        <button class="btn btn-ghost btn-sm" @click="saveToCollection" :disabled="!hasCollections">💾 Save</button>
        <EnvSelector />
      </div>
      <SplitPane direction="vertical" :initial-split="45" :min-a="200" :min-b="150" class="content-split">
        <template #a>
          <div class="editor-panel" v-if="currentTab">
            <div class="editor-tabs">
              <button
                v-for="tab in editorTabs"
                :key="tab.id"
                class="editor-tab"
                :class="{ active: editorTab === tab.id }"
                @click="editorTab = tab.id"
              >{{ tab.label }}</button>
            </div>
            <div class="editor-content">
              <RequestParams v-show="editorTab === 'params'" v-model="currentTab.requestConfig.params" />
              <RequestAuth v-show="editorTab === 'auth'" v-model="currentTab.requestConfig.auth" />
              <RequestHeaders v-show="editorTab === 'headers'" v-model="currentTab.requestConfig.headers" />
              <RequestBody v-show="editorTab === 'body'" v-model="currentTab.requestConfig.body" />
              <RequestScript v-show="editorTab === 'pre-request'" v-model="currentTab.requestConfig.preRequestScript" description="Runs before request. Use pm.* API." />
              <RequestTests v-show="editorTab === 'tests'" v-model="currentTab.requestConfig.tests" :tab-id="currentTab.id" />
            </div>
          </div>
          <div v-else class="no-tab">Click + to open a new request tab</div>
        </template>
        <template #b>
          <ResponseViewer
            :response="currentTab ? currentTab.response : null"
            :test-results="currentTab ? currentTab.testResults : []"
            :is-loading="currentTab ? currentTab.isLoading : false"
          />
        </template>
      </SplitPane>
    </div>

    <!-- Save dialog -->
    <div v-if="showSaveDialog" class="modal-overlay" @click.self="showSaveDialog = false">
      <div class="save-modal">
        <h3>Save Request</h3>
        <div class="save-form">
          <label>Name</label>
          <input v-model="saveName" type="text" class="save-input" placeholder="e.g. Get Users" />
          <label>Collection</label>
          <select v-model="saveCollectionId" class="save-input">
            <option value="">-- Select Collection --</option>
            <option v-for="c in collections" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="save-actions">
          <button class="btn btn-ghost" @click="showSaveDialog = false">Cancel</button>
          <button class="btn btn-primary" @click="confirmSave" :disabled="!saveCollectionId">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTabStore } from '../stores/tab.store'
import { useCollectionStore } from '../stores/collection.store'
import { useRequest } from '../composables/useRequest'
import { useShortcut } from '../composables/useShortcut'
import { generateId } from '@apihive/core'
import TabBar from '../components/common/TabBar.vue'
import SplitPane from '../components/common/SplitPane.vue'
import RequestUrl from '../components/request/RequestUrl.vue'
import RequestParams from '../components/request/RequestParams.vue'
import RequestAuth from '../components/request/RequestAuth.vue'
import RequestHeaders from '../components/request/RequestHeaders.vue'
import RequestBody from '../components/request/RequestBody.vue'
import RequestScript from '../components/request/RequestScript.vue'
import RequestTests from '../components/request/RequestTests.vue'
import ResponseViewer from '../components/response/ResponseViewer.vue'
import CollectionTree from '../components/collection/CollectionTree.vue'
import EnvSelector from '../components/environment/EnvSelector.vue'

const tabStore = useTabStore()
const colStore = useCollectionStore()
const { sendRequest: doSend } = useRequest()

const editorTab = ref('params')
const sidebarWidth = ref(240)
const showSaveDialog = ref(false)
const saveName = ref('')
const saveCollectionId = ref('')

const currentTab = computed(() => tabStore.activeTab())
const collections = computed(() => colStore.collections)
const hasCollections = computed(() => colStore.collections.length > 0)

const editorTabs = [
  { id: 'params', label: 'Params' },
  { id: 'auth', label: 'Auth' },
  { id: 'headers', label: 'Headers' },
  { id: 'body', label: 'Body' },
  { id: 'pre-request', label: 'Pre-request' },
  { id: 'tests', label: 'Tests' },
]

async function sendRequest() {
  if (currentTab.value) await doSend(currentTab.value.id)
}

function cancelRequest() {
  if (currentTab.value) tabStore.setLoading(currentTab.value.id, false)
}

function saveToCollection() {
  if (!currentTab.value) return
  saveName.value = currentTab.value.title || `${currentTab.value.method} Request`
  saveCollectionId.value = colStore.collections[0]?.id ?? ''
  showSaveDialog.value = true
}

async function confirmSave() {
  if (!currentTab.value || !saveCollectionId.value) return
  const item = {
    id: generateId('req'),
    type: 'request' as const,
    name: saveName.value || 'Request',
    request: { ...currentTab.value.requestConfig },
  }
  await colStore.addRequest(saveCollectionId.value, item)
  tabStore.updateTabState(currentTab.value.id, { isSaved: true, isDirty: false })
  showSaveDialog.value = false
}

function startSidebarResize(e: MouseEvent) {
  const startX = e.clientX
  const startW = sidebarWidth.value
  const onMove = (ev: MouseEvent) => {
    sidebarWidth.value = Math.min(400, Math.max(160, startW + ev.clientX - startX))
  }
  const onUp = () => {
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

useShortcut('ctrl+enter', sendRequest)
useShortcut('ctrl+s', saveToCollection)
</script>

<style scoped>
.request-view { display: flex; height: 100%; overflow: hidden; }
.sidebar-panel { flex-shrink: 0; height: 100%; background: var(--sidebar-bg); border-right: 1px solid var(--border); overflow: hidden; display: flex; flex-direction: column; }
.sidebar-resizer { width: 4px; height: 100%; background: var(--border); cursor: col-resize; flex-shrink: 0; transition: background 150ms ease; }
.sidebar-resizer:hover { background: var(--accent-blue); }
.main-content { flex: 1; min-width: 0; display: flex; flex-direction: column; overflow: hidden; }
.request-toolbar { display: flex; align-items: center; justify-content: flex-end; padding: 4px 12px; border-bottom: 1px solid var(--border); background: var(--bg-mantle); flex-shrink: 0; gap: 8px; }
.content-split { flex: 1; }
.editor-panel { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.editor-tabs { display: flex; background: var(--bg-mantle); border-bottom: 1px solid var(--border); padding: 0 8px; flex-shrink: 0; overflow-x: auto; }
.editor-tab { padding: 6px 14px; background: transparent; border: none; border-bottom: 2px solid transparent; cursor: pointer; color: var(--text-muted); font-size: 12px; white-space: nowrap; transition: all 150ms ease; }
.editor-tab:hover { color: var(--text-primary); }
.editor-tab.active { color: var(--text-primary); border-bottom-color: var(--accent-blue); }
.editor-content { flex: 1; overflow-y: auto; }
.no-tab { display: flex; align-items: center; justify-content: center; height: 100%; color: var(--text-muted); font-size: 13px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.save-modal { background: var(--bg-base); border: 1px solid var(--border); border-radius: 12px; padding: 20px; width: 360px; display: flex; flex-direction: column; gap: 12px; }
.save-modal h3 { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
.save-form { display: flex; flex-direction: column; gap: 6px; }
.save-form label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.save-input { padding: 7px 10px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-size: 13px; width: 100%; }
.save-actions { display: flex; justify-content: flex-end; gap: 8px; }
</style>
