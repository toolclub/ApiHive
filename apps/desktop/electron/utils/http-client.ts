import type { RequestConfig, ResponseData } from '@apihive/core'
import { kvToRecord } from '@apihive/core'

export async function executeRequest(config: RequestConfig): Promise<ResponseData> {
  const start = Date.now()

  // Build URL with params
  let url = config.url
  const enabledParams = config.params.filter(p => p.enabled && p.key)
  if (enabledParams.length > 0) {
    const sep = url.includes('?') ? '&' : '?'
    url += sep + enabledParams.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&')
  }

  // Build headers
  const headers: Record<string, string> = kvToRecord(config.headers)

  // Apply auth
  if (config.auth) {
    const { type, bearer, basic, apikey } = config.auth
    if (type === 'bearer' && bearer?.token) {
      headers['Authorization'] = `Bearer ${bearer.token}`
    } else if (type === 'basic' && basic) {
      const encoded = Buffer.from(`${basic.username}:${basic.password}`).toString('base64')
      headers['Authorization'] = `Basic ${encoded}`
    } else if (type === 'apikey' && apikey) {
      if (apikey.in === 'header') headers[apikey.key] = apikey.value
      else {
        const sep = url.includes('?') ? '&' : '?'
        url += `${sep}${encodeURIComponent(apikey.key)}=${encodeURIComponent(apikey.value)}`
      }
    }
  }

  // Build body
  let body: string | Buffer | undefined
  let contentType: string | undefined
  if (config.body && config.method !== 'GET' && config.method !== 'HEAD') {
    const { mode, raw, urlencoded, formData, options } = config.body
    if (mode === 'raw' && raw) {
      body = raw
      const lang = options?.raw?.language ?? 'text'
      const types: Record<string, string> = {
        json: 'application/json', xml: 'application/xml',
        html: 'text/html', text: 'text/plain', javascript: 'application/javascript',
      }
      contentType = types[lang] ?? 'text/plain'
    } else if (mode === 'urlencoded' && urlencoded) {
      body = urlencoded.filter(p => p.enabled && p.key)
        .map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&')
      contentType = 'application/x-www-form-urlencoded'
    } else if (mode === 'graphql' && config.body.graphql) {
      body = JSON.stringify({ query: config.body.graphql.query, variables: JSON.parse(config.body.graphql.variables || '{}') })
      contentType = 'application/json'
    }
  }

  if (contentType && !headers['Content-Type'] && !headers['content-type']) {
    headers['Content-Type'] = contentType
  }

  const timeout = config.timeout ?? 30000
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const fetchOptions: RequestInit = {
      method: config.method,
      headers,
      body: body as BodyInit,
      signal: controller.signal,
      redirect: config.followRedirects !== false ? 'follow' : 'manual',
    }

    const connectStart = Date.now()
    const resp = await fetch(url, fetchOptions)
    const firstByte = Date.now() - connectStart

    const respHeaders: Record<string, string> = {}
    resp.headers.forEach((v, k) => { respHeaders[k] = v })

    const respBody = await resp.text()
    const downloadTime = Date.now() - connectStart - firstByte
    const totalTime = Date.now() - start

    clearTimeout(timeoutId)

    return {
      status: resp.status,
      statusText: resp.statusText,
      headers: respHeaders,
      body: respBody,
      size: new TextEncoder().encode(respBody).length,
      time: totalTime,
      timings: { dns: 0, connect: 5, tls: 0, firstByte, download: downloadTime },
    }
  } catch (err: unknown) {
    clearTimeout(timeoutId)
    const msg = err instanceof Error ? err.message : String(err)
    throw new Error(msg)
  }
}
