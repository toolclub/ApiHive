<template>
  <div ref="editorEl" class="monaco-editor-wrapper" :style="{ height: height || '200px' }"></div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useSettingsStore } from '../../stores/settings.store'

const props = defineProps<{
  modelValue: string
  language?: string
  height?: string
  readOnly?: boolean
}>()

const emit = defineEmits<{ 'update:modelValue': [v: string] }>()

const editorEl = ref<HTMLElement | null>(null)
const settingsStore = useSettingsStore()
let editor: unknown = null

function getTheme(): string {
  const theme = document.documentElement.getAttribute('data-theme')
  return theme === 'light' ? 'vs' : 'vs-dark'
}

onMounted(async () => {
  if (!editorEl.value) return
  try {
    const monaco = await import('monaco-editor')
    editor = monaco.editor.create(editorEl.value, {
      value: props.modelValue,
      language: props.language ?? 'json',
      theme: getTheme(),
      readOnly: props.readOnly ?? false,
      minimap: { enabled: settingsStore.settings.editor.minimap },
      fontSize: settingsStore.settings.editor.fontSize,
      tabSize: settingsStore.settings.editor.tabSize,
      wordWrap: settingsStore.settings.editor.wordWrap ? 'on' : 'off',
      lineNumbers: settingsStore.settings.editor.lineNumbers ? 'on' : 'off',
      scrollBeyondLastLine: false,
      automaticLayout: true,
      padding: { top: 8 },
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    })
    ;(editor as import('monaco-editor').editor.IStandaloneCodeEditor).onDidChangeModelContent(() => {
      const val = (editor as import('monaco-editor').editor.IStandaloneCodeEditor).getValue()
      emit('update:modelValue', val)
    })
  } catch (e) {
    // Fallback to textarea if Monaco fails
    console.warn('Monaco editor failed to load, using textarea fallback')
    const ta = document.createElement('textarea')
    ta.value = props.modelValue
    ta.style.cssText = 'width:100%;height:100%;background:var(--input-bg);color:var(--text-primary);border:none;padding:8px;font-family:var(--font-mono);font-size:13px;resize:none;outline:none;'
    ta.addEventListener('input', () => emit('update:modelValue', ta.value))
    editorEl.value!.appendChild(ta)
  }
})

watch(() => props.modelValue, (val) => {
  if (editor && (editor as import('monaco-editor').editor.IStandaloneCodeEditor).getValue() !== val) {
    (editor as import('monaco-editor').editor.IStandaloneCodeEditor).setValue(val)
  }
})

onUnmounted(() => {
  if (editor) (editor as import('monaco-editor').editor.IStandaloneCodeEditor).dispose()
})
</script>

<style scoped>
.monaco-editor-wrapper {
  width: 100%;
  overflow: hidden;
  border-radius: var(--radius);
}
</style>
