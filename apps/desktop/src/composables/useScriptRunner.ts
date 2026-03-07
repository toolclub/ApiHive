import type { TestResult } from '@apihive/core'

export function useScriptRunner() {
  async function runScript(code: string, context: Record<string, unknown>): Promise<TestResult[]> {
    try {
      const fn = new Function(...Object.keys(context), code)
      fn(...Object.values(context))
      const pm = context.pm as { _tests?: TestResult[] }
      return pm?._tests ?? []
    } catch (err) {
      console.error('Script error:', err)
      return []
    }
  }

  return { runScript }
}
