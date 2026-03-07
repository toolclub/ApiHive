<template>
  <div class="kv-editor">
    <div class="kv-header">
      <span class="kv-col kv-check"></span>
      <span class="kv-col kv-key">Key</span>
      <span class="kv-col kv-value">Value</span>
      <span class="kv-col kv-desc" v-if="showDesc">Description</span>
      <span class="kv-col kv-actions"></span>
    </div>
    <div class="kv-rows">
      <div v-for="(pair, i) in modelValue" :key="pair.id" class="kv-row">
        <input type="checkbox" class="kv-check" :checked="pair.enabled" @change="toggle(i)" />
        <input
          class="kv-input kv-key"
          type="text"
          :placeholder="keyPlaceholder || 'Key'"
          :value="pair.key"
          @input="update(i, 'key', ($event.target as HTMLInputElement).value)"
        />
        <input
          class="kv-input kv-value"
          type="text"
          :placeholder="valuePlaceholder || 'Value'"
          :value="pair.value"
          @input="update(i, 'value', ($event.target as HTMLInputElement).value)"
        />
        <input
          v-if="showDesc"
          class="kv-input kv-desc"
          type="text"
          placeholder="Description"
          :value="pair.description ?? ''"
          @input="update(i, 'description', ($event.target as HTMLInputElement).value)"
        />
        <button class="kv-delete btn-ghost btn btn-sm" @click="remove(i)" title="Delete">×</button>
      </div>
      <div class="kv-row kv-ghost" @click="add">
        <input type="checkbox" disabled />
        <input class="kv-input kv-key" type="text" :placeholder="keyPlaceholder || 'Key'" readonly @focus="add" />
        <input class="kv-input kv-value" type="text" :placeholder="valuePlaceholder || 'Value'" readonly @focus="add" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { KeyValuePair } from '@apihive/core'
import { generateId } from '@apihive/core'

const props = defineProps<{
  modelValue: KeyValuePair[]
  showDesc?: boolean
  keyPlaceholder?: string
  valuePlaceholder?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: KeyValuePair[]] }>()

function toggle(i: number) {
  const updated = props.modelValue.map((p, idx) => idx === i ? { ...p, enabled: !p.enabled } : p)
  emit('update:modelValue', updated)
}

function update(i: number, field: string, value: string) {
  const updated = props.modelValue.map((p, idx) => idx === i ? { ...p, [field]: value } : p)
  emit('update:modelValue', updated)
}

function remove(i: number) {
  emit('update:modelValue', props.modelValue.filter((_, idx) => idx !== i))
}

function add() {
  emit('update:modelValue', [...props.modelValue, { id: generateId(), key: '', value: '', enabled: true }])
}
</script>

<style scoped>
.kv-editor { display: flex; flex-direction: column; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
.kv-header { display: flex; align-items: center; padding: 4px 8px; background: var(--bg-mantle); border-bottom: 1px solid var(--border); font-size: var(--font-size-xs); color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; gap: 8px; }
.kv-rows { display: flex; flex-direction: column; }
.kv-row { display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-bottom: 1px solid var(--border); transition: background var(--transition); }
.kv-row:last-child { border-bottom: none; }
.kv-row:hover { background: var(--bg-surface0); }
.kv-ghost { opacity: 0.4; }
.kv-ghost:hover { opacity: 0.8; background: var(--bg-surface0); cursor: text; }
.kv-check { width: 14px; flex-shrink: 0; cursor: pointer; }
.kv-key { flex: 1; min-width: 0; }
.kv-value { flex: 2; min-width: 0; }
.kv-desc { flex: 1; min-width: 0; }
.kv-actions { width: 24px; flex-shrink: 0; }
.kv-input { width: 100%; background: transparent; border: none; padding: 3px 4px; color: var(--text-primary); font-family: var(--font-mono); font-size: var(--font-size-sm); }
.kv-input:focus { outline: none; background: var(--input-bg); border-radius: var(--radius-sm); }
.kv-delete { width: 20px; height: 20px; padding: 0; font-size: 16px; flex-shrink: 0; }
</style>
