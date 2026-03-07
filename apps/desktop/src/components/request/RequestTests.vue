<template>
  <div class="request-tests">
    <div class="tests-toolbar">
      <span class="tests-hint">Write test assertions using the <code>pm.*</code> API</span>
      <button class="btn btn-sm btn-ghost ai-btn" @click="generateTests" :disabled="aiStore.isGenerating || !hasResponse">
        <span v-if="aiStore.isGenerating" class="spinner"></span>
        <span v-else>✨ AI Generate</span>
      </button>
    </div>
    <MonacoEditor :model-value="modelValue || ''" @update:model-value="$emit('update:modelValue', $event)" language="javascript" height="calc(100% - 48px)" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MonacoEditor from '../common/MonacoEditor.vue'
import { useAiStore } from '../../stores/ai.store'
import { useTabStore } from '../../stores/tab.store'

const props = defineProps<{ modelValue?: string; tabId: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const aiStore = useAiStore()
const tabStore = useTabStore()

const hasResponse = computed(() => {
  const tab = tabStore.tabs.find(t => t.id === props.tabId)
  return !!tab?.response
})

async function generateTests() {
  const tab = tabStore.tabs.find(t => t.id === props.tabId)
  if (!tab?.response) return
  const code = await aiStore.generateTests(tab.requestConfig, tab.response)
  emit('update:modelValue', code)
}
</script>

<style scoped>
.request-tests { display: flex; flex-direction: column; height: 100%; }
.tests-toolbar { display: flex; align-items: center; justify-content: space-between; padding: 6px 12px; background: var(--bg-mantle); border-bottom: 1px solid var(--border); flex-shrink: 0; }
.tests-hint { font-size: var(--font-size-xs); color: var(--text-muted); }
.tests-hint code { background: var(--bg-surface0); padding: 1px 4px; border-radius: 3px; font-family: var(--font-mono); }
.ai-btn { color: var(--accent); border-color: var(--accent); }
.ai-btn:hover { background: var(--accent); color: var(--bg-base); }
</style>
