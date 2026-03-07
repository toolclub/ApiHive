<template>
  <div class="settings-view">
    <div class="sv-header">
      <h2>Settings</h2>
    </div>
    <div class="sv-layout">
      <div class="sv-sidebar">
        <div
          v-for="section in sections"
          :key="section.id"
          class="sv-nav-item"
          :class="{ active: activeSection === section.id }"
          @click="activeSection = section.id"
        >
          <span class="sv-nav-icon">{{ section.icon }}</span>
          <span>{{ section.label }}</span>
        </div>
      </div>
      <div class="sv-content">
        <!-- General -->
        <div v-if="activeSection === 'general'" class="sv-section">
          <h3>General</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-label">
                <span>Theme</span>
                <span class="setting-desc">Application color theme</span>
              </div>
              <select v-model="settings.theme" class="form-select" @change="save">
                <option value="dark">Dark (Catppuccin Mocha)</option>
                <option value="light">Light (Catppuccin Latte)</option>
                <option value="system">System</option>
              </select>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Language</span>
                <span class="setting-desc">Interface language</span>
              </div>
              <select v-model="settings.language" class="form-select" @change="save">
                <option value="en-US">English</option>
                <option value="zh-CN">中文</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Request -->
        <div v-if="activeSection === 'request'" class="sv-section">
          <h3>Request</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-label">
                <span>Timeout (ms)</span>
                <span class="setting-desc">Default request timeout in milliseconds</span>
              </div>
              <input
                v-model.number="settings.request.timeout"
                type="number"
                min="1000"
                max="300000"
                class="form-input"
                @change="save"
              />
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Follow Redirects</span>
                <span class="setting-desc">Automatically follow HTTP redirects</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.request.followRedirects" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Verify SSL</span>
                <span class="setting-desc">Verify SSL certificates</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.request.verifySsl" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Max Response Size</span>
                <span class="setting-desc">Maximum response size in bytes (default 50MB)</span>
              </div>
              <input
                v-model.number="settings.request.maxResponseSize"
                type="number"
                min="1048576"
                class="form-input"
                @change="save"
              />
            </div>
          </div>
        </div>

        <!-- AI -->
        <div v-if="activeSection === 'ai'" class="sv-section">
          <h3>AI Assistant</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-label">
                <span>Mock Mode</span>
                <span class="setting-desc">Use local mock responses when no API key is set</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.ai.mockMode" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Provider</span>
                <span class="setting-desc">AI provider for test generation</span>
              </div>
              <select v-model="settings.ai.provider" class="form-select" @change="save">
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="groq">Groq</option>
                <option value="ollama">Ollama (Local)</option>
                <option value="custom">Custom (OpenAI-compatible)</option>
              </select>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>API Key</span>
                <span class="setting-desc">Your API key for the selected provider</span>
              </div>
              <div class="api-key-field">
                <input
                  v-model="settings.ai.apiKey"
                  :type="showKey ? 'text' : 'password'"
                  placeholder="sk-..."
                  class="form-input flex-1"
                  @change="save"
                />
                <button class="btn btn-ghost btn-sm" @click="showKey = !showKey">
                  {{ showKey ? 'Hide' : 'Show' }}
                </button>
              </div>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Model</span>
                <span class="setting-desc">AI model to use</span>
              </div>
              <input
                v-model="settings.ai.model"
                type="text"
                placeholder="e.g. gpt-4o-mini, claude-3-5-sonnet..."
                class="form-input"
                @change="save"
              />
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Base URL</span>
                <span class="setting-desc">Custom API base URL (for Ollama or proxies)</span>
              </div>
              <input
                v-model="settings.ai.baseUrl"
                type="text"
                placeholder="http://localhost:11434"
                class="form-input"
                @change="save"
              />
            </div>
          </div>
          <div class="ai-status-box" :class="aiStatusClass">
            <span class="ai-status-dot"></span>
            <span>{{ aiStatusText }}</span>
          </div>
        </div>

        <!-- Editor -->
        <div v-if="activeSection === 'editor'" class="sv-section">
          <h3>Editor</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-label">
                <span>Font Size</span>
                <span class="setting-desc">Editor font size in pixels</span>
              </div>
              <input
                v-model.number="settings.editor.fontSize"
                type="number"
                min="10"
                max="24"
                class="form-input"
                @change="save"
              />
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Tab Size</span>
                <span class="setting-desc">Number of spaces per tab</span>
              </div>
              <select v-model.number="settings.editor.tabSize" class="form-select" @change="save">
                <option :value="2">2 spaces</option>
                <option :value="4">4 spaces</option>
              </select>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Word Wrap</span>
                <span class="setting-desc">Wrap long lines in the editor</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.editor.wordWrap" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Minimap</span>
                <span class="setting-desc">Show code minimap</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.editor.minimap" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
            <div class="setting-item">
              <div class="setting-label">
                <span>Line Numbers</span>
                <span class="setting-desc">Show line numbers in editor</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.editor.lineNumbers" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
          </div>
        </div>

        <!-- Proxy -->
        <div v-if="activeSection === 'proxy'" class="sv-section">
          <h3>Proxy</h3>
          <div class="setting-group">
            <div class="setting-item">
              <div class="setting-label">
                <span>Enable Proxy</span>
                <span class="setting-desc">Route requests through a proxy server</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="settings.request.proxy.enabled" @change="save" />
                <span class="toggle-track"></span>
              </label>
            </div>
            <div class="setting-item" v-if="settings.request.proxy.enabled">
              <div class="setting-label">
                <span>Proxy Host</span>
                <span class="setting-desc">Proxy server hostname or IP</span>
              </div>
              <input
                v-model="settings.request.proxy.host"
                type="text"
                placeholder="127.0.0.1"
                class="form-input"
                @change="save"
              />
            </div>
            <div class="setting-item" v-if="settings.request.proxy.enabled">
              <div class="setting-label">
                <span>Proxy Port</span>
                <span class="setting-desc">Proxy server port</span>
              </div>
              <input
                v-model.number="settings.request.proxy.port"
                type="number"
                placeholder="8080"
                class="form-input"
                @change="save"
              />
            </div>
          </div>
        </div>

        <!-- About -->
        <div v-if="activeSection === 'about'" class="sv-section">
          <h3>About ApiHive</h3>
          <div class="about-card">
            <div class="about-logo">🐝</div>
            <div class="about-info">
              <div class="about-name">ApiHive</div>
              <div class="about-version">Version {{ appVersion }}</div>
              <div class="about-desc">A free, open-source API client for developers</div>
            </div>
          </div>
          <div class="setting-group">
            <div class="about-links">
              <button class="btn btn-ghost" @click="openGithub">GitHub Repository</button>
              <button class="btn btn-ghost" @click="openDocs">Documentation</button>
              <button class="btn btn-ghost" @click="checkUpdate">Check for Updates</button>
            </div>
            <div class="about-data">
              <div class="about-data-row">
                <span>Data Directory</span>
                <code class="about-path">{{ dataDir }}</code>
              </div>
              <button class="btn btn-ghost btn-sm" @click="openDataDir">Open Data Folder</button>
            </div>
          </div>
        </div>

        <div v-if="saved" class="save-toast">Settings saved</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useSettingsStore } from '../stores/settings.store'

