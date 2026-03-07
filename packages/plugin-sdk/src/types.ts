import type { RequestConfig, ResponseData, PluginManifest } from '@apihive/core'

export interface PluginStorage {
  get(key: string): Promise<unknown>
  set(key: string, value: unknown): Promise<void>
  delete(key: string): Promise<void>
}

export interface PluginUi {
  notify(message: string, type: 'info' | 'success' | 'warning' | 'error'): void
  openModal(component: string, props?: object): Promise<unknown>
}

export interface PluginRequest {
  getCurrent(): RequestConfig | null
  getHeaders(): Record<string, string>
  getBody(): string | null
}

export interface PluginResponse {
  getCurrent(): ResponseData | null
  getBody(): string | null
  getHeaders(): Record<string, string>
  getStatus(): number | null
}

export interface PluginVariables {
  get(key: string): string | undefined
  set(key: string, value: string): void
  getAll(): Record<string, string>
}

export interface PluginContext {
  storage: PluginStorage
  ui: PluginUi
  request: PluginRequest
  response: PluginResponse
  variables: PluginVariables
}

export type PluginFactory = (context: PluginContext) => PluginInstance

export interface PluginInstance {
  onActivate?(): void | Promise<void>
  onDeactivate?(): void | Promise<void>
  onInstall?(): void | Promise<void>
  onUninstall?(): void | Promise<void>
  onBeforeRequest?(req: RequestConfig): RequestConfig | Promise<RequestConfig>
  onAfterResponse?(res: ResponseData): ResponseData | Promise<ResponseData>
}

export interface LoadedPlugin {
  manifest: PluginManifest
  instance: PluginInstance
  dir: string
}
