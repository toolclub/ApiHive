import type { Environment } from '@apihive/core'
import { StorageEngine } from './StorageEngine'

export class EnvironmentStorage {
  constructor(private engine: StorageEngine) {}

  async loadAll(): Promise<Environment[]> {
    const files = await this.engine.list('environments')
    const envs: Environment[] = []
    for (const f of files) {
      if (f === 'index.json') continue
      const env = await this.engine.read<Environment>(`environments/${f}`)
      if (env) envs.push(env)
    }
    return envs.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  }

  async load(id: string): Promise<Environment | null> {
    return this.engine.read<Environment>(`environments/${id}.json`)
  }

  async save(env: Environment): Promise<void> {
    const toSave = { ...env, variables: env.variables.map(v => ({ ...v, initialValue: v.type === 'secret' ? '' : v.initialValue })) }
    await this.engine.write(`environments/${env.id}.json`, toSave)
  }

  async delete(id: string): Promise<void> {
    await this.engine.delete(`environments/${id}.json`)
  }
}
