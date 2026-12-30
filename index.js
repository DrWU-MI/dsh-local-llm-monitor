/**
 * Host half of Local LLM Monitor.
 *
 * Exposes one read-only, same-origin snapshot endpoint and records a rolling
 * trend buffer while Ollama has a model loaded, independently of the UI.
 */
import { createLocalLlmMonitor } from './lib/monitor.js'

export const inject = ['webServer']

export function apply(ctx, config = {}) {
  const monitor = createLocalLlmMonitor(config)
  const route = {
    kind: 'exact',
    path: '/local-llm-monitor/snapshot',
    // Same-origin, read-only telemetry. It requires the live DSH peer and
    // never exposes configuration, file paths, installed models or credentials.
    auth: 'required',
    async resource() {
      try {
        const snapshot = await monitor.snapshot()
        return new Response(JSON.stringify(snapshot), {
          status: 200,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store, max-age=0',
          },
        })
      } catch {
        return new Response(JSON.stringify({ error: 'Telemetry unavailable' }), {
          status: 500,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
          },
        })
      }
    },
  }
  ctx.effect(() => ctx.webServer.register(route), 'local-llm-monitor: snapshot route')
  ctx.effect(() => {
    monitor.start()
    return () => monitor.stop()
  }, 'local-llm-monitor: background trend recorder')
}
