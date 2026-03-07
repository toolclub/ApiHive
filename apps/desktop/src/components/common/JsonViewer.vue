<template>
  <div class="json-viewer" :class="{ folded: isFolded }">
    <template v-if="type === 'object' || type === 'array'">
      <span class="toggle" @click="isFolded = !isFolded">{{ isFolded ? '▶' : '▼' }}</span>
      <span class="brace open">{{ type === 'array' ? '[' : '{' }}</span>
      <template v-if="!isFolded">
        <div class="children">
          <div v-for="(child, key) in children" :key="key" class="child">
            <span v-if="type === 'object'" class="key">"{{ key }}"<span class="colon">: </span></span>
            <json-viewer :data="child" :depth="depth + 1" />
            <span v-if="!isLast(key)" class="comma">,</span>
          </div>
        </div>
        <span class="brace close">{{ type === 'array' ? ']' : '}' }}</span>
      </template>
      <template v-else>
        <span class="ellipsis">...</span>
        <span class="brace close">{{ type === 'array' ? ']' : '}' }}</span>
      </template>
    </template>
    <span v-else class="value" :class="type">{{ formatted }}</span>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{ data: unknown; depth?: number }>()

const isFolded = ref((props.depth ?? 0) > 2)

const type = computed(() => {
  if (props.data === null) return 'null'
  if (Array.isArray(props.data)) return 'array'
  return typeof props.data
})

const children = computed(() => {
  if (type.value === 'object' && props.data !== null) return props.data as Record<string, unknown>
  if (type.value === 'array') return props.data as unknown[]
  return {}
})

const formatted = computed(() => {
  if (props.data === null) return 'null'
  if (typeof props.data === 'string') return `"${props.data}"`
  return String(props.data)
})

function isLast(key: string | number): boolean {
  const keys = Object.keys(children.value as object)
  return String(key) === keys[keys.length - 1]
}
</script>

<style scoped>
.json-viewer { display: inline; font-family: var(--font-mono); font-size: var(--font-size-sm); line-height: 1.8; }
.children { padding-left: 20px; display: block; }
.child { display: block; }
.toggle { cursor: pointer; color: var(--text-muted); user-select: none; margin-right: 2px; font-size: 10px; }
.brace { color: var(--text-secondary); }
.key { color: #89b4fa; }
.colon { color: var(--text-secondary); }
.comma { color: var(--text-secondary); }
.ellipsis { color: var(--text-muted); margin: 0 4px; }
.value.string { color: #a6e3a1; }
.value.number { color: #fab387; }
.value.boolean { color: #cba6f7; }
.value.null { color: var(--text-muted); font-style: italic; }
</style>
