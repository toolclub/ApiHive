<template>
  <div class="mock-view">
    <div class="mock-header">
      <h2>Mock Server</h2>
      <div class="mock-server-status">
        <div class="status-indicator" :class="{ running: serverRunning }"></div>
        <span>{{ serverRunning ? `Running on port ${serverPort}` : 'Stopped' }}</span>
        <button class="btn btn-sm" :class="serverRunning ? 'btn-danger' : 'btn-primary'" @click="toggleServer">
          {{ serverRunning ? 'Stop Server' : 'Start Server' }}
        </button>
      </div>
    </div>

    <div class="mock-content">
      <div class="mock-rules-panel">
        <div class="rules-toolbar">
          <span class="rules-title">Mock Rules</span>
          <button class="btn btn-ghost btn-sm" @click="addRule">+ Add Rule</button>
        </div>
        <div class="rules-list">
          <div v-for="(rule, i) in rules" :key="rule.id" class="rule-item" :class="{ selected: selectedRule === i }" @click="selectedRule = i">
            <input type="checkbox" v-model="rule.enabled" @click.stop class="rule-check" />
            <span class="rule-method" :style="{ color: getMethodColor(rule.method) }">{{ rule.method }}</span>
            <span class="rule-path text-truncate">{{ rule.path }}</span>
            <span class="rule-status">{{ rule.status }}</span>
            <button class="rule-delete" @click.stop="deleteRule(i)">×</button>
          </div>
          <div v-if="rules.length === 0" class="rules-empty">
            <p>No mock rules yet.</p>
            <button class="btn btn-primary btn-sm" @click="addRule">Add First Rule</button>
          </div>
        </div>
      </div>

      <div class="rule-editor" v-if="selectedRule !== null && rules[selectedRule]">
        <h3>Edit Rule</h3>
        <div class="rule-form">
          <div class="form-row">
            <div class="form-field">
              <label>Method</label>
              <select v-model="rules[selectedRule].method" class="form-input">
                <option value="*">ANY</option>
                <option v-for="m in methods" :key="m" :value="m">{{ m }}</option>
              </select>
            </div>
            <div class="form-field flex-1">
              <label>Path</label>
              <input v-model="rules[selectedRule].path" type="text" placeholder="/api/users" class="form-input" />
            </div>
            <div class="form-field">
              <label>Status</label>
              <input v-model.number="rules[selectedRule].status" type="number" class="form-input" style="width:80px" />
            </div>
            <div class="form-field">
              <label>Delay (ms)</label>
              <input v-model.number="rules[selectedRule].delay" type="number" min="0" class="form-input" style="width:80px" />
            </div>
          </div>
          <div class="form-field">
            <label>Response Body (JSON)</label>
            <textarea v-model="rules[selectedRule].body" class="body-textarea" placeholder='{"message": "ok"}'></textarea>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary btn-sm" @click="saveRules">Save Changes</button>
          </div>
        </div>
      </div>
      <div v-else class="rule-placeholder">
        <p>Select a rule to edit, or add a new one.</p>
        <div class="mock-info">
          <h4>Usage</h4>
          <p>When the mock server is running, direct your requests to:</p>
          <code>http://localhost:{{ serverPort }}/your/path</code>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { MockRule } from '@apihive/core'
import { HTTP_METHODS, getMethodColor, generateId } from '@apihive/core'

const serverRunning = ref(false)
const serverPort = ref(57321)
const selectedRule = ref<number | null>(null)
const methods = HTTP_METHODS

const rules = ref<MockRule[]>([
  { id: generateId(), name: 'Example', method: 'GET', path: '/api/hello', status: 200, headers: [], body: '{"message":"Hello from Mock!"}', enabled: true },
])

function toggleServer() {
  serverRunning.value = !serverRunning.value
}

function addRule() {
  rules.value.push({ id: generateId(), name: 'New Rule', method: 'GET', path: '/api/new', status: 200, headers: [], body: '{"ok":true}', enabled: true })
  selectedRule.value = rules.value.length - 1
}

function deleteRule(i: number) {
  rules.value.splice(i, 1)
  if (selectedRule.value === i) selectedRule.value = null
}

function saveRules() {
  // Rules are reactive, already saved in memory
  alert('Rules saved!')
}
</script>

<style scoped>
.mock-view { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.mock-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; flex-wrap: wrap; gap: 12px; }
.mock-header h2 { font-size: 16px; font-weight: 700; }
.mock-server-status { display: flex; align-items: center; gap: 10px; }
.status-indicator { width: 8px; height: 8px; border-radius: 50%; background: var(--text-muted); }
.status-indicator.running { background: var(--accent-green); box-shadow: 0 0 6px var(--accent-green); }
.mock-content { flex: 1; display: flex; overflow: hidden; }
.mock-rules-panel { width: 280px; flex-shrink: 0; border-right: 1px solid var(--border); display: flex; flex-direction: column; }
.rules-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 8px 10px; border-bottom: 1px solid var(--border); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.rules-title { }
.rules-list { flex: 1; overflow-y: auto; padding: 4px; }
.rule-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 6px; cursor: pointer; font-size: 12px; transition: all 150ms ease; }
.rule-item:hover { background: var(--bg-surface0); }
.rule-item.selected { background: var(--bg-surface0); border-left: 3px solid var(--accent-blue); padding-left: 5px; }
.rule-check { flex-shrink: 0; }
.rule-method { font-family: var(--font-mono); font-size: 10px; font-weight: 700; width: 38px; flex-shrink: 0; }
.rule-path { flex: 1; font-family: var(--font-mono); min-width: 0; }
.rule-status { font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); flex-shrink: 0; }
.rule-delete { background: transparent; border: none; cursor: pointer; color: var(--text-muted); font-size: 16px; width: 18px; height: 18px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border-radius: 3px; }
.rule-delete:hover { color: var(--accent-red); background: var(--bg-surface1); }
.rules-empty { padding: 20px; text-align: center; color: var(--text-muted); font-size: 12px; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.rule-editor { flex: 1; padding: 16px; overflow-y: auto; }
.rule-editor h3 { font-size: 14px; font-weight: 600; margin-bottom: 12px; }
.rule-form { display: flex; flex-direction: column; gap: 10px; }
.form-row { display: flex; gap: 10px; flex-wrap: wrap; }
.form-field { display: flex; flex-direction: column; gap: 4px; }
.form-field.flex-1 { flex: 1; min-width: 150px; }
label { font-size: 11px; color: var(--text-muted); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
.form-input { padding: 6px 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-size: 12px; }
.body-textarea { padding: 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-family: var(--font-mono); font-size: 12px; resize: vertical; min-height: 120px; }
.form-actions { display: flex; justify-content: flex-end; }
.rule-placeholder { flex: 1; padding: 24px; display: flex; flex-direction: column; gap: 16px; }
.rule-placeholder p { color: var(--text-muted); font-size: 13px; }
.mock-info { background: var(--bg-surface0); border-radius: 8px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
.mock-info h4 { font-size: 13px; font-weight: 600; }
.mock-info p { font-size: 12px; color: var(--text-muted); }
.mock-info code { font-family: var(--font-mono); font-size: 12px; background: var(--bg-surface1); padding: 4px 8px; border-radius: 4px; display: inline-block; color: var(--accent-green); }
</style>
