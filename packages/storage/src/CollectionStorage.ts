import type { Collection, CollectionMeta } from '@apihive/core'
import { StorageEngine } from './StorageEngine'

export class CollectionStorage {
  constructor(private engine: StorageEngine) {}

  async loadAll(): Promise<Collection[]> {
    const files = await this.engine.list('collections')
    const cols: Collection[] = []
    for (const f of files) {
      if (f === 'index.json') continue
      const col = await this.engine.read<Collection>(`collections/${f}`)
      if (col) cols.push(col)
    }
    return cols.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  }

  async load(id: string): Promise<Collection | null> {
    return this.engine.read<Collection>(`collections/${id}.json`)
  }

  async save(col: Collection): Promise<void> {
    await this.engine.write(`collections/${col.id}.json`, col)
    await this.updateIndex()
  }

  async delete(id: string): Promise<void> {
    await this.engine.delete(`collections/${id}.json`)
    await this.updateIndex()
  }

  private async updateIndex(): Promise<void> {
    const cols = await this.loadAll()
    const index: CollectionMeta[] = cols.map(c => ({
      id: c.id, name: c.name, description: c.description,
      createdAt: c.createdAt, updatedAt: c.updatedAt,
    }))
    await this.engine.write('collections/index.json', index)
  }
}
