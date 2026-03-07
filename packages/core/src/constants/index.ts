import type { Settings, HttpMethod, AuthType, AiProvider } from '../types/index'

export const HTTP_METHODS: HttpMethod[] = ['GET','POST','PUT','DELETE','PATCH','HEAD','OPTIONS']
export const AUTH_TYPES: AuthType[] = ['noauth','bearer','basic','oauth2','apikey','jwt']
export const AI_PROVIDERS: AiProvider[] = ['ollama','openai','anthropic','groq','custom']
export const STORAGE_VERSION = '1'

export const HTTP_METHOD_COLORS: Record<HttpMethod, string> = {
  GET: '#a6e3a1', POST: '#fab387', PUT: '#89b4fa',
  DELETE: '#f38ba8', PATCH: '#f9e2af', HEAD: '#cba6f7', OPTIONS: '#94e2d5',
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'dark', language: 'zh-CN',
  request: { timeout: 30000, followRedirects: true, verifySsl: true, maxResponseSize: 52428800, proxy: { enabled: false, host: '127.0.0.1', port: 8080 } },
  editor: { fontSize: 13, tabSize: 2, wordWrap: true, minimap: false, lineNumbers: true },
  ai: { provider: 'openai', apiKey: '', model: 'gpt-4o-mini', baseUrl: '', temperature: 0.3, maxTokens: 1024, mockMode: true },
  shortcuts: { sendRequest: 'ctrl+enter', newTab: 'ctrl+t', closeTab: 'ctrl+w', saveRequest: 'ctrl+s', searchRequests: 'ctrl+p', toggleTheme: 'ctrl+shift+t', openSettings: 'ctrl+,', importCollection: 'ctrl+i' },
}

export const STATUS_MESSAGES: Record<number, string> = {
  200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently',
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found',
  405: 'Method Not Allowed', 409: 'Conflict', 422: 'Unprocessable Entity',
  429: 'Too Many Requests', 500: 'Internal Server Error',
  502: 'Bad Gateway', 503: 'Service Unavailable',
}
