import { useEnvironmentStore } from '../stores/environment.store'

export function useVariables() {
  const envStore = useEnvironmentStore()

  function interpolate(str: string, extra: Record<string, string> = {}): string {
    if (!str) return str
    const allVars = { ...envStore.getAllVariables(), ...extra }
    return str.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      const k = key.trim()
      return k in allVars ? allVars[k] : match
    })
  }

  return { interpolate }
}
