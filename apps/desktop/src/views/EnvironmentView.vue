<template>
  <div class="env-view">
    <div class="ev-sidebar">
      <div class="ev-sidebar-header">
        <span>Environments</span>
        <button class="btn btn-ghost btn-sm" @click="createEnv" title="New Environment">+</button>
      </div>
      <div class="ev-list">
        <div
          v-for="env in environments"
          :key="env.id"
          class="ev-item"
          :class="{ active: selectedId === env.id, current: env.isActive }"
          @click="selectedId = env.id"
        >
          <span class="ev-dot" :style="{ background: env.color || 'var(--accent-blue)' }"></span>
          <span class="ev-name text-truncate">{{ env.name }}</span>
          <span v-if="env.isActive" class="ev-badge">Active</span>
        </div>
        <div v-if="environments.length === 0" class="ev-empty">
          <p>No environments</p>
          <button class="btn btn-primary btn-sm" @click="createEnv">Create Environment</button>
        </div>
      </div>
      <div class="ev-global-section">
        <button class="btn btn-ghost btn-sm full-width" @click="selectedId = '__global__'">
          🌐 Global Variables
        </button>
      </div>
    </div>
    <div class="ev-content">
      <template v-if="selectedEnv">
        <div class="ev-content-header">
          <h3>{{ selectedEnv.name }}</h3>
          <div class="ev-content-actions">
            <button v-if="!selectedEnv.isActive" class="btn btn-primary btn-sm" @click="setActive(selectedEnv.id)">Set Active</button>
            <button v-else class="btn btn-ghost btn-sm" @click="setActive(null)">Deactivate</button>
          </div>
        </div>
        <EnvEditor :env="selectedEnv" @saved="reload" @deleted="selectedId = null" />
      </template>
      <div v-else class="ev-placeholder">
        <div class="empty-icon">⚙</div>
        <p>Select an environment to edit</p>
        <button class="btn btn-primary" @click="createEnv">Create New Environment</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useEnvironmentStore } from '../stores/environment.store'
import { useDialog } from '../composables/useDialog'
import EnvEditor from '../components/environment/EnvEditor.vue'

const envStore = useEnvironmentStore()
const { showPrompt } = useDialog()
const selectedId = ref<string | null>(null)
const environments = computed(() => envStore.environments)
const selectedEnv = computed(() => selectedId.value ? environments.value.find(e => e.id === selectedId.value) : null)

async function createEnv() {
  const name = await showPrompt('Environment name:', 'e.g. Production')
  if (!name) return
  const env = await envStore.create(name)
  selectedId.value = env.id
}

async function setActive(id: string | null) {
  await envStore.setActive(id)
}

async function reload() {
  await envStore.loadAll()
}

onMounted(() => {
  if (environments.value.length > 0 && !selectedId.value) selectedId.value = environments.value[0].id
})
</script>

<style scoped>
.env-view { display: flex; height: 100%; overflow: hidden; }
.ev-sidebar { width: 220px; flex-shrink: 0; border-right: 1px solid var(--border); display: flex; flex-direction: column; background: var(--sidebar-bg); }
.ev-sidebar-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; border-bottom: 1px solid var(--border); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-muted); }
.ev-list { flex: 1; overflow-y: auto; padding: 6px 0; }
.ev-item { display: flex; align-items: center; gap: 8px; padding: 6px 12px; cursor: pointer; border-radius: 6px; margin: 1px 4px; transition: all 150ms ease; font-size: 13px; }
.ev-item:hover { background: var(--bg-surface0); }
.ev-item.active { background: var(--bg-surface0); color: var(--accent-blue); }
.ev-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.ev-name { flex: 1; }
.ev-badge { font-size: 10px; background: var(--accent-green); color: var(--bg-base); padding: 1px 5px; border-radius: 999px; font-weight: 700; flex-shrink: 0; }
.ev-empty { padding: 16px; text-align: center; color: var(--text-muted); font-size: 12px; display: flex; flex-direction: column; gap: 8px; align-items: center; }
.ev-global-section { padding: 8px; border-top: 1px solid var(--border); }
.full-width { width: 100%; justify-content: center; }
.ev-content { flex: 1; overflow-y: auto; display: flex; flex-direction: column; }
.ev-content-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--border); }
.ev-content-header h3 { font-size: 15px; font-weight: 600; }
.ev-content-actions { display: flex; gap: 8px; }
.ev-placeholder { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 60px 20px; color: var(--text-muted); text-align: center; }
.empty-icon { font-size: 48px; opacity: 0.3; }
</style>
