import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Environment, EnvironmentVariable } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'

export const useEnvironmentStore = defineStore('environment', () => {
  const environments = ref<Environment[]>([])
  const activeEnvId = ref<string | null>(null)

  const activeEnv = computed(() => environments.value.find(e => e.id === activeEnvId.value) ?? null)

  const api = () => window.electronAPI?.file

  async function loadAll() {
    const f = api()
    if (!f) return
    try {
      const res = await f.list({ dir: 'environments' })
      if (!res.success) return
      const files: string[] = (res as { success: true; data: { files: string[] } }).data.files.filter((x: string) => x !== 'index.json')
      const envs: Environment[] = []
      for (const file of files) {
        const r = await f.read({ path: `environments/${file}` })
        if (r.success && r.data) {
          try { envs.push(JSON.parse(r.data as string)) } catch {}
        }
      }
      environments.value = envs.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      const active = envs.find(e => e.isActive)
      if (active) activeEnvId.value = active.id
    } catch (e) { console.error(e) }
  }

  async function save(env: Environment) {
    const f = api()
    env.updatedAt = nowISO()
    if (f) await f.write({ path: `environments/${env.id}.json`, content: JSON.stringify(env, null, 2) })
    const idx = environments.value.findIndex(e => e.id === env.id)
    if (idx >= 0) environments.value[idx] = env
    else environments.value.push(env)
  }

  async function create(name: string, color = ''): Promise<Environment> {
    const env: Environment = {
      id: generateId('env'),
      name, color, isActive: false,
      variables: [],
      createdAt: nowISO(), updatedAt: nowISO(),
    }
    await save(env)
    return env
  }

  async function deleteEnv(id: string) {
    const f = api()
    if (f) await f.delete({ path: `environments/${id}.json` })
    environments.value = environments.value.filter(e => e.id !== id)
    if (activeEnvId.value === id) activeEnvId.value = null
  }

  async function setActive(id: string | null) {
    for (const env of environments.value) {
      env.isActive = env.id === id
    }
    activeEnvId.value = id
    for (const env of environments.value) await save(env)
  }

  function getVariable(key: string): string | undefined {
    return activeEnv.value?.variables.find(v => v.enabled && v.key === key)?.value
  }

  function getAllVariables(): Record<string, string> {
    const vars: Record<string, string> = {}
    if (!activeEnv.value) return vars
    for (const v of activeEnv.value.variables) {
      if (v.enabled && v.key) vars[v.key] = v.value
    }
    return vars
  }

  return {
    environments, activeEnvId, activeEnv,
    loadAll, save, create, deleteEnv, setActive,
    getVariable, getAllVariables,
  }
})
