<template>
  <span class="status-badge" :style="{ color: color, borderColor: color + '40', backgroundColor: color + '18' }">
    {{ status }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getStatusColor } from '@apihive/core'

const props = defineProps<{ status: number }>()
const color = computed(() => getStatusColor(props.status))
</script>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: var(--radius);
  font-size: var(--font-size-xs);
  font-weight: 700;
  font-family: var(--font-mono);
  border: 1px solid;
  white-space: nowrap;
}
</style>
