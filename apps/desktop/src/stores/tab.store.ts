import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { RequestTab, RequestConfig, ResponseData, TestResult, HttpMethod } from '@apihive/core'
import { generateId } from '@apihive/core'

function defaultRequest(id?: string): RequestConfig {
  return {
    id: id ?? generateId('req'),
    method: 'GET',
    url: '',
    headers: [], params: [],
    auth: { type: 'noauth' },
    body: null,
    preRequestScript: '',
    tests: '',
    timeout: 30000,
    followRedirects: true,
    verifySsl: true,
  }
}

function defaultTab(opts: Partial<RequestTab> = {}): RequestTab {
  const id = generateId('tab')
  return {
    id,
    title: 'New Request',
    method: 'GET',
    url: '',
    requestConfig: defaultRequest(),
    response: null,
    testResults: [],
    isLoading: false,
    isSaved: false,
    isDirty: false,
    ...opts,
  }
}

export const useTabStore = defineStore('tab', () => {
  const tabs = ref<RequestTab[]>([defaultTab()])
  const activeTabId = ref<string>(tabs.value[0].id)

  const activeTab = () => tabs.value.find(t => t.id === activeTabId.value) ?? null

  function openRequest(config: RequestConfig, opts: { title?: string; collectionId?: string; requestId?: string } = {}): void {
    const existing = tabs.value.find(t => t.requestId === opts.requestId && opts.requestId)
    if (existing) { activeTabId.value = existing.id; return }
    const tab = defaultTab({
      title: opts.title ?? (config.url || 'New Request'),
      method: config.method,
      url: config.url,
      requestConfig: config,
      isSaved: !!opts.requestId,
      collectionId: opts.collectionId,
      requestId: opts.requestId,
    })
    tabs.value.push(tab)
    activeTabId.value = tab.id
  }

  function newTab(): void {
    const tab = defaultTab()
    tabs.value.push(tab)
    activeTabId.value = tab.id
  }

  function closeTab(id: string): void {
    const idx = tabs.value.findIndex(t => t.id === id)
    if (idx < 0) return
    tabs.value.splice(idx, 1)
    if (tabs.value.length === 0) {
      const t = defaultTab()
      tabs.value.push(t)
      activeTabId.value = t.id
    } else if (activeTabId.value === id) {
      activeTabId.value = tabs.value[Math.max(0, idx - 1)].id
    }
  }

  function updateTabState(id: string, updates: Partial<RequestTab>): void {
    const tab = tabs.value.find(t => t.id === id)
    if (tab) Object.assign(tab, updates)
  }

  function setResponse(id: string, response: ResponseData | null, testResults: TestResult[] = []): void {
    updateTabState(id, { response, testResults, isLoading: false })
  }

  function setLoading(id: string, loading: boolean): void {
    updateTabState(id, { isLoading: loading })
  }

  function updateUrl(id: string, url: string, method?: HttpMethod): void {
    const tab = tabs.value.find(t => t.id === id)
    if (!tab) return
    tab.url = url
    tab.requestConfig.url = url
    if (method) { tab.method = method; tab.requestConfig.method = method }
    tab.isDirty = true
    if (url) tab.title = url.replace(/^https?:\/\//, '').slice(0, 40)
  }

  return { tabs, activeTabId, activeTab, openRequest, newTab, closeTab, updateTabState, setResponse, setLoading, updateUrl }
})
