<template>
  <div class="runner">
    <div class="runner-header">
      <h3>Collection Runner: {{ collection?.name }}</h3>
      <button class="btn btn-ghost btn-sm" @click="$emit('close')">×</button>
    </div>
    <div class="runner-config">
      <div class="config-row">
        <label>Iterations</label>
        <input v-model.number="iterations" type="number" min="1" max="100" class="config-input" />
      </div>
      <div class="config-row">
        <label>Delay (ms)</label>
        <input v-model.number="delay" type="number" min="0" class="config-input" />
      </div>
    </div>
    <div class="runner-actions">
      <button class="btn btn-primary" @click="run" :disabled="running">
        <span v-if="running" class="spinner"></span>
        {{ running ? 'Running...' : 'Run Collection' }}
      </button>
    </div>
    <div v-if="results.length > 0" class="runner-results">
      <div class="results-summary">
        {{ passedCount }}/{{ totalTests }} tests passed
      </div>
      <div v-for="r in results" :key="r.name" class="result-item" :class="r.status">
        <span class="result-status-dot"></span>
        <span class="result-name">{{ r.name }}</span>
        <span class="result-status">{{ r.status === 'pass' ? '200 OK' : r.error }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Collection } from '@apihive/core'

const props = defineProps<{ collection: Collection | null }>()
const emit = defineEmits<{ close: [] }>()

const iterations = ref(1)
const delay = ref(0)
const running = ref(false)
const results = ref<Array<{ name: string; status: string; error?: string }>>([])

const passedCount = computed(() => results.value.filter(r => r.status === 'pass').length)
const totalTests = computed(() => results.value.length)

async function run() {
  if (!props.collection) return
  running.value = true
  results.value = []
  for (let i = 0; i < iterations.value; i++) {
    for (const item of props.collection.items) {
      if (item.type === 'request') {
        try {
          if (delay.value > 0) await new Promise(r => setTimeout(r, delay.value))
          const resp = await fetch(item.request.url, { method: item.request.method })
          results.value.push({ name: item.name, status: resp.ok ? 'pass' : 'fail' })
        } catch (e: unknown) {
          results.value.push({ name: item.name, status: 'error', error: String(e) })
        }
      }
    }
  }
  running.value = false
}
</script>

<style scoped>
.runner { display: flex; flex-direction: column; gap: 12px; padding: 16px; }
.runner-header { display: flex; align-items: center; justify-content: space-between; }
.runner-header h3 { font-size: var(--font-size-md); font-weight: 600; }
.runner-config { display: flex; gap: 16px; flex-wrap: wrap; }
.config-row { display: flex; flex-direction: column; gap: 4px; }
.config-row label { font-size: var(--font-size-xs); color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
.config-input { width: 80px; padding: 5px 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-sm); }
.runner-results { display: flex; flex-direction: column; gap: 4px; }
.results-summary { font-weight: 600; font-size: var(--font-size-sm); padding: 6px 8px; background: var(--bg-surface0); border-radius: var(--radius); }
.result-item { display: flex; align-items: center; gap: 8px; padding: 5px 8px; border-radius: var(--radius); font-size: var(--font-size-sm); }
.result-item.pass { background: #a6e3a108; }
.result-item.fail, .result-item.error { background: #f38ba808; }
.result-status-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.result-item.pass .result-status-dot { background: var(--accent-green); }
.result-item.fail .result-status-dot, .result-item.error .result-status-dot { background: var(--accent-red); }
.result-name { flex: 1; }
.result-status { font-family: var(--font-mono); font-size: var(--font-size-xs); color: var(--text-muted); }
</style>
