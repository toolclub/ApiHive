<template>
  <div class="request-headers">
    <div class="preset-btns">
      <button v-for="p in presets" :key="p.key" class="btn btn-ghost btn-sm" @click="addPreset(p)">{{ p.label }}</button>
    </div>
    <KeyValueEditor v-model="headers" keyPlaceholder="Header" valuePlaceholder="Value" showDesc />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { KeyValuePair } from '@apihive/core'
import { generateId } from '@apihive/core'
import KeyValueEditor from '../common/KeyValueEditor.vue'

const props = defineProps<{ modelValue: KeyValuePair[] }>()
const emit = defineEmits<{ 'update:modelValue': [v: KeyValuePair[]] }>()
const headers = computed({ get: () => props.modelValue, set: v => emit('update:modelValue', v) })

const presets = [
  { label: 'JSON', key: 'Content-Type', value: 'application/json' },
  { label: 'Auth Bearer', key: 'Authorization', value: 'Bearer ' },
  { label: 'Accept JSON', key: 'Accept', value: 'application/json' },
]

function addPreset(p: { key: string; value: string }) {
  emit('update:modelValue', [...props.modelValue, { id: generateId(), key: p.key, value: p.value, enabled: true }])
}
</script>

<style scoped>
.request-headers { padding: 8px; display: flex; flex-direction: column; gap: 8px; }
.preset-btns { display: flex; gap: 6px; flex-wrap: wrap; }
</style>
