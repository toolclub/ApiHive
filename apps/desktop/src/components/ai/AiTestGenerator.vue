<template>
  <div class="ai-gen">
    <div class="ai-status">
      <span class="ai-icon">✨</span>
      <span v-if="aiStore.isGenerating">Generating tests with AI...</span>
      <span v-else>AI Test Generator</span>
    </div>
    <p v-if="!hasResponse" class="ai-hint">Send a request first to generate tests.</p>
    <p v-else-if="!hasApiKey" class="ai-hint">
      Using mock AI mode. Add an API key in <a @click="$router.push('/settings')">Settings</a> for real AI generation.
    </p>
    <button class="btn btn-primary" @click="generate" :disabled="!hasResponse || aiStore.isGenerating">
      <span v-if="aiStore.isGenerating" class="spinner"></span>
      Generate Tests
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAiStore } from '../../stores/ai.store'
import { useTabStore } from '../../stores/tab.store'
import { useSettingsStore } from '../../stores/settings.store'

const props = defineProps<{ tabId: string }>()
const emit = defineEmits<{ generated: [code: string] }>()

const aiStore = useAiStore()
const tabStore = useTabStore()
const settingsStore = useSettingsStore()

const hasResponse = computed(() => !!tabStore.tabs.find(t => t.id === props.tabId)?.response)
const hasApiKey = computed(() => !!settingsStore.settings.ai.apiKey)

async function generate() {
  const tab = tabStore.tabs.find(t => t.id === props.tabId)
  if (!tab?.response) return
  const code = await aiStore.generateTests(tab.requestConfig, tab.response)
  emit('generated', code)
}
</script>

<style scoped>
.ai-gen { display: flex; flex-direction: column; gap: 8px; padding: 12px; }
.ai-status { display: flex; align-items: center; gap: 8px; font-weight: 600; }
.ai-icon { font-size: 18px; }
.ai-hint { font-size: var(--font-size-sm); color: var(--text-muted); }
.ai-hint a { cursor: pointer; color: var(--accent-blue); }
.ai-hint a:hover { text-decoration: underline; }
</style>
