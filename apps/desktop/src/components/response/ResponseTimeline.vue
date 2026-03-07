<template>
  <div class="timeline">
    <h3 class="timeline-title">Request Timing</h3>
    <div class="timeline-total">Total: <strong>{{ formatDuration(total) }}</strong></div>
    <div class="timeline-bars">
      <div v-for="phase in phases" :key="phase.name" class="phase">
        <div class="phase-label">{{ phase.name }}</div>
        <div class="phase-bar-wrap">
          <div class="phase-bar" :style="{ width: `${phase.pct}%`, background: phase.color }"></div>
        </div>
        <div class="phase-value">{{ formatDuration(phase.value) }}</div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import type { ResponseTimings } from '@apihive/core'
import { formatDuration } from '@apihive/core'
const props = defineProps<{ timings: ResponseTimings; total: number }>()
const phases = computed(() => {
  const t = props.timings; const max = props.total || 1
  return [
    { name: 'DNS', value: t.dns, color: '#cba6f7', pct: (t.dns / max) * 100 },
    { name: 'Connect', value: t.connect, color: '#89b4fa', pct: (t.connect / max) * 100 },
    { name: 'TLS', value: t.tls, color: '#f9e2af', pct: (t.tls / max) * 100 },
    { name: 'First Byte', value: t.firstByte, color: '#fab387', pct: (t.firstByte / max) * 100 },
    { name: 'Download', value: t.download, color: '#a6e3a1', pct: (t.download / max) * 100 },
  ]
})
</script>
<style scoped>
.timeline { max-width: 600px; padding: 8px; }
.timeline-title { font-size: 14px; font-weight: 600; margin-bottom: 8px; }
.timeline-total { font-size: 12px; color: var(--text-muted); margin-bottom: 16px; }
.phase { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.phase-label { width: 100px; font-size: 12px; color: var(--text-secondary); flex-shrink: 0; }
.phase-bar-wrap { flex: 1; height: 8px; background: var(--bg-surface0); border-radius: 4px; overflow: hidden; }
.phase-bar { height: 100%; border-radius: 4px; min-width: 2px; }
.phase-value { width: 60px; font-size: 11px; color: var(--text-muted); font-family: var(--font-mono); text-align: right; flex-shrink: 0; }
</style>
