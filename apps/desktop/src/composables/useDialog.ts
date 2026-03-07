import { ref } from 'vue'

interface PromptState {
  type: 'prompt'
  message: string
  placeholder: string
  defaultValue: string
  resolve: (v: string | null) => void
}

interface ConfirmState {
  type: 'confirm'
  message: string
  resolve: (v: boolean) => void
}

type DialogState = PromptState | ConfirmState | null

// Module-level singleton so all components share one dialog
const dialogState = ref<DialogState>(null)

export function useDialog() {
  function showPrompt(message: string, placeholder = '', defaultValue = ''): Promise<string | null> {
    return new Promise(resolve => {
      dialogState.value = { type: 'prompt', message, placeholder, defaultValue, resolve }
    })
  }

  function showConfirm(message: string): Promise<boolean> {
    return new Promise(resolve => {
      dialogState.value = { type: 'confirm', message, resolve }
    })
  }

  function _resolve(result: string | null | boolean) {
    const s = dialogState.value
    if (!s) return
    if (s.type === 'prompt') s.resolve(result as string | null)
    else s.resolve(result as boolean)
    dialogState.value = null
  }

  return { dialogState, showPrompt, showConfirm, _resolve }
}
