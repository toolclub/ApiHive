<template>
  <div class="request-body">
    <div class="body-type-row">
      <label v-for="mode in modes" :key="mode.value" class="radio-label" :class="{ active: bodyMode === mode.value }">
        <input type="radio" :value="mode.value" v-model="bodyMode" />
        {{ mode.label }}
      </label>
      <span v-if="bodyMode === 'raw'" class="sep">|</span>
      <select v-if="bodyMode === 'raw'" v-model="rawLang" class="lang-select">
        <option value="json">JSON</option>
        <option value="xml">XML</option>
        <option value="html">HTML</option>
        <option value="text">Text</option>
      </select>
    </div>

    <div class="body-content">
      <div v-if="bodyMode === 'none'" class="body-none">
        <p>This request does not have a body.</p>
      </div>

      <div v-else-if="bodyMode === 'raw'" class="body-raw">
        <MonacoEditor
          :model-value="rawValue"
          @update:model-value="updateRaw"
          :language="rawLang"
          height="calc(100% - 8px)"
        />
        <div v-if="rawLang === 'json'" class="body-actions">
          <button class="btn btn-ghost btn-sm" @click="formatJson">Format JSON</button>
        </div>
      </div>

      <div v-else-if="bodyMode === 'form-data' || bodyMode === 'urlencoded'" class="body-form">
        <KeyValueEditor :model-value="formPairs" @update:model-value="updateFormPairs" keyPlaceholder="Field" valuePlaceholder="Value" />
      </div>

      <div v-else-if="bodyMode === 'graphql'" class="graphql-editor">
        <div class="gql-section">
          <label>Query</label>
          <MonacoEditor :model-value="gqlQuery" @update:model-value="updateGqlQuery" language="graphql" height="160px" />
        </div>
        <div class="gql-section">
          <label>Variables (JSON)</label>
          <MonacoEditor :model-value="gqlVars" @update:model-value="updateGqlVars" language="json" height="100px" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RequestBody as RequestBodyType, KeyValuePair, RawLanguage } from '@apihive/core'
import { generateId, prettyJson } from '@apihive/core'
import MonacoEditor from '../common/MonacoEditor.vue'
import KeyValueEditor from '../common/KeyValueEditor.vue'

const props = defineProps<{ modelValue: RequestBodyType | null }>()
const emit = defineEmits<{ 'update:modelValue': [v: RequestBodyType | null] }>()

const modes = [
  { value: 'none', label: 'None' },
  { value: 'raw', label: 'Raw' },
  { value: 'form-data', label: 'Form Data' },
  { value: 'urlencoded', label: 'URL Encoded' },
  { value: 'graphql', label: 'GraphQL' },
]

const bodyMode = computed({
  get: () => {
    if (!props.modelValue) return 'none'
    return props.modelValue.mode
  },
  set: (v) => {
    if (v === 'none') emit('update:modelValue', null)
    else emit('update:modelValue', { mode: v as RequestBodyType['mode'], raw: '', formData: [], urlencoded: [], options: { raw: { language: 'json' } } })
  },
})

const rawValue = computed(() => props.modelValue?.raw ?? '')
const rawLang = computed({
  get: () => props.modelValue?.options?.raw?.language ?? 'json',
  set: (v: RawLanguage) => {
    const b = props.modelValue
    if (b) emit('update:modelValue', { ...b, options: { raw: { language: v } } })
  },
})
const formPairs = computed(() => {
  const b = props.modelValue
  if (!b) return []
  return (b.mode === 'form-data' ? b.formData : b.urlencoded) ?? []
})
const gqlQuery = computed(() => props.modelValue?.graphql?.query ?? '')
const gqlVars = computed(() => props.modelValue?.graphql?.variables ?? '{}')

function updateRaw(v: string) {
  const b = props.modelValue
  if (b) emit('update:modelValue', { ...b, raw: v })
}

function updateFormPairs(v: KeyValuePair[]) {
  const b = props.modelValue
  if (b) {
    if (b.mode === 'form-data') emit('update:modelValue', { ...b, formData: v })
    else emit('update:modelValue', { ...b, urlencoded: v })
  }
}

function updateGqlQuery(v: string) {
  const b = props.modelValue
  if (b) emit('update:modelValue', { ...b, graphql: { query: v, variables: b.graphql?.variables ?? '{}' } })
}

function updateGqlVars(v: string) {
  const b = props.modelValue
  if (b) emit('update:modelValue', { ...b, graphql: { query: b.graphql?.query ?? '', variables: v } })
}

function formatJson() {
  const pretty = prettyJson(rawValue.value)
  updateRaw(pretty)
}
</script>

<style scoped>
.request-body { display: flex; flex-direction: column; height: 100%; }
.body-type-row { display: flex; align-items: center; gap: 4px; padding: 6px 12px; border-bottom: 1px solid var(--border); flex-shrink: 0; flex-wrap: wrap; }
.radio-label { display: flex; align-items: center; gap: 4px; cursor: pointer; padding: 4px 8px; border-radius: var(--radius); font-size: var(--font-size-sm); color: var(--text-muted); transition: all var(--transition); }
.radio-label input { display: none; }
.radio-label:hover, .radio-label.active { color: var(--text-primary); background: var(--bg-surface0); }
.radio-label.active { color: var(--accent-blue); }
.sep { color: var(--border); }
.lang-select { background: var(--bg-surface0); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-sm); padding: 3px 6px; }
.body-content { flex: 1; overflow: hidden; padding: 8px; display: flex; flex-direction: column; gap: 8px; }
.body-none { padding: 20px; color: var(--text-muted); font-size: var(--font-size-sm); }
.body-raw { display: flex; flex-direction: column; flex: 1; gap: 6px; height: 100%; }
.body-form { flex: 1; overflow: hidden; }
.body-actions { display: flex; gap: 6px; flex-shrink: 0; }
.graphql-editor { display: flex; flex-direction: column; gap: 8px; }
.gql-section { display: flex; flex-direction: column; gap: 4px; }
.gql-section label { font-size: var(--font-size-xs); color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
</style>
