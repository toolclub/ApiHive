import { ipcMain, shell, app } from 'electron'

export function register(): void {
  ipcMain.handle('system:getInfo', async () => {
    return {
      success: true,
      data: {
        version: app.getVersion(),
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.versions.node,
        electronVersion: process.versions.electron,
      },
    }
  })

  ipcMain.handle('system:openExternal', async (_e, { url }: { url: string }) => {
    try {
      await shell.openExternal(url)
      return { success: true, data: null }
    } catch (err: unknown) {
      return { success: false, error: String(err) }
    }
  })

  ipcMain.handle('system:showItemInFolder', async (_e, { path }: { path: string }) => {
    shell.showItemInFolder(path)
    return { success: true, data: null }
  })
}
