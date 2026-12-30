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

const execFileAsync = promisify(execFile)

const SAMPLE_INTERVAL_MS = 1000
const TREND_INTERVAL_MS = 1000 / 30
const TREND_TIMER_MS = 30
const IDLE_POLL_MS = 2000
const HISTORY_RETENTION_MS = 190000
const MAX_HISTORY_SAMPLES = 6200
const SNAPSHOT_CACHE_MS = 850

const GPU_QUERY = [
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
  }

  liveFor(task, now) {
    let live = this.liveTasks.get(task.key)
    if (!live) {
      live = {
        id: task.key,
        slot: task.slot,
        task: task.task,
        phase: 'prompt',
        startedAt: now,
        updatedAt: now,
        promptProcessed: 0,
        promptProgress: 0,
        promptElapsedSec: 0,
        promptTps: null,
        promptTokens: null,
        promptMs: null,
        generatedTokens: 0,
        generationTps: null,
        recentTps: null,
      }
      this.liveTasks.set(task.key, live)
    }
    return live
  }

  consumeLine(line, now = Date.now()) {
    const taskMatch = line.match(/slot print_timing:\s*id\s*(\d+)\s*\|\s*task\s*(\d+)\s*\|/)
    const task = taskMatch
      ? { key: `${taskMatch[1]}:${taskMatch[2]}`, slot: Number(taskMatch[1]), task: Number(taskMatch[2]) }
      : null

    const promptProgress = line.match(/prompt processing,\s*n_tokens\s*=\s*(\d+),\s*progress\s*=\s*([\d.]+),\s*t\s*=\s*([\d.]+)\s*s\s*\/\s*([\d.]+)\s*tokens per second/)
    if (promptProgress && task) {
      const live = this.liveFor(task, now)
      live.phase = 'prompt'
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
      live.phase = 'generating'
      live.generatedTokens = Number(generationProgress[1])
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
    this.last = {
      generatedTokens,
      promptTokens: prompt.promptTokens,
      generationMs,
      promptMs: prompt.promptMs,
      generationTps,
      promptTps: prompt.promptTps,
      completedAt: now,
    }
    if (task) this.liveTasks.delete(task.key)
  }

  async update() {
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
    if (info.size < this.offset) this.reset()
    if (info.size === this.offset) return
    const length = info.size - this.offset
    if (length <= 0) return
    let handle
    try {
      handle = await open(this.logPath, 'r')
      const buffer = Buffer.alloc(length)
      const { bytesRead } = await handle.read(buffer, 0, length, this.offset)
      const lastNewline = buffer.subarray(0, bytesRead).lastIndexOf(10)
      if (lastNewline < 0) return
      const complete = buffer.subarray(0, lastNewline + 1).toString('utf8')
      this.offset += lastNewline + 1
      const now = Date.now()
      for (const line of complete.split(/\r?\n/)) {
        if (line.includes('slot print_timing')) this.consumeLine(line, now)
      }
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
            promptProcessed: 0,
            promptProgress: 0,
            promptElapsedSec: 0,
            promptTps: null,
            promptTokens: null,
            promptMs: null,
          },
      last: this.last ? { ...this.last } : null,
      totals,
    }
  }
}

function clampNumber(value, min, max) {
  return Math.min(max, Math.max(min, value))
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
  const args = ['--query-gpu=' + GPU_QUERY, '--format=csv,noheader,nounits']
  let lastError = null
  for (const executable of nvidiaCandidates()) {
    try {
      const { stdout } = await execFileAsync(executable, args, {
        timeout: 3000,
        windowsHide: true,
        maxBuffer: 512 * 1024,
      })
      const line = String(stdout).split(/\r?\n/).map(value => value.trim()).find(Boolean)
      if (!line) throw new Error('nvidia-smi returned no GPU rows')
      const fields = line.split(',').map(value => value.trim())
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
      }
    } catch (error) {
      lastError = error
      if (error && error.code === 'ENOENT') continue
      break
    }
  }
  return {
    available: false,
    error: errorText(lastError),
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

function cpuTimes() {
  let idle = 0
  let total = 0
  for (const cpu of os.cpus()) {
    for (const value of Object.values(cpu.times)) total += Number(value) || 0
    idle += Number(cpu.times.idle) || 0
  }
  return { idle, total }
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
  let gpuStream = null
  let fastGpu = null

  function sampleCpu() {
    const current = cpuTimes()
    const idleDelta = current.idle - previousCpu.idle
    const totalDelta = current.total - previousCpu.total
    if (totalDelta > 0) {
      latestCpuPct = Math.max(0, Math.min(100, Math.round((1 - idleDelta / totalDelta) * 1000) / 10))
    }
    previousCpu = current
  }

  function sampleFastCpu() {
    const current = cpuTimes()
    const idleDelta = current.idle - fastPreviousCpu.idle
    const totalDelta = current.total - fastPreviousCpu.total
    if (totalDelta > 0) {
      fastCpuPct = Math.max(0, Math.min(100, Math.round((1 - idleDelta / totalDelta) * 1000) / 10))
    }
    fastPreviousCpu = current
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
    sampleFastCpu()
    const live = tokenLog.view().live
    history.push({
      seq: ++sequence,
      t: now,
      gpuUtil,
      vramPct,
      temp,
      cpu: fastCpuPct,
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
  }

  async function collect() {
    const startedAt = Date.now()
    const [gpu, ollama] = await Promise.all([queryGpu(), probeOllama(ollamaUrl)])
    await tokenLog.update()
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
      schemaVersion: 4,
      collectedAt: Date.now(),
      durationMs: Date.now() - startedAt,
      ollama,
      gpu,
      cpu: { usagePct: latestCpuPct },
      memory: {
        totalBytes: totalMemory,
        usedBytes: usedMemory,
        usedPct: totalMemory > 0 ? Math.round((usedMemory / totalMemory) * 1000) / 10 : null,
      },
      tokens,
      monitor: {
        createdAt,
        sampleCount,
        sampleIntervalMs: TREND_INTERVAL_MS,
        telemetryIntervalMs: SAMPLE_INTERVAL_MS,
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
    return {
      ...base,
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
    scheduleBackground(0)
  }

  function stop() {
    backgroundStarted = false
    stopFastRecorder()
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
