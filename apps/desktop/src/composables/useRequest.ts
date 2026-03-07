import { useTabStore } from '../stores/tab.store'
import { useHistoryStore } from '../stores/history.store'
import { useVariables } from './useVariables'
import { useScriptRunner } from './useScriptRunner'
import type { RequestConfig, ResponseData, TestResult } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export function useRequest() {
  const tabStore = useTabStore()
  const historyStore = useHistoryStore()
  const { interpolate } = useVariables()
  const { runScript } = useScriptRunner()

  async function sendRequest(tabId: string): Promise<void> {
    const tab = tabStore.tabs.find(t => t.id === tabId)
    if (!tab) return

    tabStore.setLoading(tabId, true)

    try {
      // Clone and interpolate variables
      const config: RequestConfig = JSON.parse(JSON.stringify(tab.requestConfig))
      config.url = interpolate(config.url)
      config.headers = config.headers.map(h => ({ ...h, key: interpolate(h.key), value: interpolate(h.value) }))
      config.params = config.params.map(p => ({ ...p, key: interpolate(p.key), value: interpolate(p.value) }))
      if (config.body?.raw) config.body.raw = interpolate(config.body.raw)

      // Run pre-request script
      if (config.preRequestScript?.trim()) {
        await runScript(config.preRequestScript, { pm: buildPmContext(config) })
      }

      // Send request via Electron IPC or fetch
      let response: ResponseData
      if (window.electronAPI) {
        const result = await window.electronAPI.http.send(config) as { success: boolean; data?: ResponseData; error?: string }
        if (!result.success) throw new Error(result.error ?? 'Request failed')
        response = result.data!
      } else {
        response = await fallbackFetch(config)
      }

      // Run test script
      let testResults: TestResult[] = []
      if (config.tests?.trim()) {
        testResults = await runScript(config.tests, { pm: buildPmContext(config, response) }) as TestResult[]
      }

      tabStore.setResponse(tabId, response, testResults)

      // Save to history
      const record = {
        id: generateId('hist'),
        method: config.method, url: config.url,
        status: response.status, size: response.size, time: response.time,
        timestamp: nowISO(), request: config, response, testResults,
      }
      await historyStore.push(record)

    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      const errorResponse: ResponseData = {
        status: 0, statusText: 'Error', headers: {},
        body: msg, size: 0, time: 0,
        timings: { dns: 0, connect: 0, tls: 0, firstByte: 0, download: 0 },
      }
      tabStore.setResponse(tabId, errorResponse)
    }
  }

  function buildPmContext(config: RequestConfig, response?: ResponseData) {
    const tests: Array<{ name: string; passed: boolean; error?: string }> = []
    return {
      request: { method: config.method, url: config.url, headers: config.headers },
      response: response ? {
        to: {
          have: { status: (s: number) => { if (response.status !== s) throw new Error(`Expected ${s}, got ${response.status}`) } },
          be: {
            json: () => { try { JSON.parse(response.body) } catch { throw new Error('Not JSON') } },
            success: () => { if (response.status < 200 || response.status >= 300) throw new Error(`Not successful: ${response.status}`) },
          },
        },
        json: () => JSON.parse(response.body),
        code: response.status,
        status: response.status,
        headers: response.headers,
        body: response.body,
        responseTime: response.time,
      } : null,
      test: (name: string, fn: () => void) => {
        try { fn(); tests.push({ name, passed: true }) }
        catch (e: unknown) { tests.push({ name, passed: false, error: String(e) }) }
      },
      expect: (val: unknown) => ({
        to: {
          have: { property: (k: string) => { if (typeof val !== 'object' || val === null || !(k in val)) throw new Error(`Missing property: ${k}`) } },
          equal: (expected: unknown) => { if (val !== expected) throw new Error(`Expected ${expected}, got ${val}`) },
          be: { below: (n: number) => { if ((val as number) >= n) throw new Error(`Expected < ${n}, got ${val}`) } },
        },
      }),
      variables: { set: () => {}, get: () => '' },
      environment: { set: () => {}, get: () => '' },
      utils: { uuid: () => Math.random().toString(36).slice(2) },
      _tests: tests,
    }
  }

  async function fallbackFetch(config: RequestConfig): Promise<ResponseData> {
    const start = Date.now()
    let url = config.url
    const enabledParams = config.params.filter(p => p.enabled && p.key)
    if (enabledParams.length > 0) {
      const sep = url.includes('?') ? '&' : '?'
      url += sep + enabledParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&')
    }
    const headers: Record<string, string> = {}
    for (const h of config.headers) { if (h.enabled && h.key) headers[h.key] = h.value }
    if (config.auth?.type === 'bearer' && config.auth.bearer?.token) {
      headers['Authorization'] = `Bearer ${config.auth.bearer.token}`
    }
    let body: string | undefined
    if (config.body?.raw && config.method !== 'GET') body = config.body.raw
    const resp = await fetch(url, { method: config.method, headers, body })
    const text = await resp.text()
    const respHeaders: Record<string, string> = {}
    resp.headers.forEach((v, k) => { respHeaders[k] = v })
    return {
      status: resp.status, statusText: resp.statusText,
      headers: respHeaders, body: text,
      size: new TextEncoder().encode(text).length,
      time: Date.now() - start,
      timings: { dns: 0, connect: 0, tls: 0, firstByte: 0, download: 0 },
    }
  }

  return { sendRequest }
}
