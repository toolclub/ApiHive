<template>
  <div class="request-url">
    <select v-model="method" class="method-select" :style="{ color: methodColor }">
      <option v-for="m in methods" :key="m" :value="m" :style="{ color: getMethodColor(m) }">{{ m }}</option>
    </select>
    <div class="url-wrapper">
      <input
        ref="urlInput"
        v-model="url"
        class="url-input mono"
        type="text"
        placeholder="Enter URL  e.g. https://httpbin.org/get"
        @keydown.enter="$emit('send')"
        spellcheck="false"
      />
      <div v-if="variables.length > 0" class="var-hints">
        <span v-for="v in variables" :key="v" class="var-chip" :class="{ resolved: !!envStore.getVariable(v) }">
          {{ wrapVar(v) }}
        </span>
      </div>
    </div>
    <button class="send-btn" :class="{ loading: isLoading }" @click="$emit('send')" :disabled="isLoading">
      <span v-if="isLoading" class="spinner"></span>
      <span v-else>Send</span>
    </button>
    <button v-if="isLoading" class="cancel-btn btn btn-ghost btn-sm" @click="$emit('cancel')">Cancel</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { HttpMethod } from '@apihive/core'
import { HTTP_METHODS, getMethodColor } from '@apihive/core'
import { extractVariables } from '../../utils/variable-parser'
import { useEnvironmentStore } from '../../stores/environment.store'

const props = defineProps<{ method: HttpMethod; url: string; isLoading?: boolean }>()
const emit = defineEmits<{ 'update:method': [v: HttpMethod]; 'update:url': [v: string]; send: []; cancel: [] }>()

const envStore = useEnvironmentStore()
const methods = HTTP_METHODS

const method = computed({
  get: () => props.method,
  set: (v) => emit('update:method', v),
})

const url = computed({
  get: () => props.url,
  set: (v) => emit('update:url', v),
})

const methodColor = computed(() => getMethodColor(props.method))
const variables = computed(() => extractVariables(props.url))
const wrapVar = (v: string) => `{{${v}}}`
</script>

<style scoped>
.request-url {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: var(--bg-mantle);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.method-select {
  padding: 6px 8px;
  border-radius: var(--radius);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  font-weight: 700;
  background: var(--bg-surface0);
  border: 1px solid var(--border);
  cursor: pointer;
  flex-shrink: 0;
  min-width: 90px;
}

.url-wrapper { flex: 1; position: relative; }

.url-input {
  width: 100%;
  padding: 7px 12px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  font-size: var(--font-size-base);
  background: var(--input-bg);
}

.url-input:focus { border-color: var(--border-focus); }

.var-hints {
  position: absolute;
  right: 8px; top: 50%;
  transform: translateY(-50%);
  display: flex; gap: 4px;
}

.var-chip {
  font-size: var(--font-size-xs);
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--bg-overlay0);
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.var-chip.resolved { background: var(--accent-green); color: var(--bg-base); opacity: 0.8; }

.send-btn {
  padding: 7px 20px;
  border: none;
  border-radius: var(--radius);
  background: var(--send-btn-bg);
  color: var(--send-btn-text);
  font-weight: 700;
  font-size: var(--font-size-base);
  cursor: pointer;
  flex-shrink: 0;
  transition: all var(--transition);
  display: flex; align-items: center; gap: 8px;
}

.send-btn:hover:not(:disabled) { background: var(--send-btn-hover); }
.send-btn:disabled { opacity: 0.6; cursor: not-allowed; }

.cancel-btn { flex-shrink: 0; }
</style>
