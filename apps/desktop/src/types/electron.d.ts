import type { RequestConfig, ResponseData } from '@apihive/core'

interface ElectronFileAPI {
  read: (args: { path: string }) => Promise<{ success: boolean; data?: string; error?: string }>
  write: (args: { path: string; content: string }) => Promise<{ success: boolean; error?: string }>
  delete: (args: { path: string }) => Promise<{ success: boolean; error?: string }>
  list: (args: { dir: string }) => Promise<{ success: boolean; data?: string[]; error?: string }>
  exists: (args: { path: string }) => Promise<{ success: boolean; data?: boolean; error?: string }>
  showDialog: (args: { type: 'open' | 'save'; filters?: { name: string; extensions: string[] }[] }) => Promise<{ success: boolean; data?: string; error?: string }>
  readAbsolute: (args: { path: string }) => Promise<{ success: boolean; data?: string; error?: string }>
  getApihiveDir: () => Promise<{ success: boolean; data?: string; error?: string }>
}

interface ElectronHttpAPI {
  send: (config: RequestConfig) => Promise<{ success: boolean; data?: ResponseData; error?: string }>
  cancel: (args: { requestId: string }) => Promise<void>
  getCookies: (args: { url: string }) => Promise<{ success: boolean; data?: unknown[] }>
  clearCookies: (args?: { url?: string }) => Promise<void>
}

interface ElectronPluginAPI {
  load: (args: { pluginDir: string }) => Promise<{ success: boolean; error?: string }>
  unload: (args: { pluginId: string }) => Promise<void>
  list: () => Promise<{ success: boolean; data?: unknown[] }>
  getManifest: (args: { pluginId: string }) => Promise<{ success: boolean; data?: unknown }>
}

interface ElectronSystemAPI {
  getInfo: () => Promise<{ success: boolean; data?: { platform: string; version: string; arch: string } }>
  openExternal: (args: { url: string }) => Promise<void>
  showItemInFolder: (args: { path: string }) => Promise<void>
}

interface ElectronStorageAPI {
  init: () => Promise<{ success: boolean; error?: string }>
}

interface ElectronAPI {
  file: ElectronFileAPI
  http: ElectronHttpAPI
  plugin: ElectronPluginAPI
  system: ElectronSystemAPI
  storage: ElectronStorageAPI
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}
