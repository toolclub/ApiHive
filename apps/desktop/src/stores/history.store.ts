import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { HistoryRecord } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export const useHistoryStore = defineStore('history', () => {
  const records = ref<HistoryRecord[]>([])

  const api = () => window.electronAPI?.file

  function monthKey(d = new Date()): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
  }

  async function loadRecent(limit = 100) {
    const f = api()
    if (!f) return
    try {
      const res = await f.list({ dir: 'history' })
      if (!res.success) return
      const files: string[] = (res as { success: true; data: { files: string[] } }).data.files.sort().reverse()
      const all: HistoryRecord[] = []
      for (const file of files) {
        const r = await f.read({ path: `history/${file}` })
        if (r.success && r.data) {
          try {
            const month = JSON.parse(r.data as string) as HistoryRecord[]
            all.push(...month)
          } catch {}
        }
        if (all.length >= limit) break
      }
      records.value = all.slice(0, limit)
    } catch {}
  }

  async function push(record: HistoryRecord) {
    records.value.unshift(record)
    if (records.value.length > 200) records.value = records.value.slice(0, 200)
    const f = api()
    if (!f) return
    const key = monthKey(new Date(record.timestamp))
    const res = await f.read({ path: `history/${key}.json` })
    let existing: HistoryRecord[] = []
    if (res.success && res.data) {
      try { existing = JSON.parse(res.data as string) } catch {}
    }
    existing.unshift(record)
    existing = existing.slice(0, 500)
    await f.write({ path: `history/${key}.json`, content: JSON.stringify(existing, null, 2) })
  }

  async function clear() {
    records.value = []
    const f = api()
    if (!f) return
    const res = await f.list({ dir: 'history' })
    if (res.success) {
      const files: string[] = (res as { success: true; data: { files: string[] } }).data.files
      for (const file of files) await f.delete({ path: `history/${file}` })
    }
  }

  function search(query: string): HistoryRecord[] {
    const q = query.toLowerCase()
    return records.value.filter(r => r.url.toLowerCase().includes(q) || r.method.toLowerCase().includes(q))
  }

  return { records, loadRecent, push, clear, search }
})
