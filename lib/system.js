/**
 * OS and GPU process telemetry used by the local LLM monitor.
 *
 * Only aggregate values and generic Ollama process roles leave this module.
 * Executable paths, unrelated process names and raw command output are never
 * included in a snapshot.
 */
import { execFile } from 'node:child_process'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

function numberOrNull(value) {
  if (value === undefined || value === null) return null
  const text = String(value).trim()
  if (!text || text === '-' || /n\/?a/i.test(text)) return null
  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : null
}

function clampPercent(value) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value * 10) / 10)) : null
}

function percent(part, whole) {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole <= 0) return null
  return Math.round((part / whole) * 1000) / 10
}

function safeError(error) {
  if (error && typeof error === 'object' && error.code) return String(error.code)
  return 'Telemetry unavailable'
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

export function roleForProcessName(name) {
  const base = path.basename(String(name || '').trim()).toLowerCase()
  if (!base) return null
  if (base.includes('llama-server') || base.includes('llama_server')) return 'runner'
  if (base === 'ollama app.exe' || base === 'ollama app' || base.startsWith('ollama app.')) return 'app'
  if (base === 'ollama.exe' || base === 'ollama') return 'server'
  return null
}

function parsePmon(output) {
  const rows = []
  for (const rawLine of String(output || '').split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const fields = line.split(/\s+/)
    if (fields.length < 5) continue
    if (!/^\d+$/.test(fields[0]) || !/^\d+$/.test(fields[1])) continue
    if (!/^[CG]/.test(fields[2])) continue
    const gpu = Number(fields[0])
    const pid = Number(fields[1])
    const smPct = numberOrNull(fields[3])
    const memoryPct = numberOrNull(fields[4])
    const command = fields.slice(9).join(' ')
    if (!Number.isFinite(gpu) || !Number.isFinite(pid)) continue
    if (smPct === null && memoryPct === null) continue
    rows.push({ gpu, pid, type: fields[2], smPct, memoryPct, command })
  }
  return rows
}

function sumKnown(values) {
  let total = 0
  let seen = false
  for (const value of values) {
    if (!Number.isFinite(value)) continue
    total += value
    seen = true
  }
  return seen ? total : null
}

/**
 * Reads the per-process compute and memory-bandwidth activity printed by
 * `nvidia-smi pmon -c 1`. The one-shot plain form is important: extra pmon
 * switches can keep older drivers waiting indefinitely.
 */
export async function queryGpuProcesses(ollamaPids) {
  const pids = ollamaPids instanceof Set ? ollamaPids : new Set(Array.isArray(ollamaPids) ? ollamaPids : [])
  let lastError = null
  for (const executable of nvidiaCandidates()) {
    let stdout = ''
    try {
      const result = await execFileAsync(executable, ['pmon', '-c', '1'], {
        timeout: 2800,
        windowsHide: true,
        maxBuffer: 512 * 1024,
      })
      stdout = result.stdout
    } catch (error) {
      lastError = error
      if (error && typeof error.stdout === 'string') stdout = error.stdout
      if (error && error.code === 'ENOENT') continue
    }
    if (!stdout || !/#\s*gpu|^\s*\d+\s+\d+\s+[CG]/m.test(stdout)) {
      if (!lastError) lastError = new Error('No GPU process rows')
      continue
    }
    const parsed = parsePmon(stdout)
    const gpuIds = [...new Set(parsed.map(row => row.gpu))].sort((a, b) => a - b)
    const primaryGpu = gpuIds.length ? gpuIds[0] : 0
    const rows = parsed.filter(row => row.gpu === primaryGpu)
    const ollamaRows = []
    const otherRows = []
    for (const row of rows) {
      const looksLikeRunner = /llama-server|llama_server|ollama/i.test(row.command)
      if (pids.has(row.pid) || (!pids.size && looksLikeRunner)) {
        ollamaRows.push({
          role: 'runner',
          smPct: clampPercent(row.smPct),
          memoryPct: clampPercent(row.memoryPct),
        })
      } else {
        otherRows.push(row)
      }
    }
    const sum = key => clampPercent(sumKnown(rows.map(row => row[key])))
    const otherSm = clampPercent(sumKnown(otherRows.map(row => row.smPct)))
    const otherMemory = clampPercent(sumKnown(otherRows.map(row => row.memoryPct)))
    return {
      available: true,
      error: null,
      sampledAt: Date.now(),
      ollama: {
        processCount: ollamaRows.length,
        smPct: clampPercent(sumKnown(ollamaRows.map(row => row.smPct))),
        memoryPct: clampPercent(sumKnown(ollamaRows.map(row => row.memoryPct))),
        processes: ollamaRows,
      },
      others: {
        processCount: otherRows.length,
        smPct: otherSm,
        memoryPct: otherMemory,
      },
      total: {
        smPct: sum('smPct'),
        memoryPct: sum('memoryPct'),
      },
    }
  }
  return {
    available: false,
    error: safeError(lastError),
    sampledAt: Date.now(),
    ollama: { processCount: 0, smPct: null, memoryPct: null, processes: [] },
    others: { processCount: 0, smPct: null, memoryPct: null },
    total: { smPct: null, memoryPct: null },
  }
}

function windowsScript() {
  return [
    "$ErrorActionPreference='SilentlyContinue'",
    '$os=Get-CimInstance Win32_OperatingSystem',
    '$pf=@(Get-CimInstance Win32_PageFileUsage)',
    "$procs=@(Get-CimInstance Win32_Process -Filter \"Name LIKE '%ollama%' OR Name LIKE '%llama-server%'\" | Select-Object ProcessId,ParentProcessId,Name,KernelModeTime,UserModeTime,WorkingSetSize)",
    "[pscustomobject]@{ visibleTotalKB=[double]$os.TotalVisibleMemorySize; visibleFreeKB=[double]$os.FreePhysicalMemory; virtualTotalKB=[double]$os.TotalVirtualMemorySize; virtualFreeKB=[double]$os.FreeVirtualMemory; pageFileAllocatedMB=[double](($pf | Measure-Object -Property AllocatedBaseSize -Sum).Sum); pageFileUsedMB=[double](($pf | Measure-Object -Property CurrentUsage -Sum).Sum); processes=@($procs | ForEach-Object { [pscustomobject]@{ pid=[int]$_.ProcessId; parentPid=[int]$_.ParentProcessId; name=[string]$_.Name; cpuSeconds=([double]$_.KernelModeTime+[double]$_.UserModeTime)/10000000.0; memoryBytes=[double]$_.WorkingSetSize } }) } | ConvertTo-Json -Compress -Depth 5",
  ].join('; ')
}

function parseCpuTime(text) {
  let value = String(text || '').trim()
  if (!value) return null
  let days = 0
  if (value.includes('-')) {
    const parts = value.split('-')
    days = Number(parts[0]) || 0
    value = parts.slice(1).join('-')
  }
  const pieces = value.split(':').map(Number)
  if (!pieces.length || pieces.some(piece => !Number.isFinite(piece))) return null
  let seconds = 0
  for (const piece of pieces) seconds = seconds * 60 + piece
  return days * 86400 + seconds
}

async function queryPosixProcesses() {
  const args = process.platform === 'darwin'
    ? ['-axo', 'pid=,comm=,rss=,time=']
    : ['-eo', 'pid=,comm=,rss=,time=']
  const { stdout } = await execFileAsync('ps', args, {
    timeout: 2500,
    maxBuffer: 1024 * 1024,
  })
  const processes = []
  for (const line of String(stdout).split(/\r?\n/)) {
    const match = line.match(/^\s*(\d+)\s+(\S+)\s+(\d+)\s+(\S+)/)
    if (!match) continue
    const role = roleForProcessName(match[2])
    if (!role) continue
    const memoryKb = Number(match[3])
    const cpuSeconds = parseCpuTime(match[4])
    if (!Number.isFinite(memoryKb) || cpuSeconds === null) continue
    processes.push({
      pid: Number(match[1]),
      role,
      cpuSeconds,
      memoryBytes: memoryKb * 1024,
    })
  }
  return processes
}

function readMeminfo(text) {
  const values = {}
  for (const line of String(text || '').split(/\r?\n/)) {
    const match = line.match(/^([A-Za-z0-9_()]+):\s+(\d+)(?:\s+kB)?/)
    if (match) values[match[1]] = Number(match[2]) * 1024
  }
  return values
}

async function queryLinuxMemory() {
  const { readFile } = await import('node:fs/promises')
  const values = readMeminfo(await readFile('/proc/meminfo', 'utf8'))
  const total = values.MemTotal || os.totalmem()
  const available = values.MemAvailable ?? (os.freemem())
  const used = Math.max(0, total - available)
  const swapTotal = values.SwapTotal ?? null
  const swapUsed = Number.isFinite(swapTotal) && Number.isFinite(values.SwapFree) ? Math.max(0, swapTotal - values.SwapFree) : null
  return {
    physicalTotalBytes: total,
    physicalAvailableBytes: available,
    physicalUsedBytes: used,
    physicalUsedPct: percent(used, total),
    commitTotalBytes: values.CommitLimit ?? null,
    commitUsedBytes: values.Committed_AS ?? null,
    commitAvailableBytes: Number.isFinite(values.CommitLimit) && Number.isFinite(values.Committed_AS) ? Math.max(0, values.CommitLimit - values.Committed_AS) : null,
    commitUsedPct: percent(values.Committed_AS, values.CommitLimit),
    pageFileTotalBytes: null,
    pageFileUsedBytes: null,
    pageFileUsedPct: null,
    swapTotalBytes: swapTotal,
    swapUsedBytes: swapUsed,
    swapUsedPct: percent(swapUsed, swapTotal),
    source: 'proc-meminfo',
  }
}

async function queryDarwinMemory() {
  const total = os.totalmem()
  const available = os.freemem()
  const used = Math.max(0, total - available)
  let swapTotalBytes = null
  let swapUsedBytes = null
  try {
    const { stdout } = await execFileAsync('sysctl', ['-n', 'vm.swapusage'], { timeout: 1800, maxBuffer: 64 * 1024 })
    const totalMatch = String(stdout).match(/total\s*=\s*([\d.]+)([KMG])/i)
    const usedMatch = String(stdout).match(/used\s*=\s*([\d.]+)([KMG])/i)
    const units = { K: 1024, M: 1048576, G: 1073741824 }
    if (totalMatch) swapTotalBytes = Number(totalMatch[1]) * units[totalMatch[2].toUpperCase()]
    if (usedMatch) swapUsedBytes = Number(usedMatch[1]) * units[usedMatch[2].toUpperCase()]
  } catch {
    // Swap telemetry is optional on macOS.
  }
  return {
    physicalTotalBytes: total,
    physicalAvailableBytes: available,
    physicalUsedBytes: used,
    physicalUsedPct: percent(used, total),
    commitTotalBytes: null,
    commitUsedBytes: null,
    commitAvailableBytes: null,
    commitUsedPct: null,
    pageFileTotalBytes: swapTotalBytes,
    pageFileUsedBytes: swapUsedBytes,
    pageFileUsedPct: percent(swapUsedBytes, swapTotalBytes),
    swapTotalBytes,
    swapUsedBytes,
    swapUsedPct: percent(swapUsedBytes, swapTotalBytes),
    source: 'macos',
  }
}

function readWindowsResult(parsed) {
  const physicalTotalBytes = Number(parsed.visibleTotalKB) * 1024
  const physicalAvailableBytes = Number(parsed.visibleFreeKB) * 1024
  const physicalUsedBytes = Math.max(0, physicalTotalBytes - physicalAvailableBytes)
  const commitTotalBytes = Number(parsed.virtualTotalKB) * 1024
  const commitFreeBytes = Number(parsed.virtualFreeKB) * 1024
  const commitUsedBytes = Math.max(0, commitTotalBytes - commitFreeBytes)
  const pageFileTotalBytes = Number(parsed.pageFileAllocatedMB) * 1048576
  const pageFileUsedBytes = Number(parsed.pageFileUsedMB) * 1048576
  return {
    memory: {
      physicalTotalBytes: Number.isFinite(physicalTotalBytes) ? physicalTotalBytes : null,
      physicalAvailableBytes: Number.isFinite(physicalAvailableBytes) ? physicalAvailableBytes : null,
      physicalUsedBytes: Number.isFinite(physicalUsedBytes) ? physicalUsedBytes : null,
      physicalUsedPct: percent(physicalUsedBytes, physicalTotalBytes),
      commitTotalBytes: Number.isFinite(commitTotalBytes) ? commitTotalBytes : null,
      commitUsedBytes: Number.isFinite(commitUsedBytes) ? commitUsedBytes : null,
      commitAvailableBytes: Number.isFinite(commitFreeBytes) ? commitFreeBytes : null,
      commitUsedPct: percent(commitUsedBytes, commitTotalBytes),
      pageFileTotalBytes: Number.isFinite(pageFileTotalBytes) ? pageFileTotalBytes : null,
      pageFileUsedBytes: Number.isFinite(pageFileUsedBytes) ? pageFileUsedBytes : null,
      pageFileUsedPct: percent(pageFileUsedBytes, pageFileTotalBytes),
      swapTotalBytes: null,
      swapUsedBytes: null,
      swapUsedPct: null,
      source: 'windows-cim',
    },
    processes: Array.isArray(parsed.processes) ? parsed.processes : (parsed.processes ? [parsed.processes] : []),
  }
}

/**
 * Reads physical memory, commit, swap/pagefile and Ollama-related processes.
 * Returns `{ available: false }` instead of throwing when an OS probe is not
 * supported or is temporarily busy.
 */
export async function querySystemTelemetry() {
  const sampledAt = Date.now()
  try {
    if (process.platform === 'win32') {
      const { stdout } = await execFileAsync('powershell.exe', [
        '-NoProfile',
        '-NonInteractive',
        '-Command',
        windowsScript(),
      ], {
        timeout: 6500,
        windowsHide: true,
        maxBuffer: 768 * 1024,
      })
      const line = String(stdout).split(/\r?\n/).map(value => value.trim()).filter(value => value.startsWith('{')).pop()
      if (!line) throw new Error('Empty OS telemetry result')
      const parsed = JSON.parse(line)
      const { memory, processes } = readWindowsResult(parsed)
      return {
        available: true,
        error: null,
        sampledAt,
        memory,
        processes: processes.map(process => ({
          pid: Number(process.pid),
          parentPid: Number(process.parentPid),
          role: roleForProcessName(process.name),
          name: String(process.name || ''),
          cpuSeconds: Number(process.cpuSeconds),
          memoryBytes: Number(process.memoryBytes),
        })).filter(process => process.role && Number.isFinite(process.cpuSeconds) && Number.isFinite(process.memoryBytes)),
      }
    }

    let memory
    if (process.platform === 'linux') memory = await queryLinuxMemory()
    else if (process.platform === 'darwin') memory = await queryDarwinMemory()
    else memory = {
      physicalTotalBytes: os.totalmem(),
      physicalAvailableBytes: os.freemem(),
      physicalUsedBytes: Math.max(0, os.totalmem() - os.freemem()),
      physicalUsedPct: percent(os.totalmem() - os.freemem(), os.totalmem()),
      commitTotalBytes: null,
      commitUsedBytes: null,
      commitAvailableBytes: null,
      commitUsedPct: null,
      pageFileTotalBytes: null,
      pageFileUsedBytes: null,
      pageFileUsedPct: null,
      swapTotalBytes: null,
      swapUsedBytes: null,
      swapUsedPct: null,
      source: 'os',
    }
    let processes = []
    try {
      processes = await queryPosixProcesses()
    } catch {
      // Process attribution is optional when ps is unavailable.
    }
    return {
      available: true,
      error: null,
      sampledAt,
      memory,
      processes: processes.map(process => ({
        pid: process.pid,
        parentPid: null,
        role: process.role,
        name: process.role,
        cpuSeconds: process.cpuSeconds,
        memoryBytes: process.memoryBytes,
      })),
    }
  } catch (error) {
    return {
      available: false,
      error: safeError(error),
      sampledAt,
      memory: null,
      processes: [],
    }
  }
}

/**
 * Converts raw cumulative process CPU seconds to a percentage of the whole
 * machine and removes process identifiers/raw names from the result.
 */
export function summarizeSystemTelemetry(raw, previousProcesses, previousAt, now = Date.now()) {
  const logicalCount = Math.max(1, os.cpus().length)
  const elapsed = previousAt ? (now - previousAt) / 1000 : 0
  const previous = previousProcesses instanceof Map ? previousProcesses : new Map()
  const processes = (raw.processes || [])
    .filter(process => process.role)
    .map(process => {
      const before = previous.get(process.pid)
      let cpuPct = null
      if (before && elapsed > 0.05 && Number.isFinite(before.cpuSeconds) && Number.isFinite(process.cpuSeconds) && process.cpuSeconds >= before.cpuSeconds) {
        cpuPct = clampPercent(((process.cpuSeconds - before.cpuSeconds) / elapsed / logicalCount) * 100)
      }
      return {
        role: process.role,
        cpuPct,
        memoryBytes: Number.isFinite(process.memoryBytes) ? process.memoryBytes : null,
        memoryPct: raw.memory ? percent(process.memoryBytes, raw.memory.physicalTotalBytes) : null,
      }
    })
  const cpuValues = processes.map(process => process.cpuPct).filter(Number.isFinite)
  const memoryValues = processes.map(process => process.memoryBytes).filter(Number.isFinite)
  return {
    available: true,
    error: null,
    sampledAt: now,
    memory: raw.memory ? {
      ...raw.memory,
      physicalUsedPct: clampPercent(raw.memory.physicalUsedPct),
      commitUsedPct: clampPercent(raw.memory.commitUsedPct),
      pageFileUsedPct: clampPercent(raw.memory.pageFileUsedPct),
      swapUsedPct: clampPercent(raw.memory.swapUsedPct),
    } : null,
    processes,
    totals: {
      processCount: processes.length,
      cpuPct: cpuValues.length ? clampPercent(cpuValues.reduce((sum, value) => sum + value, 0)) : null,
      memoryBytes: memoryValues.length ? memoryValues.reduce((sum, value) => sum + value, 0) : null,
      memoryPct: memoryValues.length && raw.memory ? percent(memoryValues.reduce((sum, value) => sum + value, 0), raw.memory.physicalTotalBytes) : null,
      logicalCpuCount: logicalCount,
    },
  }
}
