<template>
  <div class="ai-suggestion" v-if="visible">
    <div class="as-icon">🤖</div>
    <div class="as-content">
      <div class="as-label">AI Suggestion</div>
      <div class="as-text">{{ text }}</div>
    </div>
    <div class="as-actions">
      <button class="btn btn-primary btn-sm" @click="emit('accept')">Apply</button>
      <button class="btn btn-ghost btn-sm" @click="emit('dismiss')">Dismiss</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ text: string; visible: boolean }>()
const emit = defineEmits<{ accept: []; dismiss: [] }>()
</script>

<style scoped>
.ai-suggestion { display: flex; align-items: center; gap: 10px; padding: 10px 14px; background: rgba(137, 180, 250, 0.08); border: 1px solid rgba(137, 180, 250, 0.3); border-radius: 8px; margin: 8px; }
.as-icon { font-size: 20px; flex-shrink: 0; }
.as-content { flex: 1; }
.as-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent-blue); font-weight: 700; margin-bottom: 2px; }
.as-text { font-size: 12px; color: var(--text-primary); }
.as-actions { display: flex; gap: 4px; flex-shrink: 0; }
</style>
