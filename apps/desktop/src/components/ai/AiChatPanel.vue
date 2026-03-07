<template>
  <div class="ai-chat-panel">
    <div class="acp-header">
      <span>AI Assistant</span>
      <button class="btn btn-ghost btn-sm" @click="emit('close')">×</button>
    </div>
    <div class="acp-messages" ref="messagesEl">
      <div v-for="(msg, i) in messages" :key="i" class="acp-message" :class="msg.role">
        <div class="acp-bubble">{{ msg.content }}</div>
      </div>
      <div v-if="loading" class="acp-message assistant">
        <div class="acp-bubble acp-typing">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
    <div class="acp-input-row">
      <input
        v-model="input"
        type="text"
        placeholder="Ask AI about this request..."
        class="acp-input"
        @keydown.enter="send"
      />
      <button class="btn btn-primary btn-sm" @click="send" :disabled="loading || !input.trim()">Send</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'

const emit = defineEmits<{ close: [] }>()

const input = ref('')
const loading = ref(false)
const messagesEl = ref<HTMLElement>()

const messages = ref<Array<{ role: 'user' | 'assistant'; content: string }>>([
  { role: 'assistant', content: 'Hi! I can help you analyze API responses, generate test cases, and debug issues. What do you need?' }
])

async function send() {
  const text = input.value.trim()
  if (!text || loading.value) return
  input.value = ''
  messages.value.push({ role: 'user', content: text })
  loading.value = true
  await nextTick()
  messagesEl.value?.scrollTo(0, messagesEl.value.scrollHeight)

  // Mock AI response
  await new Promise(r => setTimeout(r, 800))
  messages.value.push({
    role: 'assistant',
    content: getMockResponse(text)
  })
  loading.value = false
  await nextTick()
  messagesEl.value?.scrollTo(0, messagesEl.value.scrollHeight)
}

function getMockResponse(query: string): string {
  const q = query.toLowerCase()
  if (q.includes('test')) return 'I can generate tests for your endpoint. Try using the AI Test Generator in the Tests tab — it will analyze your response and create pm.test() assertions automatically.'
  if (q.includes('auth') || q.includes('token')) return 'For authentication, go to the Auth tab. ApiHive supports Bearer Token, Basic Auth, API Key, and OAuth 2.0.'
  if (q.includes('error') || q.includes('fail')) return 'Common causes of request failures: incorrect URL, missing auth headers, CORS issues, SSL certificate errors. Check the network tab for details.'
  if (q.includes('json')) return 'You can view formatted JSON in the response Body tab. Use the Pretty mode for a tree view, or Raw for the unformatted response.'
  return 'I\'m in mock mode since no API key is configured. Go to Settings → AI Assistant to add your API key for full AI capabilities.'
}
</script>

<style scoped>
.ai-chat-panel { display: flex; flex-direction: column; height: 100%; background: var(--bg-base); border-left: 1px solid var(--border); }
.acp-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-bottom: 1px solid var(--border); font-size: 13px; font-weight: 600; }
.acp-messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.acp-message { display: flex; }
.acp-message.user { justify-content: flex-end; }
.acp-bubble { max-width: 80%; padding: 8px 12px; border-radius: 12px; font-size: 12px; line-height: 1.5; }
.acp-message.user .acp-bubble { background: var(--accent-blue); color: white; border-bottom-right-radius: 4px; }
.acp-message.assistant .acp-bubble { background: var(--bg-mantle); border: 1px solid var(--border); border-bottom-left-radius: 4px; }
.acp-typing { display: flex; gap: 4px; align-items: center; padding: 12px; }
.acp-typing span { width: 6px; height: 6px; border-radius: 50%; background: var(--text-muted); animation: typing 1.2s infinite; }
.acp-typing span:nth-child(2) { animation-delay: 0.2s; }
.acp-typing span:nth-child(3) { animation-delay: 0.4s; }
@keyframes typing { 0%, 100% { opacity: 0.3; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1); } }
.acp-input-row { display: flex; gap: 6px; padding: 10px 12px; border-top: 1px solid var(--border); }
.acp-input { flex: 1; padding: 7px 10px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-size: 12px; }
</style>
