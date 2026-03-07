import { ipcMain, dialog } from 'electron'
import { StorageEngine, getApihiveDir } from '@apihive/storage'
import { join } from 'path'
import { promises as fs } from 'fs'

const engine = new StorageEngine()

export function register(): void {
  ipcMain.handle('storage:init', async () => {
    await engine.init()
    return { success: true, data: null }
  })

  ipcMain.handle('file:read', async (_e, { path }: { path: string }) => {
    try {
      const data = await engine.readRaw(path)
      return { success: true, data }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:write', async (_e, { path, content }: { path: string; content: string }) => {
    try {
      await engine.writeRaw(path, content)
      return { success: true, data: null }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:delete', async (_e, { path }: { path: string }) => {
    try {
      await engine.delete(path)
      return { success: true, data: null }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:list', async (_e, { dir }: { dir: string }) => {
    try {
      const files = await engine.list(dir)
      return { success: true, data: { files } }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:exists', async (_e, { path }: { path: string }) => {
    try {
      const exists = await engine.exists(path)
      return { success: true, data: { exists } }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:showDialog', async (_e, opts: { type: 'open' | 'save'; filters?: Electron.FileFilter[] }) => {
    try {
      if (opts.type === 'open') {
        const result = await dialog.showOpenDialog({ filters: opts.filters ?? [], properties: ['openFile'] })
        return { success: true, data: { filePath: result.filePaths[0] } }
      } else {
        const result = await dialog.showSaveDialog({ filters: opts.filters ?? [] })
        return { success: true, data: { filePath: result.filePath } }
      }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:readAbsolute', async (_e, { path }: { path: string }) => {
    try {
      const content = await fs.readFile(path, 'utf-8')
      return { success: true, data: content }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('file:getApihiveDir', async () => {
    return { success: true, data: getApihiveDir() }
  })
}
