<template>
  <div class="request-script">
    <div class="script-header">
      <span class="script-desc">{{ description }}</span>
    </div>
    <MonacoEditor :model-value="modelValue || ''" @update:model-value="$emit('update:modelValue', $event)" language="javascript" height="calc(100% - 40px)" />
  </div>
</template>

<script setup lang="ts">
import MonacoEditor from '../common/MonacoEditor.vue'
defineProps<{ modelValue?: string; description?: string }>()
defineEmits<{ 'update:modelValue': [v: string] }>()
</script>

<style scoped>
.request-script { display: flex; flex-direction: column; height: 100%; }
.script-header { padding: 6px 12px; background: var(--bg-mantle); border-bottom: 1px solid var(--border); flex-shrink: 0; }
.script-desc { font-size: var(--font-size-xs); color: var(--text-muted); }
</style>
