<template>
  <div class="response-viewer">
    <!-- Empty state -->
    <div v-if="!isLoading && !response" key="empty" class="rv-empty">
      <div class="rv-empty-icon">📨</div>
      <p>Send a request to see the response</p>
      <p class="text-muted text-sm">Press Ctrl+Enter or click Send</p>
    </div>

    <!-- Loading state -->
    <div v-else-if="isLoading" key="loading" class="rv-loading">
      <div class="rv-spinner"></div>
      <p>Sending request...</p>
    </div>

    <!-- Response state -->
    <div v-else key="response" class="rv-content">
      <!-- Meta bar -->
      <div class="rv-meta">
        <StatusBadge :status="response.status" />
        <span class="rv-meta-text">{{ response.statusText }}</span>
        <span class="rv-sep">|</span>
        <span class="rv-meta-text">{{ formatDuration(response.time) }}</span>
        <span class="rv-sep">|</span>
        <span class="rv-meta-text">{{ formatBytes(response.size) }}</span>
        <div class="rv-meta-spacer"></div>
        <button class="btn btn-ghost btn-sm" @click="copyResponse" title="Copy response body">
          {{ copied ? 'Copied!' : 'Copy' }}
        </button>
      </div>

      <!-- Response tabs -->
      <div class="rv-tabs">
        <button
          v-for="tab in responseTabs"
          :key="tab.id"
          class="rv-tab"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
          <span v-if="tab.id === 'tests' && testResults.length" class="rv-tab-badge" :class="allTestsPassed ? 'pass' : 'fail'">
            {{ passCount }}/{{ testResults.length }}
          </span>
        </button>
      </div>

      <div class="rv-tab-content">
        <!-- Body tab -->
        <div v-show="activeTab === 'body'" class="rv-body-panel">
          <div class="rv-body-toolbar">
            <div class="rv-view-modes">
              <button
                v-for="mode in bodyModes"
                :key="mode"
                class="rv-mode-btn"
                :class="{ active: bodyMode === mode }"
                @click="bodyMode = mode"
              >{{ mode }}</button>
            </div>
            <span class="rv-content-type">{{ contentType }}</span>
          </div>
          <div class="rv-body-content">
            <JsonViewer v-if="bodyMode === 'Pretty' && isJson" :data="parsedJson" />
            <pre v-else class="rv-raw">{{ bodyMode === 'Pretty' ? prettyBody : response.body }}</pre>
          </div>
        </div>

        <!-- Headers tab -->
        <div v-show="activeTab === 'headers'" class="rv-headers-panel">
          <div class="rv-headers-list">
            <div v-for="(value, key) in response.headers" :key="key" class="rv-header-row">
              <span class="rv-header-key">{{ key }}</span>
              <span class="rv-header-value">{{ value }}</span>
            </div>
            <div v-if="!Object.keys(response.headers).length" class="rv-empty-small">No headers</div>
          </div>
        </div>

        <!-- Tests tab -->
        <div v-show="activeTab === 'tests'" class="rv-tests-panel">
          <div v-if="testResults.length === 0" class="rv-empty-small">No test results yet. Write tests in the Tests tab and send the request.</div>
          <div v-else class="rv-test-list">
            <div v-for="(result, i) in testResults" :key="i" class="rv-test-item" :class="result.passed ? 'pass' : 'fail'">
              <span class="rv-test-icon">{{ result.passed ? '✓' : '✗' }}</span>
              <span class="rv-test-name">{{ result.name }}</span>
              <span v-if="result.error" class="rv-test-error">{{ result.error }}</span>
            </div>
          </div>
          <div class="rv-test-summary" v-if="testResults.length">
            <span :class="allTestsPassed ? 'text-green' : 'text-red'">
              {{ passCount }} / {{ testResults.length }} tests passed
            </span>
          </div>
        </div>

        <!-- Timing tab -->
        <div v-show="activeTab === 'timing'" class="rv-timing-panel">
          <ResponseTimeline :timings="response.timings" :total="response.time" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ResponseData, TestResult } from '@apihive/core'
import { formatDuration, formatBytes } from '@apihive/core'
import StatusBadge from '../common/StatusBadge.vue'
import JsonViewer from '../common/JsonViewer.vue'
import ResponseTimeline from './ResponseTimeline.vue'

const props = defineProps<{
  response: ResponseData | null
  testResults: TestResult[]
  isLoading: boolean
}>()

const activeTab = ref('body')
const bodyMode = ref<'Pretty' | 'Raw'>('Pretty')
const copied = ref(false)
const bodyModes: Array<'Pretty' | 'Raw'> = ['Pretty', 'Raw']

const responseTabs = [
  { id: 'body', label: 'Body' },
  { id: 'headers', label: 'Headers' },
  { id: 'tests', label: 'Tests' },
  { id: 'timing', label: 'Timing' },
]

const contentType = computed(() => {
  if (!props.response) return ''
  return props.response.headers['content-type'] ?? props.response.headers['Content-Type'] ?? ''
})

const isJson = computed(() => contentType.value.includes('json'))

const parsedJson = computed(() => {
  if (!props.response?.body) return null
  try { return JSON.parse(props.response.body) } catch { return null }
})