const settingsStore = useSettingsStore()
const settings = computed(() => settingsStore.settings)
const showKey = ref(false)
const saved = ref(false)
const dataDir = ref('~/.apihive')
const appVersion = ref('1.0.0')
const activeSection = ref('general')

const sections = [
  { id: 'general', icon: '⚙', label: 'General' },
  { id: 'request', icon: '📡', label: 'Request' },
  { id: 'ai', icon: '🤖', label: 'AI Assistant' },
  { id: 'editor', icon: '✏', label: 'Editor' },
  { id: 'proxy', icon: '🔀', label: 'Proxy' },
  { id: 'about', icon: 'ℹ', label: 'About' },
]

const aiStatusClass = computed(() => {
  if (settings.value.ai.mockMode) return 'ai-mock'
  return settings.value.ai.apiKey ? 'ai-active' : 'ai-inactive'
})

const aiStatusText = computed(() => {
  if (settings.value.ai.mockMode) return 'Mock mode active — AI features work without an API key'
  return settings.value.ai.apiKey ? 'API key configured — AI features enabled' : 'No API key — set a key or enable mock mode'
})

async function save() {
  await settingsStore.save()
  saved.value = true
  setTimeout(() => { saved.value = false }, 2000)
}

function openGithub() {
  if (window.electronAPI) {
    (window.electronAPI as { system?: { openExternal?: (args: { url: string }) => void } }).system?.openExternal?.({ url: 'https://github.com/toolclub/ApiHive' })
  }
}

function openDocs() {
  if (window.electronAPI) {
    (window.electronAPI as { system?: { openExternal?: (args: { url: string }) => void } }).system?.openExternal?.({ url: 'https://github.com/toolclub/ApiHive#readme' })
  }
}

function checkUpdate() {
  if (window.electronAPI) {
    (window.electronAPI as { system?: { openExternal?: (args: { url: string }) => void } }).system?.openExternal?.({ url: 'https://github.com/toolclub/ApiHive/releases' })
  }
}

async function openDataDir() {
  if (window.electronAPI) {
    (window.electronAPI as { system?: { showItemInFolder?: (args: { path: string }) => void } }).system?.showItemInFolder?.({ path: dataDir.value })
  }
}

