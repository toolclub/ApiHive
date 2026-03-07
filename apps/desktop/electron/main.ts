import { app, BrowserWindow, nativeTheme } from 'electron'
import { join } from 'path'
import { register as registerFile } from './ipc/file.ipc'
import { register as registerHttp } from './ipc/http.ipc'
import { register as registerPlugin } from './ipc/plugin.ipc'
import { register as registerSystem } from './ipc/system.ipc'
import { StorageEngine } from '@apihive/storage'

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#1e1e2e',
    titleBarStyle: 'hiddenInset',
    frame: process.platform !== 'darwin',
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

async function initStorage(): Promise<void> {
  const engine = new StorageEngine()
  await engine.init()
}

app.whenReady().then(async () => {
  // Init storage directories
  try { await initStorage() } catch (e) { console.error('Storage init failed:', e) }

  // Register IPC handlers
  registerFile()
  registerHttp()
  registerPlugin()
  registerSystem()

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason)
})