const prettyBody = computed(() => {
  if (!props.response?.body) return ''
  if (isJson.value && parsedJson.value !== null) {
    return JSON.stringify(parsedJson.value, null, 2)
  }
  return props.response.body
})

const passCount = computed(() => props.testResults.filter(t => t.passed).length)
const allTestsPassed = computed(() => passCount.value === props.testResults.length && props.testResults.length > 0)

async function copyResponse() {
  if (!props.response?.body) return
  try {
    await navigator.clipboard.writeText(prettyBody.value)
    copied.value = true
    setTimeout(() => { copied.value = false }, 2000)
  } catch {
    // fallback
  }
}
</script>

<style scoped>
.response-viewer { display: flex; flex-direction: column; height: 100%; overflow: hidden; background: var(--bg-base); }
.rv-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 8px; color: var(--text-muted); text-align: center; }
.rv-empty-icon { font-size: 48px; opacity: 0.3; margin-bottom: 8px; }
.rv-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; gap: 12px; color: var(--text-muted); }
.rv-spinner { width: 32px; height: 32px; border: 3px solid var(--border); border-top-color: var(--accent-blue); border-radius: 50%; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.rv-content { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.rv-meta { display: flex; align-items: center; gap: 8px; padding: 6px 12px; background: var(--bg-mantle); border-bottom: 1px solid var(--border); flex-shrink: 0; flex-wrap: wrap; }
.rv-meta-text { font-size: 12px; color: var(--text-muted); font-family: var(--font-mono); }
.rv-sep { color: var(--border); }
.rv-meta-spacer { flex: 1; }
.rv-tabs { display: flex; background: var(--bg-mantle); border-bottom: 1px solid var(--border); flex-shrink: 0; padding: 0 8px; overflow-x: auto; }
.rv-tab { padding: 6px 14px; background: transparent; border: none; border-bottom: 2px solid transparent; cursor: pointer; color: var(--text-muted); font-size: 12px; white-space: nowrap; transition: all 150ms ease; display: flex; align-items: center; gap: 6px; }
.rv-tab:hover { color: var(--text-primary); }
.rv-tab.active { color: var(--text-primary); border-bottom-color: var(--accent-blue); }
.rv-tab-badge { font-size: 10px; padding: 1px 5px; border-radius: 999px; font-weight: 700; }
.rv-tab-badge.pass { background: rgba(166, 227, 161, 0.2); color: var(--accent-green); }
.rv-tab-badge.fail { background: rgba(243, 139, 168, 0.2); color: var(--accent-red); }
.rv-tab-content { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
.rv-body-panel { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.rv-body-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 4px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.rv-view-modes { display: flex; gap: 2px; }
.rv-mode-btn { padding: 3px 10px; border: 1px solid var(--border); background: transparent; border-radius: 4px; color: var(--text-muted); font-size: 11px; cursor: pointer; transition: all 150ms ease; }
.rv-mode-btn.active { background: var(--bg-surface0); color: var(--text-primary); }
.rv-content-type { font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); }
.rv-body-content { flex: 1; overflow-y: auto; }
.rv-raw { font-family: var(--font-mono); font-size: 12px; padding: 12px; white-space: pre-wrap; word-break: break-all; color: var(--text-primary); margin: 0; }
.rv-headers-panel { flex: 1; overflow-y: auto; padding: 8px; }
.rv-headers-list { display: flex; flex-direction: column; gap: 0; }
.rv-header-row { display: flex; gap: 0; padding: 6px 12px; border-bottom: 1px solid var(--border); font-size: 12px; font-family: var(--font-mono); }
.rv-header-row:last-child { border-bottom: none; }
.rv-header-key { color: var(--accent-blue); min-width: 200px; flex-shrink: 0; }
.rv-header-value { color: var(--text-primary); flex: 1; word-break: break-all; }
.rv-tests-panel { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.rv-test-list { display: flex; flex-direction: column; gap: 4px; }
.rv-test-item { display: flex; align-items: flex-start; gap: 8px; padding: 8px 12px; border-radius: 6px; font-size: 12px; }
.rv-test-item.pass { background: rgba(166, 227, 161, 0.08); border: 1px solid rgba(166, 227, 161, 0.2); }
.rv-test-item.fail { background: rgba(243, 139, 168, 0.08); border: 1px solid rgba(243, 139, 168, 0.2); }
.rv-test-icon { font-weight: 700; flex-shrink: 0; }
.rv-test-item.pass .rv-test-icon { color: var(--accent-green); }
.rv-test-item.fail .rv-test-icon { color: var(--accent-red); }
.rv-test-name { flex: 1; }
.rv-test-error { font-size: 11px; color: var(--accent-red); font-family: var(--font-mono); margin-top: 2px; }
.rv-test-summary { padding: 8px 12px; font-size: 13px; font-weight: 600; }
.rv-timing-panel { flex: 1; overflow-y: auto; padding: 12px; }
.rv-empty-small { padding: 24px; text-align: center; color: var(--text-muted); font-size: 12px; }
.text-green { color: var(--accent-green); }
.text-red { color: var(--accent-red); }
</style>
