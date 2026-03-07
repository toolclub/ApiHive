<template>
  <div ref="container" class="split-pane" :class="direction" :style="containerStyle">
    <div class="pane pane-a" :style="paneAStyle">
      <slot name="a" />
    </div>
    <div class="splitter" @mousedown.prevent="startDrag" :class="{ dragging }">
      <div class="splitter-handle"></div>
    </div>
    <div class="pane pane-b" :style="paneBStyle">
      <slot name="b" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  direction?: 'horizontal' | 'vertical'
  initialSplit?: number
  minA?: number
  minB?: number
}>()

const container = ref<HTMLElement | null>(null)
const split = ref(props.initialSplit ?? 50)
const dragging = ref(false)
const dir = computed(() => props.direction ?? 'horizontal')

const containerStyle = computed(() => ({ display: 'flex', flexDirection: dir.value === 'horizontal' ? 'row' : 'column', height: '100%', width: '100%' }))
const paneAStyle = computed(() => dir.value === 'horizontal' ? { width: `${split.value}%`, minWidth: `${props.minA ?? 100}px` } : { height: `${split.value}%`, minHeight: `${props.minA ?? 50}px` })
const paneBStyle = computed(() => dir.value === 'horizontal' ? { flex: 1, minWidth: `${props.minB ?? 100}px` } : { flex: 1, minHeight: `${props.minB ?? 50}px` })

function startDrag(e: MouseEvent) {
  dragging.value = true
  const startPos = dir.value === 'horizontal' ? e.clientX : e.clientY
  const startSplit = split.value
  const rect = container.value?.getBoundingClientRect()
  const totalSize = dir.value === 'horizontal' ? (rect?.width ?? 800) : (rect?.height ?? 600)

  function onMove(e: MouseEvent) {
    const currentPos = dir.value === 'horizontal' ? e.clientX : e.clientY
    const delta = ((currentPos - startPos) / totalSize) * 100
    const newSplit = Math.min(85, Math.max(15, startSplit + delta))
    split.value = newSplit
  }

  function onUp() {
    dragging.value = false
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }

  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}
</script>

<style scoped>
.split-pane { position: relative; overflow: hidden; }
.pane { overflow: hidden; display: flex; flex-direction: column; }
.splitter {
  flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: var(--border);
  transition: background var(--transition);
  z-index: 1;
}
.horizontal > .splitter { width: 4px; cursor: col-resize; }
.vertical > .splitter { height: 4px; cursor: row-resize; }
.splitter:hover, .splitter.dragging { background: var(--accent-blue); }
.splitter-handle {
  background: var(--bg-overlay0);
  border-radius: 2px;
}
.horizontal > .splitter .splitter-handle { width: 2px; height: 24px; }
.vertical > .splitter .splitter-handle { height: 2px; width: 24px; }
</style>
