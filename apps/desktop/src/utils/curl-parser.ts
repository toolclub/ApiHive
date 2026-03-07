import type { RequestConfig, HttpMethod } from '@apihive/core'
import { generateId } from '@apihive/core'

export function parseCurl(curl: string): RequestConfig | null {
  try {
    const lines = curl.replace(/\\n/g, ' ').replace(/\s+/g, ' ').trim()
    const config: RequestConfig = {
      id: generateId('req'), method: 'GET', url: '',
      headers: [], params: [], auth: { type: 'noauth' }, body: null,
    }
    const urlMatch = lines.match(/curl\s+(?:(-X\s+\w+)\s+)?['"]?([^'">\s]+)['"]?/i)
    if (!urlMatch) return null
    config.url = urlMatch[2]
    const methodMatch = lines.match(/-X\s+([A-Z]+)/i)
    if (methodMatch) config.method = methodMatch[1].toUpperCase() as HttpMethod
    const headerMatches = lines.matchAll(/-H\s+['"]([^'"]+)['"]/g)
    for (const m of headerMatches) {
      const [key, ...rest] = m[1].split(':')
      config.headers.push({ id: generateId(), key: key.trim(), value: rest.join(':').trim(), enabled: true })
    }
    const dataMatch = lines.match(/(?:--data|-d)\s+['"]([^'"]*)['"]/i)
    if (dataMatch) {
      config.body = { mode: 'raw', raw: dataMatch[1], options: { raw: { language: 'json' } } }
      if (!methodMatch) config.method = 'POST'
    }
    return config
  } catch { return null }
}

export function toCurl(config: RequestConfig, interpolate: (s: string) => string = s => s): string {
  let cmd = `curl -X ${config.method}`
  const url = interpolate(config.url)
  if (config.params.filter(p => p.enabled && p.key).length > 0) {
    const qs = config.params.filter(p => p.enabled && p.key).map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&')
    cmd += ` '${url}${url.includes('?') ? '&' : '?'}${qs}'`
  } else { cmd += ` '${url}'` }
  for (const h of config.headers.filter(h => h.enabled && h.key)) {
    cmd += ` \\n  -H '${h.key}: ${h.value}'`
  }
  if (config.body?.raw) cmd += ` \\n  -d '${config.body.raw.replace(/'/g, "'\''")}'`
  return cmd
}
