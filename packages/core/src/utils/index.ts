export function generateId(prefix = ''): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let r = ''
  for (let i = 0; i < 8; i++) r += chars[Math.floor(Math.random() * chars.length)]
  return prefix ? `${prefix}_${r}` : r
}

export function deepMerge<T extends object>(target: T, source: Partial<T>): T {
  const result = { ...target }
  for (const key of Object.keys(source) as (keyof T)[]) {
    const sv = source[key]; const tv = target[key]
    if (sv !== null && sv !== undefined && typeof sv === 'object' && !Array.isArray(sv) && typeof tv === 'object' && tv !== null && !Array.isArray(tv)) {
      result[key] = deepMerge(tv as object, sv as object) as T[keyof T]
    } else if (sv !== undefined) { result[key] = sv as T[keyof T] }
  }
  return result
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(2)} s`
}

export function sha256Sync(str: string): string {
  let hash = 5381
  for (let i = 0; i < str.length; i++) hash = ((hash << 5) + hash) ^ str.charCodeAt(i)
  return (hash >>> 0).toString(16).padStart(8, '0')
}

export function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number) {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay) }
}

export function kvToRecord(pairs: Array<{ key: string; value: string; enabled: boolean }>): Record<string, string> {
  const r: Record<string, string> = {}
  for (const p of pairs) { if (p.enabled && p.key) r[p.key] = p.value }
  return r
}

export function tryParseJson(str: string): unknown {
  try { return JSON.parse(str) } catch { return null }
}

export function isValidJson(str: string): boolean {
  try { JSON.parse(str); return true } catch { return false }
}

export function prettyJson(str: string): string {
  try { return JSON.stringify(JSON.parse(str), null, 2) } catch { return str }
}

export function getStatusColor(status: number): string {
  if (status >= 200 && status < 300) return '#a6e3a1'
  if (status >= 300 && status < 400) return '#89b4fa'
  if (status >= 400) return '#f38ba8'
  return '#cdd6f4'
}

export function getMethodColor(method: string): string {
  const colors: Record<string, string> = {
    GET: '#a6e3a1', POST: '#fab387', PUT: '#89b4fa',
    DELETE: '#f38ba8', PATCH: '#f9e2af', HEAD: '#cba6f7', OPTIONS: '#94e2d5',
  }
  return colors[method.toUpperCase()] ?? '#cdd6f4'
}

export function nowISO(): string { return new Date().toISOString() }

export function formatDate(iso: string): string {
  try { return new Date(iso).toLocaleString() } catch { return iso }
}
