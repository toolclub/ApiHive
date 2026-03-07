import type { PluginContext, PluginStorage, PluginUi, PluginRequest, PluginResponse, PluginVariables } from './types'
import type { RequestConfig, ResponseData } from '@apihive/core'

export function createPluginContext(opts: {
  storage: PluginStorage
  ui: PluginUi
  getRequest: () => RequestConfig | null
  getResponse: () => ResponseData | null
  getVariables: () => Record<string, string>
  setVariable: (key: string, value: string) => void
}): PluginContext {
  const request: PluginRequest = {
    getCurrent: () => opts.getRequest(),
    getHeaders: () => {
      const req = opts.getRequest()
      if (!req) return {}
      const h: Record<string, string> = {}
      for (const p of req.headers) { if (p.enabled && p.key) h[p.key] = p.value }
      return h
    },
    getBody: () => opts.getRequest()?.body?.raw ?? null,
  }

  const response: PluginResponse = {
    getCurrent: () => opts.getResponse(),
    getBody: () => opts.getResponse()?.body ?? null,
    getHeaders: () => opts.getResponse()?.headers ?? {},
    getStatus: () => opts.getResponse()?.status ?? null,
  }

  const variables: PluginVariables = {
    get: (key) => opts.getVariables()[key],
    set: opts.setVariable,
    getAll: opts.getVariables,
  }

  return { storage: opts.storage, ui: opts.ui, request, response, variables }
}
