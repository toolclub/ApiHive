export function extractVariables(str: string): string[] {
  const matches = str.match(/\{\{([^}]+)\}\}/g) ?? []
  return matches.map(m => m.slice(2, -2).trim())
}

export function interpolateVariables(str: string, vars: Record<string, string>): string {
  return str.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
    const k = key.trim()
    return k in vars ? vars[k] : match
  })
}

export function buildQueryString(params: Array<{ key: string; value: string; enabled: boolean }>): string {
  const enabled = params.filter(p => p.enabled && p.key)
  if (enabled.length === 0) return ''
  return '?' + enabled.map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join('&')
}
