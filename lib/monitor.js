/**
 * Samples Ollama, NVIDIA telemetry and the live token counters printed by the
 * local server. A lightweight background loop records a rolling trend buffer
 * while a model is loaded, so opening the dashboard shows recent history.
 */
import { execFile, spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { open, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { queryGpuProcesses, querySystemTelemetry, summarizeSystemTelemetry } from './system.js'

const execFileAsync = promisify(execFile)

const SAMPLE_INTERVAL_MS = 1000
const TREND_INTERVAL_MS = 1000 / 30
const TREND_TIMER_MS = 30
const IDLE_POLL_MS = 2000
const HISTORY_RETENTION_MS = 190000
const MAX_HISTORY_SAMPLES = 6200
const SNAPSHOT_CACHE_MS = 850
const SYSTEM_SAMPLE_MS = 3000
const LOG_UPDATE_MS = 200
const INITIAL_LOG_TAIL_BYTES = 4 * 1024 * 1024

const GPU_QUERY_BASE = [
  'name',
  'driver_version',
  'memory.total',
  'memory.used',
  'memory.free',
  'utilization.gpu',
  'utilization.memory',
  'temperature.gpu',
  'power.draw',
  'power.limit',
  'power.max_limit',
  'fan.speed',
  'clocks.current.graphics',
  'clocks.max.graphics',
  'clocks.current.memory',
  'clocks.max.memory',
  'pstate',
  'compute_mode',
].join(',')

const THROTTLE_FIELDS = [
  'clocks_event_reasons.active',
  'clocks_event_reasons.gpu_idle',
  'clocks_event_reasons.applications_clocks_setting',
  'clocks_event_reasons.sw_power_cap',
  'clocks_event_reasons.hw_slowdown',
  'clocks_event_reasons.hw_thermal_slowdown',
  'clocks_event_reasons.hw_power_brake_slowdown',
  'clocks_event_reasons.sw_thermal_slowdown',
  'clocks_event_reasons.sync_boost',
]

function numberOrNull(value) {
  if (value === undefined) return null
  const text = String(value).trim()
  if (text === '' || /^\[?n\/a\]?$/i.test(text) || /not supported/i.test(text)) return null
  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : null
}

function errorText(error) {
  const cause = error && typeof error === 'object' ? error.cause : undefined
  const code = error && typeof error === 'object' ? error.code || (cause && cause.code) : undefined
  const message = error instanceof Error ? error.message : String(error ?? 'Unknown error')
  if (code && !message.includes(String(code))) return `${code}: ${message}`
  return message
}

async function fetchJson(url, timeoutMs) {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return await response.json()
}

function createLogStats() {
  return {
    startedAt: Date.now(),
    inferenceRequests: 0,
    completedRequests: 0,
    failedRequests: 0,
    cancelledRequests: 0,
    logErrors: 0,
    logWarnings: 0,
    lastCompletedAt: null,
    lastFailedAt: null,
    lastFailedStatus: null,
    lastCancelledAt: null,
    lastErrorAt: null,
    lastLoadStartedAt: null,
    lastLoadReadyAt: null,
    lastLoadDurationMs: null,
  }
}

export class TokenLogMonitor {
  constructor(logPath) {
    this.logPath = logPath
    this.offset = 0
    this.pendingPrompt = null
    this.available = false
    this.lastError = null
    this.last = null
    this.totals = {
      generatedTokens: 0,
      promptTokens: 0,
      requests: 0,
      generationSeconds: 0,
      promptSeconds: 0,
    }
    this.liveTasks = new Map()
    this.stats = createLogStats()
    this.events = []
    this.eventSeq = 0
    this.initialized = false
    this.replaying = true
    this.updating = null
  }

  reset() {
    this.offset = 0
    this.pendingPrompt = null
    this.last = null
    this.totals = {
      generatedTokens: 0,
      promptTokens: 0,
      requests: 0,
      generationSeconds: 0,
      promptSeconds: 0,
    }
    this.liveTasks.clear()
    this.stats = createLogStats()
    this.events = []
    this.eventSeq = 0
    this.initialized = false
    this.replaying = true
  }

  pushEvent(type, data, t = Date.now()) {
    if (this.replaying) return
    this.events.push({ id: ++this.eventSeq, t, type, ...data })
    if (this.events.length > 200) this.events.splice(0, this.events.length - 200)
  }

  liveFor(task, now) {
    let live = this.liveTasks.get(task.key)
    if (!live) {
      live = {
        id: task.key,
        slot: task.slot,
        task: task.task,
        phase: 'queued',
        startedAt: now,
        updatedAt: now,
        promptStartedAt: null,
        generationStartedAt: null,
        firstTokenAt: null,
        ttftMs: null,
        ttftObservedMs: null,
        promptProcessed: 0,
        promptProgress: 0,
        promptElapsedSec: 0,
        promptTps: null,
        promptTokens: null,
        promptMs: null,
        generatedTokens: 0,
        generationTps: null,
        recentTps: null,
        estimated: false,
      }
      this.liveTasks.set(task.key, live)
    }
    return live
  }

  consumeLine(line, now = Date.now()) {
    const launchMatch = line.match(/slot launch_slot_:\s*id\s*(\d+)\s*\|\s*task\s*(\d+)\s*\|\s*processing task/)
    if (launchMatch) {
      if (Number(launchMatch[2]) >= 0) {
        const task = { key: `${launchMatch[1]}:${launchMatch[2]}`, slot: Number(launchMatch[1]), task: Number(launchMatch[2]) }
        if (!this.liveTasks.has(task.key)) this.liveFor(task, now)
      }
      return
    }

    const samplerMatch = line.match(/slot init_sampler:\s*id\s*(\d+)\s*\|\s*task\s*(\d+)\s*\|/)
    if (samplerMatch) {
      const task = { key: `${samplerMatch[1]}:${samplerMatch[2]}`, slot: Number(samplerMatch[1]), task: Number(samplerMatch[2]) }
      const live = this.liveFor(task, now)
      live.phase = 'generating'
      if (!live.generationStartedAt) {
        live.generationStartedAt = now
        live.firstTokenAt = now
        if (!this.replaying) {
          live.ttftObservedMs = Math.max(0, now - live.startedAt)
          live.ttftMs = Math.max(0, live.ttftObservedMs)
        }
        const hint = this.last?.generationTps ?? this.totals.averageGenerationTps ?? null
        live.estimated = true
        if (Number.isFinite(hint) && hint > 0) {
          live.generationTps = hint
          live.recentTps = hint
        }
      }
      live.updatedAt = now
      return
    }

    const taskMatch = line.match(/slot print_timing:\s*id\s*(\d+)\s*\|\s*task\s*(\d+)\s*\|/)
    const task = taskMatch
      ? { key: `${taskMatch[1]}:${taskMatch[2]}`, slot: Number(taskMatch[1]), task: Number(taskMatch[2]) }
      : null

    const promptProgress = line.match(/prompt processing,\s*n_tokens\s*=\s*(\d+),\s*progress\s*=\s*([\d.]+),\s*t\s*=\s*([\d.]+)\s*s\s*\/\s*([\d.]+)\s*tokens per second/)
    if (promptProgress && task) {
      const live = this.liveFor(task, now)
      live.phase = 'prompt'
      if (!live.promptStartedAt) {
        const promptStart = Math.max(0, now - Number(promptProgress[3]) * 1000)
        live.promptStartedAt = promptStart
        if (live.startedAt > promptStart) live.startedAt = promptStart
      }
      live.promptProcessed = Number(promptProgress[1])
      live.promptProgress = clampNumber(Number(promptProgress[2]), 0, 1)
      live.promptElapsedSec = Number(promptProgress[3])
      live.promptTps = Number(promptProgress[4])
      live.updatedAt = now
      return
    }

    const generationProgress = line.match(/n_gen\s*=\s*(\d+),\s*tg\s*=\s*([\d.]+)\s*t\/s,\s*tg_3s\s*=\s*([\d.]+)\s*t\/s/)
    if (generationProgress && task) {
      const live = this.liveFor(task, now)
      const generated = Number(generationProgress[1])
      live.estimated = false
      if (!live.generationStartedAt) {
        const tps = Number(generationProgress[3]) || Number(generationProgress[2]) || 0
        const estimatedGenerationMs = tps > 0 ? (generated / tps) * 1000 : 0
        live.generationStartedAt = Math.max(live.promptStartedAt ?? live.startedAt, now - estimatedGenerationMs)
        if (live.startedAt > live.generationStartedAt) live.startedAt = live.generationStartedAt
        live.firstTokenAt = live.generationStartedAt
        if (!this.replaying) {
          live.ttftObservedMs = Math.max(0, now - live.startedAt)
          live.ttftMs = Math.max(0, live.generationStartedAt - live.startedAt)
        }
      }
      live.phase = 'generating'
      live.generatedTokens = generated
      live.generationTps = Number(generationProgress[2])
      live.recentTps = Number(generationProgress[3])
      live.updatedAt = now
      return
    }

    const promptMatch = line.match(/prompt eval time\s*=\s*([\d.]+)\s*ms\s*\/\s*(\d+)\s*tokens\s*\(\s*([\d.]+)\s*ms per token,\s*([\d.]+)\s*tokens per second\)/)
    if (promptMatch) {
      this.pendingPrompt = {
        promptMs: Number(promptMatch[1]),
        promptTokens: Number(promptMatch[2]),
        promptTps: Number(promptMatch[4]),
      }
      if (task) {
        const live = this.liveTasks.get(task.key)
        if (live) {
          live.promptProcessed = Number(promptMatch[2])
          live.promptTokens = Number(promptMatch[2])
          live.promptMs = Number(promptMatch[1])
          live.promptProgress = 1
          live.updatedAt = now
        }
      }
      return
    }
    const generationMatch = line.match(/\|\s+eval time\s*=\s*([\d.]+)\s*ms\s*\/\s*(\d+)\s*tokens\s*\(\s*([\d.]+)\s*ms per token,\s*([\d.]+)\s*tokens per second\)/)
    if (!generationMatch) return
    const generatedTokens = Number(generationMatch[2])
    const generationMs = Number(generationMatch[1])
    const generationTps = Number(generationMatch[4])
    const prompt = this.pendingPrompt ?? { promptMs: 0, promptTokens: 0, promptTps: 0 }
    this.pendingPrompt = null
    this.totals.generatedTokens += generatedTokens
    this.totals.promptTokens += prompt.promptTokens
    this.totals.requests += 1
    this.totals.generationSeconds += generationMs / 1000
    this.totals.promptSeconds += prompt.promptMs / 1000
    const live = task ? this.liveTasks.get(task.key) : null
    const completedAt = now
    this.last = {
      generatedTokens,
      promptTokens: prompt.promptTokens,
      generationMs,
      promptMs: prompt.promptMs,
      generationTps,
      promptTps: prompt.promptTps,
      completedAt,
      startedAt: live?.startedAt ?? null,
      promptStartedAt: live?.promptStartedAt ?? null,
      generationStartedAt: live?.generationStartedAt ?? null,
      firstTokenAt: live?.firstTokenAt ?? null,
      ttftMs: live?.ttftMs ?? null,
      ttftObservedMs: live?.ttftObservedMs ?? null,
      totalMs: live?.startedAt ? Math.max(0, completedAt - live.startedAt) : null,
      queueMs: live?.startedAt && live.promptStartedAt ? Math.max(0, live.promptStartedAt - live.startedAt) : null,
    }
    if (!this.replaying) {
      this.stats.completedRequests += 1
      this.stats.lastCompletedAt = completedAt
      this.pushEvent('request-completed', {
        model: null,
        generatedTokens,
        promptTokens: prompt.promptTokens,
        generationTps,
        generationMs,
        ttftMs: live?.ttftMs ?? null,
        totalMs: live?.startedAt ? Math.max(0, completedAt - live.startedAt) : null,
      }, completedAt)
    }
    if (task) this.liveTasks.delete(task.key)
  }

  consumeHttpLine(line) {
    const match = line.match(/^\[GIN\]\s+(\d{4}\/\d{2}\/\d{2})\s+-\s+(\d{2}:\d{2}:\d{2})\s+\|\s+(\d{3})\s+\|\s+[^|]+?\|\s+[^|]+?\|\s+([A-Z]+)\s+"([^"]+)"/)
    if (!match) return
    const status = Number(match[3])
    const method = match[4]
    const pathname = match[5].split('?')[0]
    if (method !== 'POST') return
    if (!/^\/(api\/(chat|generate|embed|embeddings)|v1\/(chat\/completions|completions|embeddings))/.test(pathname)) return
    const timestamp = new Date(`${match[1].replace(/\//g, '-')}T${match[2]}`).getTime()
    if (this.replaying || !Number.isFinite(timestamp) || timestamp < this.stats.startedAt - 1500) return
    this.stats.inferenceRequests += 1
    if (status >= 400) {
      this.stats.failedRequests += 1
      this.stats.lastFailedAt = timestamp
      this.stats.lastFailedStatus = status
      this.pushEvent('request-failed', { status }, timestamp)
    }
  }

  consumeTimestampedLine(line, now) {
    const match = line.match(/^time=(\S+)\s+level=(\w+)\s+source=([^\s]+)\s+msg="([^"]*)"/)
    if (!match) return
    const timestamp = Date.parse(match[1])
    const time = Number.isFinite(timestamp) ? timestamp : now
    const level = match[2]
    const message = match[4]
    let loadDuration = null
    if (message.includes('loading model via llama-server') || message === 'starting llama-server') {
      this.stats.lastLoadStartedAt = time
    }
    const durationMatch = message.match(/llama-server started in\s+([\d.]+)\s+seconds/)
    if (durationMatch) {
      loadDuration = Number(durationMatch[1]) * 1000
      this.stats.lastLoadReadyAt = time
      this.stats.lastLoadDurationMs = loadDuration
    }
    if (this.replaying) return
    if (message.includes('aborting completion request due to client closing the connection')) {
      this.stats.cancelledRequests += 1
      this.stats.lastCancelledAt = time
      this.pushEvent('request-cancelled', {}, time)
    }
    if (level === 'ERROR' || level === 'WARN') {
      if (level === 'ERROR') {
        this.stats.logErrors += 1
        this.stats.lastErrorAt = time
      } else {
        this.stats.logWarnings += 1
      }
      this.pushEvent(level === 'ERROR' ? 'log-error' : 'log-warning', { level }, time)
    }
  }

  async update() {
    if (this.updating) return this.updating
    this.updating = this.updateInternal().finally(() => {
      this.updating = null
    })
    return this.updating
  }

  async updateInternal() {
    this.replaying = !this.initialized
    let info
    try {
      info = await stat(this.logPath)
      this.available = true
      this.lastError = null
    } catch (error) {
      this.available = false
      this.lastError = error && error.code ? String(error.code) : 'Log unavailable'
      return
    }
    if (info.size < this.offset) {
      this.reset()
      this.replaying = true
    }
    if (info.size === this.offset) {
      this.initialized = true
      this.replaying = false
      return
    }
    const readOffset = !this.initialized ? Math.max(this.offset, info.size - INITIAL_LOG_TAIL_BYTES) : this.offset
    const length = info.size - readOffset
    if (length <= 0) return
    let handle
    try {
      handle = await open(this.logPath, 'r')
      const buffer = Buffer.alloc(length)
      const { bytesRead } = await handle.read(buffer, 0, length, readOffset)
      const lastNewline = buffer.subarray(0, bytesRead).lastIndexOf(10)
      if (lastNewline < 0) return
      const complete = buffer.subarray(0, lastNewline + 1).toString('utf8')
      this.offset = readOffset + lastNewline + 1
      const now = Date.now()
      const lines = complete.split(/\r?\n/)
      if (readOffset > 0 && !this.initialized) lines.shift()
      for (const line of lines) {
        if (line.startsWith('[GIN]')) this.consumeHttpLine(line)
        else if (line.startsWith('time=')) this.consumeTimestampedLine(line, now)
        else if (line.includes('slot launch_slot_') || line.includes('slot print_timing') || line.includes('slot init_sampler')) this.consumeLine(line, now)
      }
      this.initialized = true
      this.replaying = false
    } catch (error) {
      this.lastError = error && error.code ? String(error.code) : 'Log read failed'
    } finally {
      if (handle) await handle.close().catch(() => {})
    }
  }

  view() {
    const totals = { ...this.totals }
    totals.averageGenerationTps = totals.generationSeconds > 0
      ? Math.round((totals.generatedTokens / totals.generationSeconds) * 100) / 100
      : null
    const now = Date.now()
    let current = null
    for (const [key, live] of this.liveTasks) {
      const staleAfter = live.phase === 'prompt' ? 180000 : 45000
      if (now - live.updatedAt > staleAfter) {
        this.liveTasks.delete(key)
        continue
      }
      if (!current || live.updatedAt >= current.updatedAt) current = live
    }
    if (current && current.phase === 'generating' && current.estimated && current.generationStartedAt) {
      const hint = current.recentTps || current.generationTps
      if (Number.isFinite(hint) && hint > 0) {
        const estimate = Math.floor(Math.max(0, now - current.generationStartedAt) / 1000 * hint)
        if (estimate > current.generatedTokens) current.generatedTokens = estimate
      }
    }
    return {
      available: this.available,
      error: this.lastError,
      live: current
        ? {
            active: true,
            id: current.id,
            phase: current.phase,
            startedAt: current.startedAt,
            updatedAt: current.updatedAt,
            promptStartedAt: current.promptStartedAt,
            generationStartedAt: current.generationStartedAt,
            firstTokenAt: current.firstTokenAt,
            ttftMs: current.ttftMs,
            ttftObservedMs: current.ttftObservedMs,
            queueMs: current.startedAt && current.promptStartedAt ? Math.max(0, current.promptStartedAt - current.startedAt) : null,
            prefillElapsedMs: current.promptMs ?? (current.promptElapsedSec ? current.promptElapsedSec * 1000 : (current.phase === 'prompt' && current.promptStartedAt ? Math.max(0, now - current.promptStartedAt) : null)),
            generationElapsedMs: current.generationStartedAt ? Math.max(0, now - current.generationStartedAt) : null,
            totalElapsedMs: Math.max(0, now - current.startedAt),
            progressAgeMs: Math.max(0, now - current.updatedAt),
            stallThresholdMs: liveStallThreshold(current),
            stalled: !current.estimated && Math.max(0, now - current.updatedAt) > liveStallThreshold(current),
            estimated: Boolean(current.estimated),
            generatedTokens: current.generatedTokens,
            generationTps: current.generationTps,
            recentTps: current.recentTps,
            promptProcessed: current.promptProcessed,
            promptProgress: current.promptProgress,
            promptElapsedSec: current.promptElapsedSec,
            promptTps: current.promptTps,
            promptTokens: current.promptTokens,
            promptMs: current.promptMs,
          }
        : {
            active: false,
            id: null,
            phase: 'idle',
            startedAt: null,
            updatedAt: null,
            generatedTokens: 0,
            generationTps: null,
            recentTps: null,
            estimated: false,
            promptProcessed: 0,
            promptProgress: 0,
            promptElapsedSec: 0,
            promptTps: null,
            promptTokens: null,
            promptMs: null,
            promptStartedAt: null,
            generationStartedAt: null,
            firstTokenAt: null,
            ttftMs: null,
            ttftObservedMs: null,
            queueMs: null,
            prefillElapsedMs: null,
            generationElapsedMs: null,
            totalElapsedMs: null,
            progressAgeMs: null,
            stallThresholdMs: null,
            stalled: false,
          },
      last: this.last ? { ...this.last } : null,
      totals,
      stats: { ...this.stats },
      events: this.events.slice(-120).map(event => ({ ...event })),
    }
  }
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function liveStallThreshold(live) {
  if (live.phase === 'generating') {
    const tps = live.recentTps || live.generationTps || 0
    return clampNumber(tps > 0 ? (20 / tps) * 1000 * 2.5 : 12000, 8000, 60000)
  }
  if (live.phase === 'prompt') {
    const tps = live.promptTps || 0
    return clampNumber(tps > 0 ? (512 / tps) * 1000 * 1.5 : 45000, 8000, 120000)
  }
  return 15000
}

function nvidiaCandidates() {
  if (process.platform === 'win32') {
    const root = process.env.SystemRoot || process.env.WINDIR
    return [
      ...(root ? [path.join(root, 'System32', 'nvidia-smi.exe')] : []),
      'nvidia-smi.exe',
      'nvidia-smi',
    ]
  }
  return ['nvidia-smi']
}

async function queryGpu() {
  const baseArgs = ['--query-gpu=' + GPU_QUERY_BASE, '--format=csv,noheader,nounits']
  const detailedArgs = ['--query-gpu=' + [GPU_QUERY_BASE, ...THROTTLE_FIELDS].join(','), '--format=csv,noheader,nounits']
  let lastError = null
  for (const executable of nvidiaCandidates()) {
    let fields = null
    let detailed = false
    try {
      const { stdout } = await execFileAsync(executable, detailedArgs, {
        timeout: 3000,
        windowsHide: true,
        maxBuffer: 512 * 1024,
      })
      const line = String(stdout).split(/\r?\n/).map(value => value.trim()).find(Boolean)
      if (line) {
        const parsed = line.split(',').map(value => value.trim())
        if (parsed.length >= 18) {
          fields = parsed
          detailed = parsed.length >= 18 + THROTTLE_FIELDS.length
        }
      }
      if (!fields) throw new Error('nvidia-smi returned no GPU rows')
    } catch (error) {
      lastError = error
      if (error && error.code === 'ENOENT') continue
      try {
        const { stdout } = await execFileAsync(executable, baseArgs, {
          timeout: 3000,
          windowsHide: true,
          maxBuffer: 512 * 1024,
        })
        const line = String(stdout).split(/\r?\n/).map(value => value.trim()).find(Boolean)
        if (!line) throw error
        fields = line.split(',').map(value => value.trim())
      } catch {
        break
      }
    }
    if (!fields || fields.length < 18) break
    const active = value => String(value || '').trim().toLowerCase() === 'active'
    const powerReported = numberOrNull(fields[9])
    const powerMax = numberOrNull(fields[10])
    return {
      available: true,
      error: null,
      name: fields[0] || 'NVIDIA GPU',
      driverVersion: fields[1] || null,
      memoryTotalMiB: numberOrNull(fields[2]),
      memoryUsedMiB: numberOrNull(fields[3]),
      memoryFreeMiB: numberOrNull(fields[4]),
      utilizationGpuPct: numberOrNull(fields[5]),
      utilizationMemoryPct: numberOrNull(fields[6]),
      temperatureC: numberOrNull(fields[7]),
      powerDrawW: numberOrNull(fields[8]),
      powerLimitW: powerReported ?? powerMax,
      fanPct: numberOrNull(fields[11]),
      clockGraphicsMHz: numberOrNull(fields[12]),
      clockGraphicsMaxMHz: numberOrNull(fields[13]),
      clockMemoryMHz: numberOrNull(fields[14]),
      clockMemoryMaxMHz: numberOrNull(fields[15]),
      pstate: fields[16] && fields[16] !== '[N/A]' ? fields[16] : null,
      computeMode: fields[17] && fields[17] !== '[N/A]' ? fields[17] : null,
      throttleActiveMask: detailed ? fields[18] || null : null,
      throttleReasons: detailed
        ? {
            gpuIdle: active(fields[19]),
            applicationsClocksSetting: active(fields[20]),
            swPowerCap: active(fields[21]),
            hwSlowdown: active(fields[22]),
            hwThermalSlowdown: active(fields[23]),
            hwPowerBrakeSlowdown: active(fields[24]),
            swThermalSlowdown: active(fields[25]),
            syncBoost: active(fields[26]),
          }
        : null,
    }
  }
  return {
    available: false,
    error: safeErrorCode(lastError),
    name: null,
    driverVersion: null,
    memoryTotalMiB: null,
    memoryUsedMiB: null,
    memoryFreeMiB: null,
    utilizationGpuPct: null,
    utilizationMemoryPct: null,
    temperatureC: null,
    powerDrawW: null,
    powerLimitW: null,
    fanPct: null,
    clockGraphicsMHz: null,
    clockGraphicsMaxMHz: null,
    clockMemoryMHz: null,
    clockMemoryMaxMHz: null,
    pstate: null,
    computeMode: null,
    throttleActiveMask: null,
    throttleReasons: null,
  }
}

async function probeOllama(baseUrl) {
  const base = baseUrl.replace(/\/+$/, '')
  const [psResult, versionResult] = await Promise.allSettled([
    fetchJson(`${base}/api/ps`, 1200),
    fetchJson(`${base}/api/version`, 1200),
  ])
  if (psResult.status === 'rejected') {
    return {
      online: false,
      error: errorText(psResult.reason),
      version: null,
      running: [],
    }
  }
  const mapped = Array.isArray(psResult.value?.models) ? psResult.value.models : []
  const running = mapped.map(model => {
    const size = Number(model.size) || 0
    const sizeVram = Number(model.size_vram) || 0
    const sizeRam = Math.max(0, size - sizeVram)
    return {
      name: model.name || model.model || 'unknown',
      size,
      gpuSharePct: size > 0 ? Math.round((sizeVram / size) * 1000) / 10 : null,
      cpuSharePct: size > 0 ? Math.round((sizeRam / size) * 1000) / 10 : null,
      contextLength: Number(model.context_length) || null,
      expiresAt: model.expires_at || null,
      quantization: model.details?.quantization_level || null,
    }
  })
  return {
    online: true,
    error: null,
    version: versionResult.status === 'fulfilled' ? versionResult.value?.version || null : null,
    running,
  }
}

function safeErrorCode(error) {
  if (error && typeof error === 'object' && error.code) return String(error.code)
  return 'Telemetry unavailable'
}

function mergeEvents(modelEvents, tokenEvents) {
  const merged = []
  for (const event of modelEvents) {
    merged.push({ ...event, id: `m-${event.id}`, source: 'model' })
  }
  for (const event of tokenEvents) {
    merged.push({ ...event, id: `r-${event.id}`, source: 'request' })
  }
  merged.sort((left, right) => (right.t - left.t) || String(right.id).localeCompare(String(left.id)))
  return merged.slice(0, 200)
}

function contextSnapshot(model, live, last) {
  const limit = Number.isFinite(model?.contextLength) && model.contextLength > 0 ? model.contextLength : null
  const active = Boolean(live && live.active)
  const promptTokens = active
    ? (Number.isFinite(live.promptTokens) ? live.promptTokens : Math.max(0, Number(live.promptProcessed) || 0))
    : 0
  const outputTokens = active ? Math.max(0, Number(live.generatedTokens) || 0) : 0
  const usedTokens = promptTokens + outputTokens
  const shape = (inputPrompt, inputOutput) => {
    const used = inputPrompt + inputOutput
    return {
      usedTokens: used,
      promptTokens: inputPrompt,
      outputTokens: inputOutput,
      remainingTokens: limit !== null ? Math.max(0, limit - used) : null,
      usedPct: limit !== null ? pct(used, limit) : null,
    }
  }
  return {
    limit,
    active,
    estimated: Boolean(live?.estimated),
    ...shape(promptTokens, outputTokens),
    last: last
      ? {
          ...shape(Math.max(0, Number(last.promptTokens) || 0), Math.max(0, Number(last.generatedTokens) || 0)),
          completedAt: last.completedAt ?? null,
        }
      : null,
  }
}

function efficiencySnapshot(history, live, gpuPowerW) {
  const powerW = Number.isFinite(gpuPowerW) && gpuPowerW > 0 ? gpuPowerW : null
  const tps = live && live.active && live.phase === 'generating'
    ? (Number.isFinite(live.recentTps) ? live.recentTps : (Number.isFinite(live.generationTps) ? live.generationTps : null))
    : null
  const current = tps !== null && tps > 0 && powerW !== null
    ? {
        tps,
        powerW,
        tokensPerWatt: Math.round((tps / powerW) * 1000) / 1000,
        whPer1000Tokens: Math.round((1000 * powerW / (tps * 3600)) * 1000) / 1000,
      }
    : null

  let tokens = 0
  let energyWh = 0
  let samples = 0
  let windowMs = 0
  for (let index = 1; index < history.length; index += 1) {
    const previous = history[index - 1]
    const currentSample = history[index]
    const dt = currentSample.t - previous.t
    if (!(dt > 0) || dt > 1000) continue
    const sampleTps = currentSample.tokenTps
    const samplePower = currentSample.powerW
    if (!Number.isFinite(sampleTps) || sampleTps <= 0) continue
    if (!Number.isFinite(samplePower) || samplePower <= 0) continue
    tokens += sampleTps * (dt / 1000)
    energyWh += samplePower * (dt / 3600000)
    samples += 1
    windowMs += dt
  }
  const window = tokens > 0 && energyWh > 0
    ? {
        tokens: Math.round(tokens),
        energyWh: Math.round(energyWh * 10000) / 10000,
        durationMs: Math.round(windowMs),
        tokensPerWatt: Math.round((tokens / (energyWh * 3600)) * 1000) / 1000,
        whPer1000Tokens: Math.round((energyWh / tokens) * 1000 * 1000) / 1000,
        samples,
      }
    : null
  return {
    estimated: true,
    current,
    window,
  }
}

function cpuTimes() {
  return os.cpus().map(cpu => {
    let total = 0
    for (const value of Object.values(cpu.times)) total += Number(value) || 0
    return { idle: Number(cpu.times.idle) || 0, total }
  })
}

function cpuUsage(previous, current) {
  let idleDelta = 0
  let totalDelta = 0
  const coresPct = []
  for (let index = 0; index < current.length; index += 1) {
    const before = previous[index]
    const after = current[index]
    if (!before || !after) continue
    const idle = Math.max(0, after.idle - before.idle)
    const total = Math.max(0, after.total - before.total)
    if (total > 0) coresPct.push(Math.round((1 - idle / total) * 1000) / 10)
    idleDelta += idle
    totalDelta += total
  }
  return {
    usagePct: totalDelta > 0 ? clampNumber(Math.round((1 - idleDelta / totalDelta) * 1000) / 10, 0, 100) : null,
    coresPct,
  }
}

function defaultLogCandidates() {
  if (process.platform === 'win32') {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local')
    return [path.join(localAppData, 'Ollama', 'server.log')]
  }
  if (process.platform === 'darwin') {
    return [
      path.join(os.homedir(), 'Library', 'Logs', 'Ollama', 'server.log'),
      path.join(os.homedir(), '.ollama', 'logs', 'server.log'),
    ]
  }
  return [
    path.join(os.homedir(), '.ollama', 'logs', 'server.log'),
    '/var/log/ollama/server.log',
  ]
}

export function createLocalLlmMonitor(config = {}) {
  const ollamaUrl = typeof config.ollamaUrl === 'string' && config.ollamaUrl.trim()
    ? config.ollamaUrl.trim()
    : 'http://127.0.0.1:11434'
  const configuredLogPath = typeof config.logPath === 'string' && config.logPath.trim()
    ? config.logPath.trim()
    : null
  const logCandidates = defaultLogCandidates()
  const logPath = configuredLogPath || logCandidates.find(candidate => existsSync(candidate)) || logCandidates[0]
  const tokenLog = new TokenLogMonitor(logPath)
  const createdAt = Date.now()
  let previousCpu = cpuTimes()
  let latestCpuPct = null
  let latestCorePcts = null
  let inflight = null
  let latest = null
  let latestAt = 0
  let sampleCount = 0
  let history = []
  let sequence = 0
  let mode = 'idle'
  let backgroundStarted = false
  let backgroundTimer = null
  let fastTimer = null
  let fastPreviousCpu = cpuTimes()
  let fastCpuPct = null
  let fastCorePcts = null
  let gpuStream = null
  let fastGpu = null
  let systemSummary = null
  let systemError = null
  let systemPids = new Set()
  let previousProcesses = new Map()
  let previousProcessAt = 0
  let systemTimer = null
  let systemRefresh = null
  let logTimer = null
  let gpuProcesses = null
  const modelEvents = []
  let modelEventSeq = 0
  let previousRunning = null

  function sampleCpu() {
    const current = cpuTimes()
    const sample = cpuUsage(previousCpu, current)
    if (sample.usagePct !== null) latestCpuPct = sample.usagePct
    if (sample.coresPct.length) latestCorePcts = sample.coresPct
    previousCpu = current
  }

  function sampleFastCpu() {
    const current = cpuTimes()
    const sample = cpuUsage(fastPreviousCpu, current)
    if (sample.usagePct !== null) fastCpuPct = sample.usagePct
    if (sample.coresPct.length) fastCorePcts = sample.coresPct
    fastPreviousCpu = current
  }

  function pushModelEvent(type, data, t = Date.now()) {
    modelEvents.push({ id: ++modelEventSeq, t, type, ...data })
    if (modelEvents.length > 200) modelEvents.splice(0, modelEvents.length - 200)
  }

  function recentLoad(now) {
    const stats = tokenLog.stats
    if (!stats.lastLoadReadyAt || !Number.isFinite(stats.lastLoadDurationMs)) return null
    if (!(now >= stats.lastLoadReadyAt && now - stats.lastLoadReadyAt < 600000)) return null
    return { durationMs: stats.lastLoadDurationMs, readyAt: stats.lastLoadReadyAt }
  }

  function processModelChanges(ollama, now) {
    if (!ollama.online) return
    const current = new Map()
    for (const model of ollama.running) current.set(model.name, model)
    const firstObservation = previousRunning === null
    const loadInfo = recentLoad(now)
    for (const [name, model] of current) {
      if (firstObservation || !previousRunning.has(name)) {
        pushModelEvent('model-loaded', {
          model: name,
          initial: firstObservation,
          loadDurationMs: loadInfo ? loadInfo.durationMs : null,
          expiresAt: model.expiresAt || null,
          observedAt: now,
        }, loadInfo ? loadInfo.readyAt : now)
      }
    }
    if (previousRunning) {
      for (const name of previousRunning) {
        if (!current.has(name)) pushModelEvent('model-unloaded', { model: name, initial: false }, now)
      }
    }
    previousRunning = new Set(current.keys())
  }

  function engineBusyFor(model) {
    const cpuValues = systemSummary
      ? systemSummary.processes.filter(process => process.role === 'runner' && Number.isFinite(process.cpuPct)).map(process => process.cpuPct)
      : []
    const runnerCpuPct = cpuValues.length ? cpuValues.reduce((sum, value) => sum + value, 0) : null
    const gpuAttribution = gpuProcesses?.available ? gpuProcesses : null
    const gpuLikely = !model || !Number.isFinite(model.gpuSharePct) || model.gpuSharePct > 1
    const cpuBusy = runnerCpuPct !== null ? runnerCpuPct >= 5 : null
    if (cpuBusy === true) return true
    if (gpuAttribution) {
      const gpuBusy = gpuAttribution.ollama?.processCount > 0 && Number.isFinite(gpuAttribution.ollama?.smPct) && gpuAttribution.ollama.smPct >= 2
      if (gpuBusy) return true
      if (gpuLikely && runnerCpuPct !== null) return false
    }
    if (!gpuLikely && runnerCpuPct !== null) return cpuBusy
    return null
  }

  function systemView() {
    if (!systemSummary) {
      return {
        available: false,
        error: systemError,
        sampledAt: null,
        memory: null,
        processes: [],
        totals: null,
      }
    }
    return {
      ...systemSummary,
      available: true,
      error: systemError || null,
      memory: systemSummary.memory ? { ...systemSummary.memory } : null,
      processes: systemSummary.processes.map(process => ({ ...process })),
      totals: systemSummary.totals ? { ...systemSummary.totals } : null,
    }
  }

  function refreshSystemTelemetry() {
    if (systemRefresh) return systemRefresh
    systemRefresh = (async () => {
      const raw = await querySystemTelemetry()
      if (!raw.available) {
        systemError = raw.error || 'Telemetry unavailable'
        return
      }
      const now = Date.now()
      const summary = summarizeSystemTelemetry(raw, previousProcesses, previousProcessAt, now)
      previousProcesses = new Map(raw.processes.map(process => [process.pid, { cpuSeconds: process.cpuSeconds }]))
      previousProcessAt = now
      systemPids = new Set(raw.processes.map(process => process.pid))
      systemSummary = summary
      systemError = null
    })().catch(error => {
      systemError = safeErrorCode(error)
    }).finally(() => {
      systemRefresh = null
    })
    return systemRefresh
  }

  function startSystemSampler() {
    if (systemTimer) return
    refreshSystemTelemetry()
    systemTimer = setInterval(refreshSystemTelemetry, SYSTEM_SAMPLE_MS)
    systemTimer.unref?.()
  }

  function startLogUpdates() {
    if (logTimer) return
    tokenLog.update().catch(() => {})
    logTimer = setInterval(() => {
      tokenLog.update().catch(() => {})
    }, LOG_UPDATE_MS)
    logTimer.unref?.()
  }

  function handleGpuLine(line) {
    const fields = line.split(',').map(value => value.trim())
    if (fields.length < 3) return
    const utilizationGpuPct = numberOrNull(fields[0])
    const memoryUsedMiB = numberOrNull(fields[1])
    const temperatureC = numberOrNull(fields[2])
    if ([utilizationGpuPct, memoryUsedMiB, temperatureC].every(value => value === null)) return
    fastGpu = { utilizationGpuPct, memoryUsedMiB, temperatureC, at: Date.now() }
  }

  function startGpuStream() {
    if (gpuStream) return
    const executable = nvidiaCandidates().find(candidate => candidate === 'nvidia-smi' || existsSync(candidate))
    if (!executable) return
    try {
      const child = spawn(executable, [
        '--query-gpu=utilization.gpu,memory.used,temperature.gpu',
        '--format=csv,noheader,nounits',
        '--loop-ms=16',
      ], { windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] })
      gpuStream = child
      let buffer = ''
      child.stdout.setEncoding('utf8')
      child.stdout.on('data', chunk => {
        buffer += chunk
        let newline = buffer.indexOf('\n')
        while (newline >= 0) {
          const line = buffer.slice(0, newline).trim()
          buffer = buffer.slice(newline + 1)
          if (line) handleGpuLine(line)
          newline = buffer.indexOf('\n')
        }
      })
      const clear = () => {
        if (gpuStream === child) {
          gpuStream = null
          fastGpu = null
        }
      }
      child.on('error', clear)
      child.on('exit', clear)
      child.unref?.()
    } catch {
      gpuStream = null
    }
  }

  function fastTick() {
    if (!backgroundStarted || mode !== 'running') return
    const now = Date.now()
    const base = latest?.gpu
    const fast = fastGpu
    const gpuUtil = fast?.utilizationGpuPct ?? (base?.available ? base.utilizationGpuPct : null)
    const memoryUsed = fast?.memoryUsedMiB ?? (base?.available ? base.memoryUsedMiB : null)
    const memoryTotal = base?.available ? base.memoryTotalMiB : null
    const vramPct = Number.isFinite(memoryUsed) && Number.isFinite(memoryTotal) && memoryTotal > 0
      ? Math.min(100, Math.max(0, Math.round((memoryUsed / memoryTotal) * 1000) / 10))
      : null
    const temp = fast?.temperatureC ?? (base?.available ? base.temperatureC : null)
    const powerW = base?.available && Number.isFinite(base.powerDrawW) ? base.powerDrawW : null
    const powerPct = Number.isFinite(powerW) && Number.isFinite(base?.powerLimitW) && base.powerLimitW > 0
      ? Math.min(100, Math.max(0, Math.round((powerW / base.powerLimitW) * 1000) / 10))
      : null
    const ramPct = systemSummary?.memory?.physicalUsedPct ?? latest?.memory?.usedPct ?? null
    sampleFastCpu()
    const live = tokenLog.view().live
    history.push({
      seq: ++sequence,
      t: now,
      gpuUtil,
      vramPct,
      temp,
      cpu: fastCpuPct,
      ramPct,
      powerW,
      powerPct,
      tokenTps: live.active && live.phase === 'generating' ? live.recentTps : null,
      liveId: live.active ? live.id : null,
      livePhase: live.active ? live.phase : 'idle',
    })
    const cutoff = now - HISTORY_RETENTION_MS
    while (history.length && (history[0].t < cutoff || history.length > MAX_HISTORY_SAMPLES)) history.shift()
  }

  function ensureFastRecorder() {
    if (!backgroundStarted || mode !== 'running') return
    if (!fastTimer) {
      fastPreviousCpu = cpuTimes()
      fastCpuPct = null
      fastCorePcts = null
      fastTimer = setInterval(fastTick, TREND_TIMER_MS)
      fastTimer.unref?.()
    }
    if (!gpuStream) startGpuStream()
  }

  function stopFastRecorder() {
    if (fastTimer) {
      clearInterval(fastTimer)
      fastTimer = null
    }
    if (gpuStream) {
      const child = gpuStream
      gpuStream = null
      try { child.kill() } catch { /* already stopped */ }
    }
    fastGpu = null
    fastCpuPct = null
    fastCorePcts = null
  }

  async function collect() {
    const startedAt = Date.now()
    if (!systemSummary && !systemRefresh) refreshSystemTelemetry()
    const [gpu, ollama, gpuProcessResult] = await Promise.all([
      queryGpu(),
      probeOllama(ollamaUrl),
      queryGpuProcesses(systemPids),
      tokenLog.update(),
    ])
    gpuProcesses = gpuProcessResult
    processModelChanges(ollama, Date.now())
    sampleCpu()
    const totalMemory = os.totalmem()
    const freeMemory = os.freemem()
    const usedMemory = Math.max(0, totalMemory - freeMemory)
    sampleCount += 1
    const tokenView = tokenLog.view()
    const tokens = {
      available: tokenView.available,
      error: tokenView.error,
      live: tokenView.live,
    }
    const hasRunningModel = Boolean(ollama.online && ollama.running.length > 0)
    mode = hasRunningModel ? 'running' : 'idle'
    if (hasRunningModel && backgroundStarted) ensureFastRecorder()
    else stopFastRecorder()
    return {
      schemaVersion: 5,
      collectedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      ollama,
      gpu,
      gpuProcesses,
      cpu: {
        usagePct: latestCpuPct,
        coresPct: latestCorePcts ? latestCorePcts.slice() : [],
        logicalCount: os.cpus().length,
      },
      memory: {
        totalBytes: totalMemory,
        usedBytes: usedMemory,
        usedPct: totalMemory > 0 ? Math.round((usedMemory / totalMemory) * 1000) / 10 : null,
      },
      system: systemView(),
      tokens,
      monitor: {
        createdAt,
        sampleCount,
        sampleIntervalMs: TREND_INTERVAL_MS,
        telemetryIntervalMs: SAMPLE_INTERVAL_MS,
        systemSampleIntervalMs: SYSTEM_SAMPLE_MS,
        historyRetentionMs: HISTORY_RETENTION_MS,
        recording: backgroundStarted && hasRunningModel,
      },
    }
  }

  function present(base) {
    const cutoff = Date.now() - HISTORY_RETENTION_MS
    while (history.length && history[0].t < cutoff) history.shift()
    const span = history.length > 1 ? history[history.length - 1].t - history[0].t : 0
    const measuredInterval = span > 0 ? Math.max(5, Math.round(span / (history.length - 1))) : TREND_INTERVAL_MS
    const tokenView = tokenLog.view()
    const activeModel = base.ollama?.online && Array.isArray(base.ollama.running) ? base.ollama.running[0] || null : null
    const tokens = {
      available: tokenView.available,
      error: tokenView.error,
      live: tokenView.live,
      last: tokenView.last,
      stats: { ...tokenView.stats },
    }
    if (tokens.live?.active && (tokens.live.phase === 'generating' || tokens.live.phase === 'prompt')) {
      const age = Number.isFinite(tokens.live.progressAgeMs) ? tokens.live.progressAgeMs : 0
      const threshold = Number.isFinite(tokens.live.stallThresholdMs) ? tokens.live.stallThresholdMs : 12000
      const busy = engineBusyFor(activeModel)
      tokens.live.engineBusy = busy
      tokens.live.activityKnown = busy !== null
      const overThreshold = age > threshold
      if (busy !== null) tokens.live.stalled = Boolean(overThreshold && busy === false)
      else if (!tokens.live.estimated) tokens.live.stalled = Boolean(overThreshold)
      else tokens.live.stalled = false
    }
    const coresPct = mode === 'running' && fastCorePcts?.length
      ? fastCorePcts
      : (latestCorePcts || base.cpu?.coresPct || [])
    const cpuUsagePct = mode === 'running' && Number.isFinite(fastCpuPct)
      ? fastCpuPct
      : (latestCpuPct ?? base.cpu?.usagePct ?? null)
    return {
      ...base,
      cpu: {
        usagePct: cpuUsagePct,
        coresPct: coresPct.slice(),
        logicalCount: os.cpus().length,
      },
      system: systemView(),
      gpuProcesses: gpuProcesses || base.gpuProcesses || null,
      tokens,
      context: contextSnapshot(activeModel, tokenView.live, tokenView.last),
      efficiency: efficiencySnapshot(history, tokenView.live, base.gpu?.powerDrawW),
      events: mergeEvents(modelEvents, tokenView.events),
      history: history.map(item => ({ ...item })),
      monitor: {
        ...base.monitor,
        sampleIntervalMs: measuredInterval,
        historyLength: history.length,
        recording: backgroundStarted && mode === 'running',
      },
    }
  }

  function runCollect() {
    if (inflight) return inflight
    inflight = collect().then(result => {
      latest = result
      latestAt = Date.now()
      return result
    }).finally(() => {
      inflight = null
    })
    return inflight
  }

  async function snapshot() {
    if (latest && Date.now() - latestAt < SNAPSHOT_CACHE_MS) return present(latest)
    const result = await runCollect()
    return present(result)
  }

  async function hasRunningModel() {
    try {
      const base = ollamaUrl.replace(/\/+$/, '')
      const value = await fetchJson(`${base}/api/ps`, 1200)
      return Array.isArray(value?.models) && value.models.length > 0
    } catch {
      return false
    }
  }

  function scheduleBackground(delay) {
    if (!backgroundStarted) return
    if (backgroundTimer) clearTimeout(backgroundTimer)
    backgroundTimer = setTimeout(backgroundTick, delay)
    backgroundTimer.unref?.()
  }

  async function backgroundTick() {
    backgroundTimer = null
    if (!backgroundStarted) return
    const startedAt = Date.now()
    try {
      if (mode === 'idle') {
        if (await hasRunningModel()) {
          mode = 'running'
          await runCollect()
        } else {
          sampleCpu()
        }
      } else {
        const result = await runCollect()
        if (!result.ollama.online || result.ollama.running.length === 0) mode = 'idle'
      }
    } catch {
      mode = 'idle'
      stopFastRecorder()
    } finally {
      if (backgroundStarted) {
        const interval = mode === 'running' ? SAMPLE_INTERVAL_MS : IDLE_POLL_MS
        scheduleBackground(Math.max(100, interval - (Date.now() - startedAt)))
      }
    }
  }

  function start() {
    if (backgroundStarted) return
    backgroundStarted = true
    startLogUpdates()
    startSystemSampler()
    scheduleBackground(0)
  }

  function stop() {
    backgroundStarted = false
    stopFastRecorder()
    if (logTimer) {
      clearInterval(logTimer)
      logTimer = null
    }
    if (systemTimer) {
      clearInterval(systemTimer)
      systemTimer = null
    }
    previousProcesses = new Map()
    previousProcessAt = 0
    if (backgroundTimer) {
      clearTimeout(backgroundTimer)
      backgroundTimer = null
    }
  }

  return { snapshot, start, stop }
}

function pct(part, whole) {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0) return null
  return Math.min(100, Math.max(0, Math.round((part / whole) * 1000) / 10))
}
