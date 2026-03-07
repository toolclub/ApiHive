import { onMounted, onUnmounted } from 'vue'

export function useShortcut(keys: string, handler: (e: KeyboardEvent) => void, el?: HTMLElement | null) {
  function match(e: KeyboardEvent): boolean {
    const parts = keys.toLowerCase().split('+')
    const key = parts[parts.length - 1]
    const ctrl = parts.includes('ctrl') || parts.includes('cmd')
    const shift = parts.includes('shift')
    const alt = parts.includes('alt')
    const keyMatch = e.key.toLowerCase() === key || (key === 'enter' && e.key === 'Enter')
    return (
      keyMatch &&
      (ctrl ? (e.ctrlKey || e.metaKey) : !e.ctrlKey && !e.metaKey) &&
      (shift ? e.shiftKey : !e.shiftKey) &&
      (alt ? e.altKey : !e.altKey)
    )
  }

  function listener(e: KeyboardEvent): void {
    if (match(e)) { e.preventDefault(); handler(e) }
  }

  onMounted(() => (el ?? document).addEventListener('keydown', listener as EventListener))
  onUnmounted(() => (el ?? document).removeEventListener('keydown', listener as EventListener))
}
