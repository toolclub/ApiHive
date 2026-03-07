import type { Collection, CollectionRequest, RequestConfig, HttpMethod } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export function importOpenApi(data: unknown): Collection {
  const spec = data as Record<string, unknown>
  const info = (spec.info ?? {}) as Record<string, unknown>
  const paths = (spec.paths ?? {}) as Record<string, Record<string, unknown>>
  const servers = spec.servers as Array<{ url: string }> | undefined
  const baseUrl = servers?.[0]?.url ?? ''
  const items: CollectionRequest[] = []
  for (const [path, methods] of Object.entries(paths)) {
    for (const [method, op] of Object.entries(methods)) {
      if (!['get','post','put','delete','patch','head','options'].includes(method)) continue
      const operation = op as Record<string, unknown>
      const req: RequestConfig = {
        id: generateId('req'),
        method: method.toUpperCase() as HttpMethod,
        url: `${baseUrl}${path}`, headers: [], params: [],
        auth: { type: 'noauth' }, body: null,
      }
      items.push({ id: generateId('req'), type: 'request', name: (operation.summary as string) || `${method.toUpperCase()} ${path}`, request: req })
    }
  }
  return {
    id: generateId('col'), name: (info.title as string) || 'Imported API',
    description: (info.description as string) || '', version: '1.0.0',
    variables: [], items,
    createdAt: nowISO(), updatedAt: nowISO(),
  }
}
