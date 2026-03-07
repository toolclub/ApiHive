import type { PluginInstance } from './types'
import type { RequestConfig, ResponseData } from '@apihive/core'

export async function runBeforeRequest(plugins: PluginInstance[], req: RequestConfig): Promise<RequestConfig> {
  let current = req
  for (const plugin of plugins) {
    if (plugin.onBeforeRequest) {
      current = await plugin.onBeforeRequest(current)
    }
  }
  return current
}

export async function runAfterResponse(plugins: PluginInstance[], res: ResponseData): Promise<ResponseData> {
  let current = res
  for (const plugin of plugins) {
    if (plugin.onAfterResponse) {
      current = await plugin.onAfterResponse(current)
    }
  }
  return current
}
