<template>
  <div class="env-selector">
    <select v-model="activeEnvId" class="env-select">
      <option :value="null">No Environment</option>
      <option v-for="env in environments" :key="env.id" :value="env.id" :style="{ color: env.color || undefined }">
        {{ env.name }}
      </option>
    </select>
    <button class="btn btn-ghost btn-sm" @click="$router.push('/environment')" title="Manage Environments">⚙</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useEnvironmentStore } from '../../stores/environment.store'
import { storeToRefs } from 'pinia'
const envStore = useEnvironmentStore()
const { environments, activeEnvId: activeId } = storeToRefs(envStore)
const activeEnvId = computed({
  get: () => activeId.value,
  set: (v) => envStore.setActive(v),
})
</script>

<style scoped>
.env-selector { display: flex; align-items: center; gap: 4px; }
.env-select { padding: 4px 8px; background: var(--bg-surface0); border: 1px solid var(--border); border-radius: var(--radius); color: var(--text-primary); font-size: var(--font-size-sm); cursor: pointer; max-width: 160px; }
</style>
