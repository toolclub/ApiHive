import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RequestConfig, ResponseData } from '@apihive/core'
import { tryParseJson } from '@apihive/core'
import { useSettingsStore } from './settings.store'

export const useAiStore = defineStore('ai', () => {
  const isGenerating = ref(false)
  const cache = ref<Record<string, string>>({})

  function buildMockTests(request: RequestConfig, response: ResponseData): string {
    const json = tryParseJson(response.body)
    const lines: string[] = []
    lines.push(`// AI Generated Tests`)
    lines.push(`pm.test("Status code is ${response.status}", function() {`)
    lines.push(`  pm.response.to.have.status(${response.status});`)
    lines.push(`});`)
    lines.push(``)
    lines.push(`pm.test("Response time is acceptable", function() {`)
    lines.push(`  pm.expect(pm.response.responseTime).to.be.below(5000);`)
    lines.push(`});`)
    if (json && typeof json === 'object' && json !== null) {
      lines.push(``)
      lines.push(`pm.test("Response is valid JSON", function() {`)
      lines.push(`  pm.response.to.be.json;`)
      lines.push(`});`)
      const keys = Object.keys(json as object).slice(0, 5)
      if (keys.length > 0) {
        lines.push(``)
        lines.push(`pm.test("Response has expected fields", function() {`)
        lines.push(`  const json = pm.response.json();`)
        for (const k of keys) {
          lines.push(`  pm.expect(json).to.have.property("${k}");`)
        }
        lines.push(`});`)
      }
    }
    if (response.status >= 200 && response.status < 300) {
      lines.push(``)
      lines.push(`pm.test("Successful response", function() {`)
      lines.push(`  pm.response.to.be.success;`)
      lines.push(`});`)
    }
    return lines.join('\n')
  }

  async function generateTests(request: RequestConfig, response: ResponseData): Promise<string> {
    const settingsStore = useSettingsStore()
    const { ai } = settingsStore.settings

    isGenerating.value = true

    try {
      // Use mock mode if no API key or mock mode explicitly enabled
      if (!ai.apiKey || ai.mockMode) {
        await new Promise(r => setTimeout(r, 800)) // Simulate thinking
        return buildMockTests(request, response)
      }

      // Try real AI service
      const prompt = `You are an API testing expert. Generate Postman-compatible test assertions (pm.* API) for this HTTP response.

Request: ${request.method} ${request.url}
Response Status: ${response.status} ${response.statusText}
Response Body (first 2000 chars): ${response.body.slice(0, 2000)}

Generate 5-10 specific test assertions. Use pm.test(), pm.expect(), pm.response. Return ONLY the JavaScript code, no markdown.`

      let apiUrl = 'https://api.openai.com/v1/chat/completions'
      let model = ai.model || 'gpt-4o-mini'
      const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${ai.apiKey}` }

      if (ai.provider === 'anthropic') {
        apiUrl = 'https://api.anthropic.com/v1/messages'
        headers['anthropic-version'] = '2023-06-01'
        headers['x-api-key'] = ai.apiKey
        delete headers['Authorization']
        model = ai.model || 'claude-haiku-4-5-20251001'
      } else if (ai.provider === 'ollama') {
        apiUrl = `${ai.baseUrl || 'http://localhost:11434'}/api/generate`
      } else if (ai.provider === 'groq') {
        apiUrl = 'https://api.groq.com/openai/v1/chat/completions'
      } else if (ai.provider === 'custom' && ai.baseUrl) {
        apiUrl = `${ai.baseUrl}/chat/completions`
      }

      const body = ai.provider === 'anthropic'
        ? JSON.stringify({ model, max_tokens: ai.maxTokens, messages: [{ role: 'user', content: prompt }] })
        : JSON.stringify({ model, temperature: ai.temperature, max_tokens: ai.maxTokens, messages: [{ role: 'user', content: prompt }] })

      const resp = await fetch(apiUrl, { method: 'POST', headers, body })
      if (!resp.ok) throw new Error(`AI API error: ${resp.status}`)
      const data = await resp.json() as Record<string, unknown>

      let text = ''
      if (ai.provider === 'anthropic') {
        const content = data.content as Array<{ type: string; text: string }>
        text = content?.[0]?.text ?? ''
      } else {
        const choices = data.choices as Array<{ message: { content: string } }>
        text = choices?.[0]?.message?.content ?? ''
      }

      return text || buildMockTests(request, response)
    } catch (err) {
      console.error('AI generation failed, using mock:', err)
      return buildMockTests(request, response)
    } finally {
      isGenerating.value = false
    }
  }

  return { isGenerating, cache, generateTests }
})
