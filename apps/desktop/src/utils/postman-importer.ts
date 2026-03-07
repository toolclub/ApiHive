import type { Collection, CollectionItem, RequestConfig, HttpMethod, KeyValuePair } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export function importPostmanCollection(data: unknown): Collection {
  const raw = data as Record<string, unknown>
  const info = (raw.info ?? {}) as Record<string, unknown>
  const col: Collection = {
    id: generateId('col'),
    name: (info.name as string) || 'Imported',
    description: (info.description as string) || '',
    version: '1.0.0',
    variables: [], items: [],
    createdAt: nowISO(), updatedAt: nowISO(),
  }
  if (Array.isArray(raw.item)) col.items = convertItems(raw.item)
  return col
}

function convertItems(items: unknown[]): CollectionItem[] {
  return items.map(rawItem => {
    const item = rawItem as Record<string, unknown>
    if (Array.isArray(item.item)) {
      return {
        id: generateId('folder'), type: 'folder' as const,
        name: (item.name as string) || 'Folder',
        items: convertItems(item.item),
      }
    }
    return { id: generateId('req'), type: 'request' as const, name: (item.name as string) || 'Request', request: convertRequest(item.request as Record<string, unknown>) }
  })
}

function convertRequest(req: Record<string, unknown> = {}): RequestConfig {
  const method = ((req.method as string) || 'GET').toUpperCase() as HttpMethod
  let url = ''
  if (typeof req.url === 'string') url = req.url
  else if (req.url && typeof req.url === 'object') url = ((req.url as Record<string, unknown>).raw as string) || ''
  const headers: KeyValuePair[] = []
  if (Array.isArray(req.header)) {
    for (const h of req.header) {
      const hh = h as Record<string, unknown>
      headers.push({ id: generateId(), key: (hh.key as string) || '', value: (hh.value as string) || '', enabled: !(hh.disabled as boolean) })
    }
  }
  let body = null
  if (req.body && typeof req.body === 'object') {
    const b = req.body as Record<string, unknown>
    if (b.mode === 'raw') body = { mode: 'raw' as const, raw: (b.raw as string) || '' }
  }
  return { id: generateId('req'), method, url, headers, params: [], auth: { type: 'noauth' }, body }
}
