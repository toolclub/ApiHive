<template>
  <Teleport to="body">
    <div v-if="dialogState" class="dialog-overlay" @click.self="cancel">
      <div class="dialog-box" @keydown.esc="cancel" @keydown.enter="confirm">
        <p class="dialog-message">{{ dialogState.message }}</p>
        <input
          v-if="dialogState.type === 'prompt'"
          ref="inputRef"
          v-model="inputValue"
          class="dialog-input"
          :placeholder="dialogState.placeholder"
          type="text"
          @keydown.enter.prevent="confirm"
          @keydown.esc.prevent="cancel"
        />
        <div class="dialog-actions">
          <button class="btn btn-ghost btn-sm" @click="cancel">Cancel</button>
          <button class="btn btn-primary btn-sm" @click="confirm">
            {{ dialogState.type === 'confirm' ? 'Delete' : 'OK' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useDialog } from '../../composables/useDialog'

const { dialogState, _resolve } = useDialog()
const inputValue = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

watch(dialogState, async (s) => {
  if (s?.type === 'prompt') {
    inputValue.value = s.defaultValue ?? ''
    await nextTick()
    inputRef.value?.focus()
    inputRef.value?.select()
  }
})

function confirm() {
  if (!dialogState.value) return
  if (dialogState.value.type === 'prompt') {
    _resolve(inputValue.value || null)
  } else {
    _resolve(true)
  }
}

function cancel() {
  if (!dialogState.value) return
  _resolve(dialogState.value.type === 'prompt' ? null : false)
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}
.dialog-box {
  background: var(--bg-base);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px;
  width: 340px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}
.dialog-message {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.5;
}
.dialog-input {
  width: 100%;
  padding: 8px 10px;
  background: var(--input-bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 13px;
  outline: none;
}
.dialog-input:focus {
  border-color: var(--accent-blue);
}
.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
