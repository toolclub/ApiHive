<template>
  <div class="env-editor">
    <div class="env-header">
      <input v-model="name" class="env-name-input" placeholder="Environment name" />
      <div class="env-color-row">
        <label>Color:</label>
        <input type="color" v-model="color" class="env-color" />
      </div>
      <button class="btn btn-primary btn-sm" @click="save">Save</button>
      <button v-if="env.id" class="btn btn-danger btn-sm" @click="deleteEnv">Delete</button>
    </div>
    <div class="vars-section">
      <div class="vars-header">
        <span>Key</span><span>Current Value</span><span>Initial Value</span><span>Type</span><span></span>
      </div>
      <div v-for="(v, i) in variables" :key="v.id" class="var-row">
        <input v-model="v.key" class="var-input" placeholder="Key" />
        <input v-model="v.value" class="var-input" :type="v.type === 'secret' ? 'password' : 'text'" placeholder="Value" />
        <input v-model="v.initialValue" class="var-input" :type="v.type === 'secret' ? 'password' : 'text'" placeholder="Initial value" />
        <select v-model="v.type" class="var-type">
          <option value="default">Default</option>
          <option value="secret">Secret</option>
        </select>
        <button class="var-delete" @click="removeVar(i)">×</button>
      </div>
      <button class="btn btn-ghost btn-sm" @click="addVar">+ Add Variable</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Environment } from '@apihive/core'
import { generateId, nowISO } from '@apihive/core'
import { useEnvironmentStore } from '../../stores/environment.store'
import { useDialog } from '../../composables/useDialog'

const props = defineProps<{ env: Partial<Environment> & { id?: string } }>()
const emit = defineEmits<{ saved: []; deleted: [] }>()
const envStore = useEnvironmentStore()
const { showConfirm } = useDialog()

const name = ref(props.env.name ?? '')
const color = ref(props.env.color ?? '#89b4fa')
const variables = ref(props.env.variables ? [...props.env.variables] : [])

function addVar() {
  variables.value.push({ id: generateId(), key: '', value: '', initialValue: '', enabled: true, type: 'default' })
}

function removeVar(i: number) {
  variables.value.splice(i, 1)
}

async function save() {
  const env: Environment = {
    id: props.env.id ?? generateId('env'),
    name: name.value,
    color: color.value,
    isActive: props.env.isActive ?? false,
    variables: variables.value,
    createdAt: props.env.createdAt ?? nowISO(),
    updatedAt: nowISO(),
  }
  await envStore.save(env)
  emit('saved')
}

async function deleteEnv() {
  if (props.env.id && await showConfirm('Delete this environment?')) {
    await envStore.deleteEnv(props.env.id)
    emit('deleted')
  }
}
</script>

<style scoped>
.env-editor { display: flex; flex-direction: column; gap: 12px; padding: 12px; }
.env-header { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.env-name-input { flex: 1; padding: 6px 10px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-base); min-width: 160px; }
.env-color-row { display: flex; align-items: center; gap: 4px; font-size: var(--font-size-sm); color: var(--text-muted); }
.env-color { width: 28px; height: 28px; padding: 0; border: 1px solid var(--border); border-radius: var(--radius); cursor: pointer; }
.vars-section { display: flex; flex-direction: column; gap: 4px; }
.vars-header { display: grid; grid-template-columns: 1fr 1fr 1fr 80px 24px; gap: 8px; padding: 4px 4px; font-size: var(--font-size-xs); color: var(--text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
.var-row { display: grid; grid-template-columns: 1fr 1fr 1fr 80px 24px; gap: 8px; align-items: center; }
.var-input { padding: 5px 8px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-sm); font-family: var(--font-mono); width: 100%; }
.var-type { padding: 5px 4px; background: var(--input-bg); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-sm); }
.var-delete { width: 22px; height: 22px; background: transparent; border: none; cursor: pointer; color: var(--text-muted); font-size: 16px; border-radius: 3px; display: flex; align-items: center; justify-content: center; }
.var-delete:hover { color: var(--accent-red); background: var(--bg-surface1); }
</style>
