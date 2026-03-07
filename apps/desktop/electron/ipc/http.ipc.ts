import { ipcMain } from 'electron'
import { executeRequest } from '../utils/http-client'
import type { RequestConfig } from '@apihive/core'

const pendingRequests = new Map<string, AbortController>()

export function register(): void {
  ipcMain.handle('http:send', async (_e, config: RequestConfig) => {
    try {
      const response = await executeRequest(config)
      return { success: true, data: response }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      return { success: false, error: msg }
    }
  })

  ipcMain.handle('http:cancel', async (_e, { requestId }: { requestId: string }) => {
    const ctrl = pendingRequests.get(requestId)
    if (ctrl) { ctrl.abort(); pendingRequests.delete(requestId) }
    return { success: true, data: null }
  })

  ipcMain.handle('http:getCookies', async () => {
    return { success: true, data: { cookies: [] } }
  })

  ipcMain.handle('http:clearCookies', async () => {
    return { success: true, data: null }
  })
}
