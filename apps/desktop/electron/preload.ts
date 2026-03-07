import { contextBridge, ipcRenderer } from 'electron'

// Expose safe APIs to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  file: {
    read: (args: { path: string }) => ipcRenderer.invoke('file:read', args),
    write: (args: { path: string; content: string }) => ipcRenderer.invoke('file:write', args),
    delete: (args: { path: string }) => ipcRenderer.invoke('file:delete', args),
    list: (args: { dir: string }) => ipcRenderer.invoke('file:list', args),
    exists: (args: { path: string }) => ipcRenderer.invoke('file:exists', args),
    showDialog: (args: { type: 'open' | 'save'; filters?: Electron.FileFilter[] }) =>
      ipcRenderer.invoke('file:showDialog', args),
    readAbsolute: (args: { path: string }) => ipcRenderer.invoke('file:readAbsolute', args),
    getApihiveDir: () => ipcRenderer.invoke('file:getApihiveDir'),
  },
  http: {
    send: (config: unknown) => ipcRenderer.invoke('http:send', config),
    cancel: (args: { requestId: string }) => ipcRenderer.invoke('http:cancel', args),
    getCookies: (args: { url: string }) => ipcRenderer.invoke('http:getCookies', args),
    clearCookies: (args?: { url?: string }) => ipcRenderer.invoke('http:clearCookies', args),
  },
  plugin: {
    load: (args: { pluginDir: string }) => ipcRenderer.invoke('plugin:load', args),
    unload: (args: { pluginId: string }) => ipcRenderer.invoke('plugin:unload', args),
    list: () => ipcRenderer.invoke('plugin:list'),
    getManifest: (args: { pluginId: string }) => ipcRenderer.invoke('plugin:getManifest', args),
  },
  system: {
    getInfo: () => ipcRenderer.invoke('system:getInfo'),
    openExternal: (args: { url: string }) => ipcRenderer.invoke('system:openExternal', args),
    showItemInFolder: (args: { path: string }) => ipcRenderer.invoke('system:showItemInFolder', args),
  },
  storage: {
    init: () => ipcRenderer.invoke('storage:init'),
  },
})