onMounted(async () => {
  if (window.electronAPI) {
    const eAPI = window.electronAPI as {
      file?: { getApihiveDir?: () => Promise<{ success: boolean; data?: string }> }
      system?: { getInfo?: () => Promise<{ success: boolean; data?: { appVersion?: string } }> }
    }
    const res = await eAPI.file?.getApihiveDir?.()
    if (res?.success && res.data) dataDir.value = res.data
    const info = await eAPI.system?.getInfo?.()
    if (info?.success && info.data?.appVersion) appVersion.value = info.data.appVersion
  }
})
</script>

<style scoped>
.settings-view { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
.sv-header { padding: 14px 20px; border-bottom: 1px solid var(--border); flex-shrink: 0; }
.sv-header h2 { font-size: 16px; font-weight: 700; }
.sv-layout { display: flex; flex: 1; overflow: hidden; }
.sv-sidebar { width: 180px; flex-shrink: 0; border-right: 1px solid var(--border); padding: 8px 0; background: var(--sidebar-bg); }
.sv-nav-item { display: flex; align-items: center; gap: 10px; padding: 8px 14px; cursor: pointer; font-size: 13px; border-radius: 6px; margin: 1px 6px; transition: all 150ms ease; color: var(--text-subtext); }
.sv-nav-item:hover { background: var(--bg-surface0); color: var(--text-primary); }
.sv-nav-item.active { background: var(--bg-surface0); color: var(--accent-blue); font-weight: 600; }
.sv-nav-icon { font-size: 16px; width: 20px; text-align: center; }
.sv-content { flex: 1; overflow-y: auto; padding: 24px; position: relative; }
.sv-section h3 { font-size: 15px; font-weight: 700; margin-bottom: 16px; }
.setting-group { display: flex; flex-direction: column; gap: 0; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; margin-bottom: 16px; }
.setting-item { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 16px; border-bottom: 1px solid var(--border); background: var(--bg-mantle); }
.setting-item:last-child { border-bottom: none; }
.setting-label { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.setting-label > span:first-child { font-size: 13px; font-weight: 500; }
.setting-desc { font-size: 11px; color: var(--text-muted); }
.form-select, .form-input { padding: 5px 10px; background: var(--input-bg); border: 1px solid var(--border); border-radius: 6px; color: var(--text-primary); font-size: 12px; min-width: 140px; }
.form-input { min-width: 200px; }
.api-key-field { display: flex; gap: 6px; align-items: center; }
.api-key-field .flex-1 { flex: 1; }
.toggle { position: relative; display: inline-flex; cursor: pointer; }
.toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
.toggle-track { width: 38px; height: 20px; background: var(--bg-surface1); border-radius: 999px; transition: background 200ms ease; position: relative; }
.toggle-track::after { content: ''; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; border-radius: 50%; background: var(--text-muted); transition: all 200ms ease; }
.toggle input:checked ~ .toggle-track { background: var(--accent-blue); }
.toggle input:checked ~ .toggle-track::after { left: 20px; background: white; }
.ai-status-box { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 6px; font-size: 12px; }
.ai-status-box .ai-status-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.ai-mock { background: rgba(137, 180, 250, 0.1); color: var(--accent-blue); }
.ai-mock .ai-status-dot { background: var(--accent-blue); }
.ai-active { background: rgba(166, 227, 161, 0.1); color: var(--accent-green); }
.ai-active .ai-status-dot { background: var(--accent-green); }
.ai-inactive { background: rgba(243, 139, 168, 0.1); color: var(--accent-red); }
.ai-inactive .ai-status-dot { background: var(--accent-red); }
.about-card { display: flex; align-items: center; gap: 16px; padding: 20px; background: var(--bg-mantle); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 16px; }
.about-logo { font-size: 48px; }
.about-name { font-size: 20px; font-weight: 700; }
.about-version { font-size: 13px; color: var(--text-muted); margin-top: 2px; }
.about-desc { font-size: 12px; color: var(--text-subtext); margin-top: 4px; }
.about-links { display: flex; gap: 8px; flex-wrap: wrap; padding: 12px 16px; background: var(--bg-mantle); }
.about-data { padding: 12px 16px; background: var(--bg-mantle); border-top: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.about-data-row { display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.about-data-row > span { color: var(--text-muted); font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
.about-path { font-family: var(--font-mono); font-size: 12px; color: var(--accent-green); }
.save-toast { position: fixed; bottom: 20px; right: 20px; background: var(--accent-green); color: var(--bg-base); padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; z-index: 1000; animation: fadeInOut 2s ease; }
@keyframes fadeInOut { 0% { opacity: 0; transform: translateY(8px); } 15% { opacity: 1; transform: translateY(0); } 80% { opacity: 1; } 100% { opacity: 0; } }
</style>
