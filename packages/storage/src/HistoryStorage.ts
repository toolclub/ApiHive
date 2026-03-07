import type { HistoryRecord } from '@apihive/core'
import { StorageEngine } from './StorageEngine'

export class HistoryStorage {
  constructor(private engine: StorageEngine) {}

  private monthKey(date = new Date()): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
  }

  async loadMonth(month?: string): Promise<HistoryRecord[]> {
    const key = month ?? this.monthKey()
    const data = await this.engine.read<HistoryRecord[]>(`history/${key}.json`)
    return data ?? []
  }

  async push(record: HistoryRecord): Promise<void> {
    const key = this.monthKey(new Date(record.timestamp))
    const records = await this.loadMonth(key)
    records.unshift(record)
    const trimmed = records.slice(0, 500)
    await this.engine.write(`history/${key}.json`, trimmed)
  }

  async loadRecent(limit = 100): Promise<HistoryRecord[]> {
    const files = await this.engine.list('history')
    const sorted = files.sort().reverse()
    const results: HistoryRecord[] = []
    for (const f of sorted) {
      const month = f.replace('.json', '')
      const records = await this.loadMonth(month)
      results.push(...records)
      if (results.length >= limit) break
    }
    return results.slice(0, limit)
  }

  async clear(): Promise<void> {
    const files = await this.engine.list('history')
    for (const f of files) {
      await this.engine.delete(`history/${f}`)
    }
  }

  async search(query: string): Promise<HistoryRecord[]> {
    const all = await this.loadRecent(200)
    const q = query.toLowerCase()
    return all.filter(r => r.url.toLowerCase().includes(q) || r.method.toLowerCase().includes(q))
  }
}
