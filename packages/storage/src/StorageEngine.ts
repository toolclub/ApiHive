import { promises as fs } from 'fs'
import { join, dirname } from 'path'
import os from 'os'

export function getApihiveDir(): string {
  return join(os.homedir(), '.apihive')
}

export class StorageEngine {
  private baseDir: string

  constructor(baseDir?: string) {
    this.baseDir = baseDir ?? getApihiveDir()
  }

  async init(): Promise<void> {
    const dirs = [
      '', 'collections', 'environments', 'history',
      'cookies', 'certificates', 'plugins', 'ai-cache',
    ]
    for (const d of dirs) {
      await fs.mkdir(join(this.baseDir, d), { recursive: true })
    }
  }

  resolvePath(p: string): string {
    return join(this.baseDir, p)
  }

  async read<T>(p: string): Promise<T | null> {
    try {
      const content = await fs.readFile(this.resolvePath(p), 'utf-8')
      return JSON.parse(content) as T
    } catch {
      return null
    }
  }

  async readRaw(p: string): Promise<string | null> {
    try {
      return await fs.readFile(this.resolvePath(p), 'utf-8')
    } catch {
      return null
    }
  }

  async write<T>(p: string, data: T): Promise<void> {
    const full = this.resolvePath(p)
    await fs.mkdir(dirname(full), { recursive: true })
    const tmp = full + '.tmp'
    await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf-8')
    await fs.rename(tmp, full)
  }

  async writeRaw(p: string, content: string): Promise<void> {
    const full = this.resolvePath(p)
    await fs.mkdir(dirname(full), { recursive: true })
    const tmp = full + '.tmp'
    await fs.writeFile(tmp, content, 'utf-8')
    await fs.rename(tmp, full)
  }

  async delete(p: string): Promise<void> {
    try { await fs.unlink(this.resolvePath(p)) } catch { /* ignore */ }
  }

  async list(dir: string): Promise<string[]> {
    try {
      const files = await fs.readdir(this.resolvePath(dir))
      return files.filter(f => f.endsWith('.json'))
    } catch {
      return []
    }
  }

  async exists(p: string): Promise<boolean> {
    try {
      await fs.access(this.resolvePath(p))
      return true
    } catch {
      return false
    }
  }
}
