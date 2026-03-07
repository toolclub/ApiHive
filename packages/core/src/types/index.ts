export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS'
export type AuthType = 'noauth' | 'bearer' | 'basic' | 'oauth2' | 'apikey' | 'jwt'
export type BodyMode = 'raw' | 'form-data' | 'urlencoded' | 'binary' | 'graphql'
export type RawLanguage = 'json' | 'xml' | 'html' | 'text' | 'javascript'
export type AiProvider = 'ollama' | 'openai' | 'anthropic' | 'groq' | 'custom'
export type Theme = 'dark' | 'light' | 'system'
export type Language = 'zh-CN' | 'en-US'

export interface KeyValuePair {
  id: string
  key: string
  value: string
  enabled: boolean
  description?: string
}

export interface OAuth2Config {
  grantType: 'authorization_code' | 'client_credentials' | 'password' | 'implicit'
  authUrl?: string; tokenUrl?: string; clientId?: string; clientSecret?: string
  scope?: string; state?: string; redirectUri?: string
  accessToken?: string; refreshToken?: string
}

export interface AuthConfig {
  type: AuthType
  bearer?: { token: string }
  basic?: { username: string; password: string }
  oauth2?: OAuth2Config
  apikey?: { key: string; value: string; in: 'header' | 'query' }
  jwt?: { secret: string; algorithm: string; payload: string }
}

export interface RequestBody {
  mode: BodyMode
  raw?: string
  options?: { raw: { language: RawLanguage } }
  formData?: KeyValuePair[]
  urlencoded?: KeyValuePair[]
  binary?: string
  graphql?: { query: string; variables: string }
}

export interface RequestConfig {
  id: string
  method: HttpMethod
  url: string
  headers: KeyValuePair[]
  params: KeyValuePair[]
  auth: AuthConfig
  body: RequestBody | null
  preRequestScript?: string
  tests?: string
  timeout?: number
  followRedirects?: boolean
  verifySsl?: boolean
}

export interface ResponseTimings {
  dns: number; connect: number; tls: number; firstByte: number; download: number
}

export interface ResponseData {
  status: number; statusText: string
  headers: Record<string, string>
  body: string; size: number; time: number
  timings: ResponseTimings; requestId?: string
}

export interface TestResult { name: string; passed: boolean; error?: string }

export interface CollectionVariable { key: string; value: string; enabled: boolean }

export interface ResponseExample { id: string; name: string; response: ResponseData }

export interface CollectionRequest {
  id: string; type: 'request'; name: string
  request: RequestConfig; examples?: ResponseExample[]; description?: string
}

export interface CollectionFolder {
  id: string; type: 'folder'; name: string
  description?: string; auth?: AuthConfig
  items: (CollectionFolder | CollectionRequest)[]
}

export type CollectionItem = CollectionFolder | CollectionRequest

export interface Collection {
  id: string; name: string; description?: string; version: string
  auth?: AuthConfig; variables: CollectionVariable[]
  items: CollectionItem[]; createdAt: string; updatedAt: string
}

export interface CollectionMeta {
  id: string; name: string; description?: string; createdAt: string; updatedAt: string
}

export interface EnvironmentVariable {
  id: string; key: string; value: string; initialValue: string
  enabled: boolean; type: 'default' | 'secret'
}

export interface Environment {
  id: string; name: string; color?: string; isActive: boolean
  variables: EnvironmentVariable[]; createdAt: string; updatedAt: string
}

export interface HistoryRecord {
  id: string; method: HttpMethod; url: string; status: number
  size: number; time: number; timestamp: string
  request: RequestConfig; response: ResponseData
  testResults?: TestResult[]; collectionId?: string; requestName?: string
}

export interface ProxyConfig { enabled: boolean; host: string; port: number; username?: string; password?: string }
export interface RequestSettings { timeout: number; followRedirects: boolean; verifySsl: boolean; maxResponseSize: number; proxy: ProxyConfig }
export interface EditorSettings { fontSize: number; tabSize: number; wordWrap: boolean; minimap: boolean; lineNumbers: boolean }
export interface AiSettings { provider: AiProvider; apiKey: string; model: string; baseUrl?: string; temperature: number; maxTokens: number; mockMode: boolean }
export interface ShortcutSettings { sendRequest: string; newTab: string; closeTab: string; saveRequest: string; searchRequests: string; toggleTheme: string; openSettings: string; importCollection: string }

export interface Settings {
  theme: Theme; language: Language
  request: RequestSettings; editor: EditorSettings
  ai: AiSettings; shortcuts: ShortcutSettings
}

export interface PluginManifest {
  id: string; name: string; version: string; description?: string
  author?: string; homepage?: string; apiVersion: string
  permissions: string[]; icon?: string
  ui?: { panel?: string; sidebar?: string; authConfig?: string }
}

export interface InstalledPlugin { manifest: PluginManifest; dir: string; enabled: boolean; installedAt: string }

export interface RequestTab {
  id: string; title: string; method: HttpMethod; url: string
  requestConfig: RequestConfig; response: ResponseData | null
  testResults: TestResult[]; isLoading: boolean; isSaved: boolean; isDirty: boolean
  collectionId?: string; requestId?: string
}

export interface MockRule {
  id: string; name: string; method: HttpMethod | '*'; path: string
  status: number; headers: KeyValuePair[]; body: string; delay?: number; enabled: boolean
}

export interface MockServer { port: number; running: boolean; rules: MockRule[] }

export type ImportFormat = 'postman-v2' | 'openapi-3' | 'swagger-2' | 'har' | 'curl'
export type ExportFormat = 'apihive' | 'openapi-3' | 'markdown' | 'curl'

export interface IpcSuccess<T = unknown> { success: true; data: T }
export interface IpcError { success: false; error: string; code?: string }
export type IpcResult<T = unknown> = IpcSuccess<T> | IpcError
