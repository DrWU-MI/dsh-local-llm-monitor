window.__ModuleLoader__.load({
  id: '@local/local-llm-monitor',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const Fragment = React.Fragment
    const { useState, useEffect, useMemo, useRef } = React

    const NS = 'localLlmMonitor'
    const STORAGE_KEY = 'dsh.localLlmMonitor.settings.v1'
    const SNAPSHOT_URL = '/local-llm-monitor/snapshot'
    const MAX_HISTORY = 6200
    const motionQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null

    const STRINGS = {
      zh: {
        title: 'AI 部署',
        sidebarLabel: 'AI部署',
        aria: 'AI 部署监控',
        pageAria: 'AI 部署监控板块',
        statusGenerating: '生成中',
        statusPrefill: '预填充',
        statusReady: '待命',
        statusUnloaded: '未加载',
        statusOffline: '离线',
        statusLoading: '连接中',
        statusError: '异常',
        gpuAria: 'GPU 利用率',
        vramAria: '显存占用',
        tempAria: 'GPU 温度',
        powerAria: '功耗',
        ringGpu: 'GPU',
        ringVram: '显存',
        ringTemp: '温度',
        ringPower: '功耗',
        driver: '驱动',
        noGpu: '无 GPU 遥测',
        alertVram: '显存',
        alertTemp: '温度',
        alertGpu: 'GPU',
        memoryUsed: '已用',
        memoryFree: '空闲',
        coreClock: '核心',
        memoryClock: '显存',
        memoryController: '显存控制器',
        context: '上下文',
        splitRam: '内存',
        liveOutput: '实时输出',
        liveGenerating: '生成中',
        livePrefill: '预填充',
        liveWaiting: '等待',
        tokensUnit: 'tok',
        recent3s: '近 3 秒',
        speed: '实时速度',
        peak: '峰值',
        waiting: '等待',
        cpu: 'CPU',
        ram: '内存',
        charts: '实时走势',
        chartGpu: 'GPU 利用率',
        chartVram: '显存占用',
        chartTemp: 'GPU 温度',
        chartCpu: 'CPU 占用',
        secondsShort: ' 秒',
        settingsTitle: '监控设置',
        refresh: '刷新间隔',
        interval1: '1 秒',
        interval2: '2 秒',
        interval3: '3 秒',
        interval5: '5 秒',
        historyWindow: '走势窗口',
        seconds30: '最近 30 秒',
        seconds60: '最近 60 秒',
        seconds90: '最近 90 秒',
        seconds180: '最近 180 秒',
        layout: '显示密度',
        densityComfort: '舒适',
        densityCompact: '紧凑',
        alarms: '两级告警',
        alarmNormal: '正常',
        alarmLevel1: '一级',
        alarmLevel2: '二级',
        powerAlarm: '功耗 %（上限）',
        memoryAlarm: '内存占用',
        reset: '恢复默认',
        close: '关闭',
        openSettings: '监控设置',
        pause: '暂停刷新',
        resume: '继续刷新',
        paused: '已暂停',
        loading: '连接中…',
        unreachable: '监控服务不可用',
        stale: '上次数据',
        updated: '更新于',
      },
      en: {
        title: 'AI deploy',
        sidebarLabel: 'AI deploy',
        aria: 'AI deployment monitor',
        pageAria: 'AI deployment monitor panel',
        statusGenerating: 'Generating',
        statusPrefill: 'Prefill',
        statusReady: 'Ready',
        statusUnloaded: 'Unloaded',
        statusOffline: 'Offline',
        statusLoading: 'Connecting',
        statusError: 'Error',
        gpuAria: 'GPU utilization',
        vramAria: 'VRAM usage',
        tempAria: 'GPU temperature',
        powerAria: 'Power draw',
        ringGpu: 'GPU',
        ringVram: 'VRAM',
        ringTemp: 'Temp',
        ringPower: 'Power',
        driver: 'Driver',
        noGpu: 'No GPU telemetry',
        alertVram: 'VRAM',
        alertTemp: 'Temp',
        alertGpu: 'GPU',
        memoryUsed: 'Used',
        memoryFree: 'Free',
        coreClock: 'Core',
        memoryClock: 'Mem',
        memoryController: 'Mem ctrl',
        context: 'Context',
        splitRam: 'RAM',
        liveOutput: 'Live output',
        liveGenerating: 'Generating',
        livePrefill: 'Prefill',
        liveWaiting: 'Waiting',
        tokensUnit: 'tok',
        recent3s: 'last 3s',
        speed: 'Live speed',
        peak: 'Peak',
        waiting: 'Waiting',
        cpu: 'CPU',
        ram: 'Memory',
        charts: 'Live trends',
        chartGpu: 'GPU utilization',
        chartVram: 'VRAM usage',
        chartTemp: 'GPU temperature',
        chartCpu: 'CPU usage',
        secondsShort: 's',
        settingsTitle: 'Monitor settings',
        refresh: 'Refresh',
        interval1: '1 second',
        interval2: '2 seconds',
        interval3: '3 seconds',
        interval5: '5 seconds',
        historyWindow: 'Trend window',
        seconds30: 'Last 30 seconds',
        seconds60: 'Last 60 seconds',
        seconds90: 'Last 90 seconds',
        seconds180: 'Last 180 seconds',
        layout: 'Density',
        densityComfort: 'Comfortable',
        densityCompact: 'Compact',
        alarms: 'Two-level alarms',
        alarmNormal: 'Normal',
        alarmLevel1: 'Level 1',
        alarmLevel2: 'Level 2',
        powerAlarm: 'Power % (limit)',
        memoryAlarm: 'Memory usage',
        reset: 'Reset',
        close: 'Close',
        openSettings: 'Monitor settings',
        pause: 'Pause refresh',
        resume: 'Resume refresh',
        paused: 'Paused',
        loading: 'Connecting…',
        unreachable: 'Monitor unavailable',
        stale: 'last data',
        updated: 'Updated',
      },
    }

    const DEFAULTS = {
      refreshMs: 1000,
      historySeconds: 90,
      density: 'comfortable',
      gpuWarn: 85,
      gpuHot: 95,
      vramWarn: 90,
      vramHot: 96,
      tempWarn: 80,
      tempHot: 90,
      powerWarn: 85,
      powerHot: 95,
      cpuWarn: 85,
      cpuHot: 95,
      memWarn: 75,
      memHot: 90,
    }

    function normalizeThresholdPair(warnInput, hotInput, defaults, min, max) {
      const hasHot = isFiniteNumber(hotInput)
      const warn = clamp(Math.round(isFiniteNumber(warnInput) ? warnInput : defaults[0]), min, max)
      let hot = clamp(Math.round(hasHot ? hotInput : defaults[1]), min, max)
      if (warn > hot) hot = warn
      if (!hasHot && warn === hot && hot < max) hot = warn + 1
      return [warn, hot]
    }

    function readSettings() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return { ...DEFAULTS }
        const parsed = JSON.parse(raw)
        const gpu = normalizeThresholdPair(parsed.gpuWarn, parsed.gpuHot, [DEFAULTS.gpuWarn, DEFAULTS.gpuHot], 30, 100)
        const vram = normalizeThresholdPair(parsed.vramWarn, parsed.vramHot, [DEFAULTS.vramWarn, DEFAULTS.vramHot], 40, 100)
        const temp = normalizeThresholdPair(parsed.tempWarn, parsed.tempHot, [DEFAULTS.tempWarn, DEFAULTS.tempHot], 30, 100)
        const power = normalizeThresholdPair(parsed.powerWarn, parsed.powerHot, [DEFAULTS.powerWarn, DEFAULTS.powerHot], 30, 100)
        const cpu = normalizeThresholdPair(parsed.cpuWarn, parsed.cpuHot, [DEFAULTS.cpuWarn, DEFAULTS.cpuHot], 30, 100)
        const mem = normalizeThresholdPair(parsed.memWarn, parsed.memHot, [DEFAULTS.memWarn, DEFAULTS.memHot], 30, 100)
        return {
          refreshMs: [1000, 2000, 3000, 5000].includes(parsed.refreshMs) ? parsed.refreshMs : DEFAULTS.refreshMs,
          historySeconds: [30, 60, 90, 180].includes(parsed.historySeconds)
            ? parsed.historySeconds
            : ([30, 60, 90, 180].includes(parsed.historyPoints) ? parsed.historyPoints : DEFAULTS.historySeconds),
          density: parsed.density === 'compact' ? 'compact' : 'comfortable',
          gpuWarn: gpu[0],
          gpuHot: gpu[1],
          vramWarn: vram[0],
          vramHot: vram[1],
          tempWarn: temp[0],
          tempHot: temp[1],
          powerWarn: power[0],
          powerHot: power[1],
          cpuWarn: cpu[0],
          cpuHot: cpu[1],
          memWarn: mem[0],
          memHot: mem[1],
        }
      } catch {
        return { ...DEFAULTS }
      }
    }

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value))
    }

    function isFiniteNumber(value) {
      return typeof value === 'number' && Number.isFinite(value)
    }

    function fmtNum(value, digits = 0) {
      if (!isFiniteNumber(value)) return '—'
      return value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })
    }

    function gib(mib, digits = 1) {
      return isFiniteNumber(mib) ? (mib / 1024).toFixed(digits) : '—'
    }

    function pct(part, whole) {
      if (!isFiniteNumber(part) || !isFiniteNumber(whole) || whole <= 0) return null
      return clamp((part / whole) * 100, 0, 100)
    }

    function fmtContext(value) {
      if (!isFiniteNumber(value)) return '—'
      if (value >= 1048576 && value % 1048576 === 0) return `${value / 1048576}M`
      if (value >= 1024) return `${Math.round(value / 1024)}K`
      return String(value)
    }

    function fmtClock(timestamp) {
      if (!isFiniteNumber(timestamp)) return '—'
      return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
    }

    function alarmTone(value, warn, hot) {
      if (!isFiniteNumber(value)) return 'idle'
      if (value >= hot) return 'error'
      if (value >= warn) return 'warn'
      return 'success'
    }

    function colorToRgba(color, alpha) {
      if (typeof color !== 'string') return null
      const rgb = color.match(/^rgba?\(([^)]+)\)$/i)
      if (rgb) {
        const parts = rgb[1].split(/[,\s/]+/).filter(Boolean).map(Number)
        if (parts.length >= 3 && parts.slice(0, 3).every(Number.isFinite)) {
          return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`
        }
      }
      const srgb = color.match(/^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i)
      if (srgb) {
        return `rgba(${Math.round(Number(srgb[1]) * 255)}, ${Math.round(Number(srgb[2]) * 255)}, ${Math.round(Number(srgb[3]) * 255)}, ${alpha})`
      }
      return null
    }

    function useReducedMotion() {
      const [reduced, setReduced] = useState(() => Boolean(motionQuery && motionQuery.matches))
      useEffect(() => {
        if (!motionQuery) return undefined
        const onChange = () => setReduced(motionQuery.matches)
        motionQuery.addEventListener?.('change', onChange)
        return () => motionQuery.removeEventListener?.('change', onChange)
      }, [])
      return reduced
    }

    function useTween(value, duration, reduced) {
      const [display, setDisplay] = useState(() => (isFiniteNumber(value) ? value : null))
      const currentRef = useRef(isFiniteNumber(value) ? value : null)
      useEffect(() => {
        if (!isFiniteNumber(value)) {
          currentRef.current = null
          setDisplay(null)
          return undefined
        }
        const from = currentRef.current
        if (!isFiniteNumber(from)) {
          currentRef.current = value
          setDisplay(value)
          return undefined
        }
        if (reduced || from === value) {
          currentRef.current = value
          setDisplay(value)
          return undefined
        }
        const started = performance.now()
        let frame = 0
        const step = now => {
          const progress = clamp((now - started) / duration, 0, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          const next = from + (value - from) * eased
          currentRef.current = next
          setDisplay(next)
          if (progress < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
        return () => cancelAnimationFrame(frame)
      }, [value, duration, reduced])
      return isFiniteNumber(value) ? (isFiniteNumber(display) ? display : value) : null
    }

    function AnimatedNumber({ value, format, className, title, reduced = false, duration = 650 }) {
      const shown = useTween(value, duration, reduced)
      return h('span', { className: className || undefined, title: title || undefined },
        isFiniteNumber(value) && isFiniteNumber(shown) ? format(shown) : '—',
      )
    }

    function useStableSpeed(live) {
      const active = Boolean(live && live.active && live.phase === 'generating' && isFiniteNumber(live.recentTps))
      const key = active ? live.id : null
      const raw = active ? live.recentTps : null
      const [state, setState] = useState({ id: null, value: null })
      const controlRef = useRef({ id: null, committed: null, raw: null, pendingSince: 0 })

      useEffect(() => {
        const control = controlRef.current
        if (!active) {
          control.id = null
          control.committed = null
          control.raw = null
          control.pendingSince = 0
          setState(previous => (previous.id === null && previous.value === null ? previous : { id: null, value: null }))
          return undefined
        }
        if (control.id !== key) {
          control.id = key
          control.committed = raw
          control.raw = raw
          control.pendingSince = 0
          setState({ id: key, value: raw })
          return undefined
        }
        let timer = 0
        const deadband = () => Math.max(0.2, Math.abs(control.committed) * 0.025)
        const commit = () => {
          control.committed = raw
          control.pendingSince = 0
          setState({ id: key, value: raw })
        }
        const schedule = () => {
          if (!control.pendingSince) return
          const remaining = 1200 - (Date.now() - control.pendingSince)
          if (remaining <= 0) {
            if (Math.abs(control.raw - control.committed) > deadband()) commit()
            else control.pendingSince = 0
            return
          }
          timer = window.setTimeout(() => {
            if (control.id !== key || control.raw === null) return
            if (Math.abs(control.raw - control.committed) > deadband()) commit()
            else control.pendingSince = 0
          }, remaining)
        }
        if (control.raw !== raw) {
          control.raw = raw
          const delta = Math.abs(raw - control.committed)
          const band = deadband()
          const jump = Math.max(0.6, Math.abs(control.committed) * 0.10)
          if (delta >= jump) {
            commit()
          } else if (delta <= band) {
            control.pendingSince = 0
          } else {
            if (!control.pendingSince) control.pendingSince = Date.now()
            schedule()
          }
        } else {
          schedule()
        }
        return () => window.clearTimeout(timer)
      }, [active, key, raw])

      if (!active) return null
      return state.id === key && isFiniteNumber(state.value) ? state.value : raw
    }

    const CSS = `
.llm-mon-page{box-sizing:border-box;width:100%;height:100%;min-height:0;overflow:auto;padding:clamp(10px,2vmin,22px);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);container-type:size}
.llm-mon{position:relative;box-sizing:border-box;width:100%;height:100%;min-height:640px;display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:20px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.4;text-align:left;font-variant-numeric:tabular-nums}
.llm-mon *,.llm-mon *::before,.llm-mon *::after{box-sizing:border-box}
.llm-mon button,.llm-mon select,.llm-mon input{font:inherit}
.llm-mon-header{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px;padding:clamp(10px,1.7vh,18px) clamp(14px,1.8vw,24px);border-bottom:1px solid var(--dsw-alias-border-l1);background:linear-gradient(180deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1))}
.llm-mon-heading{display:flex;flex-direction:column;align-items:flex-start;gap:2px;flex:1 1 280px;min-width:0}
.llm-mon-dot{width:9px;height:9px;border-radius:50%;flex:none;background:var(--dsw-alias-state-idle-primary);color:var(--dsw-alias-state-idle-primary)}
.llm-mon-dot.active{background:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 22%,transparent);animation:llm-mon-pulse 1.5s ease-in-out infinite}
.llm-mon-dot.prefill{background:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-warn-primary) 22%,transparent);animation:llm-mon-pulse 1.5s ease-in-out infinite}
.llm-mon-dot.loaded{background:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}
.llm-mon-dot.offline{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.llm-mon-dot.warn{background:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}
@keyframes llm-mon-pulse{0%,100%{opacity:1}50%{opacity:.42}}
.llm-mon-titleline{display:flex;align-items:center;flex-wrap:wrap;gap:5px 9px;min-width:0}
.llm-mon-title{font-size:clamp(13px,1.45vh,15px);font-weight:650;letter-spacing:.035em;color:var(--dsw-alias-label-secondary);white-space:nowrap;line-height:1.3}
.llm-mon-status{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:650;line-height:1.3;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-status.llm-mon-status-active,.llm-mon-status.llm-mon-status-loaded{color:var(--dsw-alias-state-success-primary)}
.llm-mon-status.llm-mon-status-prefill,.llm-mon-status.llm-mon-status-warn{color:var(--dsw-alias-state-warn-primary)}
.llm-mon-status.llm-mon-status-offline{color:var(--dsw-alias-state-error-primary)}
.llm-mon-model-heading{min-width:0;max-width:100%;font-size:clamp(20px,2.65vh,28px);line-height:1.16;font-weight:720;letter-spacing:-.02em;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-chips{display:flex;align-items:center;flex-wrap:wrap;gap:7px;flex:2 1 auto;justify-content:flex-end}
.llm-mon-chip{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:4px 10px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;white-space:nowrap}
.llm-mon-chip-label{font-weight:600;letter-spacing:.02em}
.llm-mon-chip-value{color:var(--dsw-alias-label-primary);font-weight:680;font-size:13px;font-variant-numeric:tabular-nums}
.llm-mon-chip-live{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 36%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 7%,var(--dsw-alias-bg-layer-2))}
.llm-mon-chip-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 20%,transparent);animation:llm-mon-breathe 1.35s ease-in-out infinite}
.llm-mon-chip-paused{border-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary);background:transparent}
.llm-mon-actions{display:flex;align-items:center;gap:4px;flex:none}
.llm-mon-iconbtn{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:14px;line-height:1}
.llm-mon-iconbtn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.llm-mon-iconbtn[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.llm-mon-mainbtn:focus-visible,.llm-mon-iconbtn:focus-visible,.llm-mon-btn:focus-visible,.llm-mon select:focus-visible,.llm-mon input:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.llm-mon-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:clamp(8px,1.25vh,13px);padding:clamp(9px,1.4vh,15px) clamp(13px,1.8vw,22px) clamp(8px,1.1vh,12px)}
.llm-mon-banner{padding:7px 10px;border-radius:9px;font-size:11.5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);flex:none}
.llm-mon-banner.error{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.llm-mon-loading{flex:1;display:flex;align-items:center;justify-content:center;gap:10px;color:var(--dsw-alias-label-secondary);font-size:12px}
.llm-mon-spinner{width:14px;height:14px;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;display:inline-block;animation:llm-mon-spin .9s linear infinite}
@keyframes llm-mon-spin{to{transform:rotate(360deg)}}
.llm-mon-model{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;padding:0 2px;min-height:24px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.llm-mon-pill{padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:10.5px;white-space:nowrap}
.llm-mon-split{display:inline-flex;align-items:center;gap:7px;font-size:10.5px;white-space:nowrap}
.llm-mon-split-bar{width:58px;height:6px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden}
.llm-mon-split-bar>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .8s cubic-bezier(.22,.7,.25,1)}
.llm-mon-split-gpu{color:var(--dsw-alias-label-primary);font-weight:600}
.llm-mon-grid-main{flex:1.12 1 0;min-height:250px;display:grid;grid-template-columns:minmax(0,1.62fr) minmax(250px,1fr);gap:clamp(8px,1.1vh,13px)}
.llm-mon-card{position:relative;display:flex;flex-direction:column;min-width:0;min-height:0;padding:clamp(10px,1.5vh,16px) clamp(12px,1.4vw,18px);border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;animation:llm-mon-rise .45s cubic-bezier(.22,.7,.25,1) both}
.llm-mon-card-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;margin-bottom:clamp(4px,.7vh,8px)}
.llm-mon-card-title{font-size:11px;font-weight:650;letter-spacing:.02em;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-gpu-name{font-size:13px;font-weight:680;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-badge{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-alerts{flex:none;display:flex;flex-wrap:wrap;gap:5px;margin:0 0 6px}
.llm-mon-alert{display:inline-flex;align-items:center;gap:4px;padding:1px 7px;border-radius:7px;border:1px solid currentColor;background:var(--dsw-alias-bg-layer-1);font-size:10.5px;font-weight:650;line-height:1.5}
.llm-mon-rings{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-items:center;gap:clamp(4px,.9vw,12px);padding:clamp(2px,.5vh,7px) 0}
.llm-mon-ring{position:relative;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0}
.llm-mon-ring svg{display:block;width:min(100%,clamp(68px,13vh,132px));height:auto;aspect-ratio:1;overflow:visible}
.llm-mon-ring-track{stroke:var(--dsw-alias-border-l1);opacity:.8}
.llm-mon-ring-value{transition:stroke .3s ease}
.llm-mon-ring-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;gap:1px}
.llm-mon-ring-center strong{font-size:clamp(16px,2.35vh,26px);line-height:1.05;font-weight:700;color:var(--dsw-alias-label-primary)}
.llm-mon-ring-center span{font-size:10.5px;line-height:1.1;color:var(--dsw-alias-label-secondary);max-width:88%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-tone-brand{color:var(--dsw-alias-brand-primary)}
.llm-mon-tone-success{color:var(--dsw-alias-state-success-primary)}
.llm-mon-tone-warn{color:var(--dsw-alias-state-warn-primary)}
.llm-mon-tone-error{color:var(--dsw-alias-state-error-primary)}
.llm-mon-tone-idle{color:var(--dsw-alias-state-idle-primary)}
.llm-mon-ring-value.llm-mon-tone-brand{stroke:var(--dsw-alias-brand-primary)}
.llm-mon-ring-value.llm-mon-tone-success{stroke:var(--dsw-alias-state-success-primary)}
.llm-mon-ring-value.llm-mon-tone-warn{stroke:var(--dsw-alias-state-warn-primary)}
.llm-mon-ring-value.llm-mon-tone-error{stroke:var(--dsw-alias-state-error-primary)}
.llm-mon-ring-value.llm-mon-tone-idle{stroke:var(--dsw-alias-state-idle-primary)}
.llm-mon-facts{flex:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:4px 10px;margin-top:clamp(2px,.4vh,5px);padding-top:clamp(7px,.9vh,11px);border-top:1px solid var(--dsw-alias-border-l1)}
.llm-mon-fact{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0;font-size:11px}
.llm-mon-fact>span:first-child{color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-fact-value{font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-variant-numeric:tabular-nums}
.llm-mon-empty{flex:1;display:flex;align-items:center;justify-content:center;padding:12px;color:var(--dsw-alias-label-secondary);font-size:12px}
.llm-mon-token-card{background:radial-gradient(120% 95% at 100% 0%,color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-alias-bg-layer-2)),var(--dsw-alias-bg-layer-2) 62%)}
.llm-mon-live{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);font-size:10.5px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-live-dot{width:7px;height:7px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}
.llm-mon-live-generating{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 42%,var(--dsw-alias-border-l1))}
.llm-mon-live-generating .llm-mon-live-dot{background:var(--dsw-alias-state-success-primary);animation:llm-mon-breathe 1.35s ease-in-out infinite}
.llm-mon-live-prompt{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 42%,var(--dsw-alias-border-l1))}
.llm-mon-live-prompt .llm-mon-live-dot{background:var(--dsw-alias-state-warn-primary);animation:llm-mon-breathe 1.35s ease-in-out infinite}
@keyframes llm-mon-breathe{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.72)}}
.llm-mon-token-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;padding-top:clamp(4px,.9vh,11px)}
.llm-mon-token-hero{flex:none;display:flex;align-items:flex-end;justify-content:space-between;gap:10px 16px;min-width:0}
.llm-mon-token-countgroup{display:flex;align-items:baseline;gap:8px;min-width:0}
.llm-mon-token-count{font-size:clamp(46px,min(8.4vh,7.4vw),108px);line-height:.94;font-weight:720;letter-spacing:-.045em;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon .llm-mon-token-count-long{font-size:clamp(36px,min(6.3vh,5.5vw),84px)}
.llm-mon-token-unit{font-size:clamp(12px,1.55vh,17px);font-weight:600;color:var(--dsw-alias-label-secondary);letter-spacing:.02em}
.llm-mon-token-speed{flex:none;display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-end;gap:2px;margin-top:0}
.llm-mon-speed{display:inline-flex;align-items:baseline;gap:5px;font-size:clamp(22px,3.1vh,35px);font-weight:700;color:var(--dsw-alias-label-primary);letter-spacing:-.015em;white-space:nowrap}
.llm-mon-speed small{font-size:11px;font-weight:550;color:var(--dsw-alias-label-secondary);letter-spacing:0}
.llm-mon-speed-note{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-token-wave{flex:1 1 0;min-height:44px;display:flex;margin-top:clamp(4px,.8vh,9px)}
.llm-mon-prompt{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(5px,.9vh,10px)}
.llm-mon-prompt-meta{display:flex;align-items:baseline;flex-wrap:wrap;gap:3px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.llm-mon-prompt-meta b,.llm-mon-prompt-meta .llm-mon-prompt-value{color:var(--dsw-alias-label-primary);font-weight:650}
.llm-mon-progress{height:8px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden;margin-top:2px}
.llm-mon-progress>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-state-warn-primary);transition:width .8s cubic-bezier(.22,.7,.25,1)}
.llm-mon-token-idle{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px}
.llm-mon-token-idle .llm-mon-token-hero{opacity:.42}
.llm-mon-idle-line{position:relative;height:1px;width:100%;overflow:hidden;background:var(--dsw-alias-border-l1);margin-top:auto;margin-bottom:clamp(8px,2vh,22px)}
.llm-mon-idle-line::after{content:"";position:absolute;top:0;left:-32%;width:32%;height:100%;background:linear-gradient(90deg,transparent,var(--dsw-alias-border-l2),transparent);animation:llm-mon-scan 2.6s linear infinite}
@keyframes llm-mon-scan{from{left:-32%}to{left:104%}}
.llm-mon-charts-card{flex:1 1 0;min-height:170px;padding-bottom:clamp(8px,1vh,12px)}
.llm-mon-chart-window{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-charts{flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:clamp(6px,.9vw,12px)}
.llm-mon-chart{display:flex;flex-direction:column;min-width:0;min-height:0;padding:clamp(8px,1.1vh,12px) clamp(9px,1vw,13px) clamp(6px,.9vh,9px);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.llm-mon-chart-head{flex:none;display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:2px}
.llm-mon-chart-head>span:first-child{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-chart-value{font-size:clamp(15px,2vh,22px);font-weight:700;white-space:nowrap;color:var(--dsw-alias-label-primary);letter-spacing:-.01em}
.llm-mon-plot{position:relative;flex:1 1 0;min-height:36px;width:100%}
.llm-mon-plot-mini{min-height:40px}
.llm-mon-chart-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.llm-mon-hostbar{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:6px 28px;padding:clamp(6px,.9vh,10px) clamp(10px,1.2vw,16px);border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2);animation:llm-mon-rise .45s cubic-bezier(.22,.7,.25,1) both}
.llm-mon-meter{display:flex;align-items:center;gap:8px;flex:1 1 220px;min-width:0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.llm-mon-meter-label{flex:none;width:30px;font-weight:650;letter-spacing:.02em;white-space:nowrap}
.llm-mon-bar{flex:1 1 70px;min-width:44px;height:6px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden}
.llm-mon-bar>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .75s cubic-bezier(.22,.7,.25,1),background .3s ease}
.llm-mon-bar>i.warn{background:var(--dsw-alias-state-warn-primary)}
.llm-mon-bar>i.error{background:var(--dsw-alias-state-error-primary)}
.llm-mon-bar>i.success{background:var(--dsw-alias-state-success-primary)}
.llm-mon-meter-value{flex:none;min-width:58px;text-align:right;font-weight:650;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-settings{flex:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);border-radius:12px;padding:10px 12px;max-height:min(52vh,430px);overflow:auto}
.llm-mon-settings-title{display:flex;align-items:center;justify-content:space-between;font-weight:650;font-size:12px;margin-bottom:8px}
.llm-mon-settings-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:8px 14px}
.llm-mon-field{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.llm-mon-field select{border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:4px 6px;font-size:11px;min-width:0}
.llm-mon-field input[type=range]{width:100%;accent-color:var(--dsw-alias-brand-primary);margin:3px 0}
.llm-mon-alarm-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px 12px;margin:10px 0 7px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l1)}
.llm-mon-alarm-title{font-size:11px;font-weight:650;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-alarm-legend{display:flex;align-items:center;flex-wrap:wrap;gap:4px 14px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.llm-mon-alarm-legend-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.llm-mon-alarm-dot{display:inline-block;width:7px;height:7px;flex:none;border-radius:50%;background:currentColor}
.llm-mon-thresholds{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:7px 22px}
.llm-mon-threshold{display:grid;grid-template-columns:108px minmax(0,1fr) minmax(0,1fr);align-items:center;gap:9px;min-width:0}
.llm-mon-threshold-label{font-size:11px;font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-alarm-field{display:flex;flex-direction:column;gap:2px;min-width:0;cursor:pointer}
.llm-mon-alarm-caption{display:flex;align-items:center;gap:4px;font-size:10px;line-height:1.2;white-space:nowrap;color:var(--dsw-alias-label-secondary)}
.llm-mon-alarm-caption b{margin-left:auto;font-weight:650;color:inherit;font-variant-numeric:tabular-nums}
.llm-mon-level-warn .llm-mon-alarm-caption{color:var(--dsw-alias-state-warn-primary)}
.llm-mon-level-error .llm-mon-alarm-caption{color:var(--dsw-alias-state-error-primary)}
.llm-mon-alarm-field input[type=range]{width:100%;margin:0;cursor:pointer;accent-color:currentColor}
.llm-mon-level-warn input[type=range]{accent-color:var(--dsw-alias-state-warn-primary)}
.llm-mon-level-error input[type=range]{accent-color:var(--dsw-alias-state-error-primary)}
.llm-mon-field-value{color:var(--dsw-alias-label-primary);font-weight:600}
.llm-mon-btn{border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);padding:4px 9px;font-size:11px;cursor:pointer;white-space:nowrap}
.llm-mon-btn:hover{background:var(--dsw-alias-bg-base)}
.llm-mon-foot{flex:none;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:3px 10px;min-height:14px;padding:0 2px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
@keyframes llm-mon-rise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.llm-mon.density-compact .llm-mon-header{padding-top:8px;padding-bottom:8px}
.llm-mon.density-compact .llm-mon-card{padding:8px 11px}
.llm-mon.density-compact .llm-mon-ring svg{width:min(100%,clamp(58px,11vh,112px))}
.llm-mon.density-compact .llm-mon-token-count{font-size:clamp(40px,min(7vh,6.2vw),88px)}
.llm-mon.density-compact .llm-mon-token-count-long{font-size:clamp(32px,min(5.6vh,4.8vw),68px)}
.llm-mon.density-compact .llm-mon-speed{font-size:clamp(17px,2.2vh,24px)}
.llm-mon.density-compact .llm-mon-facts{padding-top:6px;gap:4px 14px}
.llm-mon.density-compact .llm-mon-ring-center strong{font-size:clamp(14px,2vh,22px)}
@container (max-height:720px){
  .llm-mon{min-height:550px}
  .llm-mon-header{padding-top:8px;padding-bottom:8px}
  .llm-mon-grid-main{min-height:212px}
  .llm-mon-charts-card{min-height:148px}
  .llm-mon-body{gap:7px}
  .llm-mon-ring svg{width:min(100%,clamp(62px,12.5vh,100px))}
  .llm-mon-token-count{font-size:clamp(42px,min(8vh,7vw),82px)}
  .llm-mon-facts{padding-top:6px;gap:3px 14px}
}
@container (max-width:720px){
  .llm-mon{height:auto;min-height:100%;overflow:visible}
  .llm-mon-grid-main{flex:none;grid-template-columns:1fr;grid-auto-rows:auto}
  .llm-mon-card{min-height:270px}
  .llm-mon-charts-card{flex:none;min-height:350px}
  .llm-mon-charts{grid-template-columns:repeat(2,minmax(0,1fr))}
  .llm-mon-token-count{font-size:clamp(50px,11vw,96px)}
}
@container (max-width:470px){
  .llm-mon-rings{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .llm-mon-charts{grid-template-columns:1fr}
  .llm-mon-charts-card{min-height:640px}
  .llm-mon-heading{max-width:64vw}
  .llm-mon-model-heading{font-size:19px}
  .llm-mon-chips{justify-content:flex-start}
}
@media (prefers-reduced-motion:reduce){
  .llm-mon-card,.llm-mon-hostbar{animation:none}
  .llm-mon-dot.active,.llm-mon-dot.prefill,.llm-mon-live-generating .llm-mon-live-dot,.llm-mon-live-prompt .llm-mon-live-dot,.llm-mon-chip-dot,.llm-mon-idle-line::after,.llm-mon-spinner{animation:none}
  .llm-mon-bar>i,.llm-mon-progress>i,.llm-mon-ring-value,.llm-mon-split-bar>i{transition:none}
}
`

    function Ring({ value, max, label, ariaLabel, format, tone, title, reduced }) {
      const shown = useTween(value, 760, reduced)
      const radius = 38
      const circumference = 2 * Math.PI * radius
      const valid = isFiniteNumber(value) && isFiniteNumber(shown)
      const fraction = valid && isFiniteNumber(max) && max > 0 ? clamp(shown / max, 0, 1) : 0
      const text = valid ? format(shown) : '—'
      return h('div', { className: 'llm-mon-ring', title: title || `${ariaLabel} ${text}` },
        h('svg', { viewBox: '0 0 100 100', role: 'img', 'aria-label': `${ariaLabel} ${text}` },
          h('circle', { cx: 50, cy: 50, r: radius, fill: 'none', strokeWidth: 8, className: 'llm-mon-ring-track' }),
          h('circle', {
            cx: 50, cy: 50, r: radius, fill: 'none', strokeWidth: 8, strokeLinecap: 'round',
            className: `llm-mon-ring-value llm-mon-tone-${valid ? tone : 'idle'}`,
            strokeDasharray: `${circumference} ${circumference}`,
            strokeDashoffset: `${circumference * (1 - fraction)}`,
            transform: 'rotate(-90 50 50)',
          }),
        ),
        h('div', { className: 'llm-mon-ring-center' },
          h('strong', null, text),
          h('span', null, label),
        ),
      )
    }

    function TrendChart({ values, stamps, capacity, domainMin, domainMax, tone, ariaLabel, mini = false, reduced = false, duration = 700 }) {
      const canvasRef = useRef(null)
      const dataRef = useRef({ curr: [], stamps: [], start: 0, animate: false, advance: 1, duration, raf: 0 })
      const paintRef = useRef(null)
      const reducedRef = useRef(reduced)
      reducedRef.current = reduced

      useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return undefined
        const ctx = canvas.getContext('2d')
        if (!ctx) return undefined

        function paint() {
          const frame = dataRef.current
          const rect = canvas.getBoundingClientRect()
          if (!rect.width || !rect.height) return
          const dpr = Math.max(1, window.devicePixelRatio || 1)
          const pixelWidth = Math.max(1, Math.round(rect.width * dpr))
          const pixelHeight = Math.max(1, Math.round(rect.height * dpr))
          if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
            canvas.width = pixelWidth
            canvas.height = pixelHeight
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          ctx.clearRect(0, 0, rect.width, rect.height)
          const w = rect.width
          const h = rect.height
          const style = getComputedStyle(canvas)
          const color = style.color || 'currentColor'

          if (!mini) {
            const borderColor = style.getPropertyValue('--dsw-alias-border-l1').trim()
            if (borderColor) {
              ctx.save()
              ctx.strokeStyle = borderColor
              ctx.globalAlpha = 0.55
              ctx.lineWidth = 1
              ctx.setLineDash([2, 5])
              for (const ratio of [0.25, 0.5, 0.75]) {
                const y = Math.round(h * ratio) + 0.5
                ctx.beginPath()
                ctx.moveTo(0, y)
                ctx.lineTo(w, y)
                ctx.stroke()
              }
              ctx.restore()
            }
          }

          const data = frame.curr
          if (!data.length) return
          const cap = Math.max(2, capacity)
          const k = data.length
          const padX = mini ? 0 : 2
          const padTop = mini ? 4 : 5
          const padBottom = mini ? 1 : 4
          const dx = (w - padX * 2) / Math.max(1, cap - 1)
          const moving = frame.animate && !reducedRef.current
          const progress = moving ? clamp((performance.now() - frame.start) / frame.duration, 0, 1) : 1
          const ease = 1 - Math.pow(1 - progress, 3)
          const shift = moving ? dx * Math.max(1, frame.advance) * (1 - ease) : 0
          const baseY = h - padBottom
          const ys = data.map(v => padTop + (1 - clamp((v - domainMin) / (domainMax - domainMin || 1), 0, 1)) * (baseY - padTop))
          const xs = data.map((_, index) => w - padX - (k - 1 - index) * dx + shift)

          const curve = c => {
            if (k === 1) return
            if (k === 2) {
              c.lineTo(xs[1], ys[1])
              return
            }
            for (let index = 1; index < k - 1; index += 1) {
              const midX = (xs[index] + xs[index + 1]) / 2
              const midY = (ys[index] + ys[index + 1]) / 2
              c.quadraticCurveTo(xs[index], ys[index], midX, midY)
            }
            c.quadraticCurveTo(xs[k - 1], ys[k - 1], xs[k - 1], ys[k - 1])
          }

          if (k > 1) {
            const topFill = colorToRgba(color, mini ? 0.22 : 0.28)
            ctx.save()
            ctx.beginPath()
            ctx.moveTo(xs[0], baseY)
            ctx.lineTo(xs[0], ys[0])
            curve(ctx)
            ctx.lineTo(xs[k - 1], baseY)
            ctx.closePath()
            if (topFill) {
              const gradient = ctx.createLinearGradient(0, padTop, 0, baseY)
              gradient.addColorStop(0, topFill)
              gradient.addColorStop(1, colorToRgba(color, 0))
              ctx.fillStyle = gradient
            } else {
              ctx.globalAlpha = 0.16
              ctx.fillStyle = color
            }
            ctx.fill()
            ctx.restore()

            ctx.save()
            ctx.beginPath()
            ctx.moveTo(xs[0], ys[0])
            curve(ctx)
            ctx.strokeStyle = color
            ctx.lineWidth = mini ? 1.8 : 2.2
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            ctx.shadowColor = topFill || color
            ctx.shadowBlur = mini ? 5 : 9
            ctx.globalAlpha = 0.88
            ctx.stroke()
            ctx.restore()

            ctx.save()
            ctx.beginPath()
            ctx.moveTo(xs[0], ys[0])
            curve(ctx)
            ctx.strokeStyle = color
            ctx.lineWidth = mini ? 1.7 : 2.1
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            ctx.stroke()
            ctx.restore()
          }

          const lastX = xs[k - 1]
          const lastY = ys[k - 1]
          if (lastX >= -2 && lastX <= w + 2) {
            ctx.save()
            ctx.shadowColor = color
            ctx.shadowBlur = mini ? 7 : 11
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.arc(lastX, lastY, mini ? 2.5 : 3.3, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = 0.2
            ctx.beginPath()
            ctx.arc(lastX, lastY, mini ? 5.6 : 7.6, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()
          }
        }

        paintRef.current = paint
        const resizeObserver = new ResizeObserver(() => paint())
        resizeObserver.observe(canvas)
        const mutationObserver = new MutationObserver(() => paint())
        for (const target of [document.documentElement, document.body]) {
          if (target) mutationObserver.observe(target, { attributes: true, attributeFilter: ['class', 'style', 'data-theme', 'data-color-scheme'] })
        }
        paint()
        return () => {
          resizeObserver.disconnect()
          mutationObserver.disconnect()
          paintRef.current = null
        }
      }, [mini, domainMin, domainMax, capacity, tone])

      useEffect(() => {
        const frame = dataRef.current
        const previous = frame.curr
        const previousStamps = frame.stamps || []
        const cap = Math.max(2, capacity)
        const rawValues = Array.isArray(values) ? values : []
        const rawStamps = Array.isArray(stamps) ? stamps : []
        const aligned = rawStamps.length === rawValues.length && rawStamps.length > 0
        const next = []
        const nextStamps = []
        for (let index = 0; index < rawValues.length; index += 1) {
          if (!isFiniteNumber(rawValues[index])) continue
          next.push(rawValues[index])
          nextStamps.push(aligned ? rawStamps[index] : index)
        }
        if (next.length > cap) {
          next.splice(0, next.length - cap)
          nextStamps.splice(0, nextStamps.length - cap)
        }
        const sameValues = previous.length === next.length && previous.every((value, index) => value === next[index])
        const sameStamps = !aligned || (previousStamps.length === nextStamps.length && previousStamps.every((stamp, index) => stamp === nextStamps[index]))
        if (sameValues && sameStamps) return undefined
        let advance = 1
        if (aligned && previous.length > 0 && next.length > 0 && previousStamps.length === previous.length) {
          const lastPrevious = previousStamps[previousStamps.length - 1]
          const lastNext = nextStamps[nextStamps.length - 1]
          if (lastNext === lastPrevious) {
            advance = 0
          } else {
            const index = nextStamps.lastIndexOf(lastPrevious)
            advance = index >= 0 ? nextStamps.length - 1 - index : 0
          }
        } else if (previous.length > 0 && next.length > 0) {
          advance = next.length > previous.length ? Math.max(1, next.length - previous.length) : 1
        }
        frame.curr = next
        frame.stamps = nextStamps
        frame.start = performance.now()
        frame.duration = Math.max(180, duration)
        frame.advance = Math.max(1, advance)
        frame.animate = !reduced && advance > 0 && previous.length > 0 && next.length > 0
        cancelAnimationFrame(frame.raf)
        const loop = () => {
          if (paintRef.current) paintRef.current()
          if (frame.animate && performance.now() < frame.start + frame.duration) {
            frame.raf = requestAnimationFrame(loop)
          } else {
            frame.raf = 0
            frame.animate = false
            if (paintRef.current) paintRef.current()
          }
        }
        frame.raf = requestAnimationFrame(loop)
        return () => {
          cancelAnimationFrame(frame.raf)
          frame.raf = 0
        }
      }, [values, stamps, capacity, duration, reduced])

      return h('div', { className: mini ? 'llm-mon-plot llm-mon-plot-mini' : 'llm-mon-plot' },
        h('canvas', {
          ref: canvasRef,
          className: `llm-mon-chart-canvas llm-mon-tone-${tone}`,
          role: 'img',
          'aria-label': ariaLabel,
        }),
      )
    }

    function TokenCard({ live, speed, speedSeries, speedStamps, capacity, reduced, paused, t }) {
      const active = Boolean(live && live.active)
      const phase = active ? live.phase : 'idle'
      const liveRef = useRef(live)
      liveRef.current = live
      const [shown, setShown] = useState({ id: null, value: 0 })
      const shownRef = useRef({ id: null, value: 0 })

      useEffect(() => {
        if (phase !== 'generating' || !active) {
          shownRef.current = { id: null, value: 0 }
          setShown({ id: null, value: 0 })
          return undefined
        }
        if (reduced) return undefined
        const base = live.generatedTokens + Math.min(3.2, Math.max(0, (Date.now() - live.updatedAt) / 1000)) * (live.recentTps || 0)
        if (shownRef.current.id !== live.id || shownRef.current.value === 0) {
          shownRef.current = { id: live.id, value: Math.max(0, base) }
          setShown({ id: live.id, value: Math.max(0, Math.floor(base)) })
        }
        if (paused) return undefined
        let frame = 0
        let previousTime = performance.now()
        const loop = time => {
          const current = liveRef.current
          if (current && current.active && current.phase === 'generating') {
            const step = clamp((time - previousTime) / 1000, 0, 0.12)
            previousTime = time
            const age = Math.min(3.2, Math.max(0, (Date.now() - current.updatedAt) / 1000))
            const target = current.generatedTokens + age * (current.recentTps || 0)
            const switched = shownRef.current.id !== current.id
            if (switched) shownRef.current = { id: current.id, value: target }
            const before = shownRef.current.value
            shownRef.current.value += (target - before) * (1 - Math.exp(-step / 0.23))
            const value = Math.max(0, Math.floor(shownRef.current.value))
            if (switched || value !== Math.max(0, Math.floor(before))) setShown({ id: current.id, value })
          }
          frame = requestAnimationFrame(loop)
        }
        frame = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(frame)
      }, [active, phase, live?.id, reduced, paused])

      const baseNow = active && phase === 'generating'
        ? live.generatedTokens + Math.min(3.2, Math.max(0, (Date.now() - live.updatedAt) / 1000)) * (live.recentTps || 0)
        : 0
      const count = reduced ? (active && phase === 'generating' ? live.generatedTokens : 0) : (shown.id === live?.id ? shown.value : Math.floor(baseNow))
      const phaseLabel = phase === 'generating' ? t('liveGenerating') : phase === 'prompt' ? t('livePrefill') : t('liveWaiting')
      const status = h('span', { className: `llm-mon-live llm-mon-live-${phase}` },
        h('span', { className: 'llm-mon-live-dot', 'aria-hidden': true }),
        phaseLabel,
      )

      let content
      if (phase === 'generating') {
        const maxSpeed = Math.max(10, ...speedSeries, live.recentTps || 0, speed || 0)
        const domainMax = Math.ceil(maxSpeed / 5) * 5
        const countText = fmtNum(count)
        content = h('div', { className: 'llm-mon-token-body' },
          h('div', { className: 'llm-mon-token-hero' },
            h('div', { className: 'llm-mon-token-countgroup' },
              h('strong', { className: `llm-mon-token-count${countText.length > 4 ? ' llm-mon-token-count-long' : ''}` }, countText),
              h('span', { className: 'llm-mon-token-unit' }, t('tokensUnit')),
            ),
            h('div', { className: 'llm-mon-token-speed' },
              h('span', { className: 'llm-mon-speed' },
                h(AnimatedNumber, { value: speed, format: value => fmtNum(value, 1), reduced, duration: 720 }),
                h('small', null, 'tok/s'),
              ),
              h('span', { className: 'llm-mon-speed-note' }, t('recent3s')),
            ),
          ),
          h('div', { className: 'llm-mon-token-wave' },
            h(TrendChart, {
              values: speedSeries,
              stamps: speedStamps,
              capacity,
              domainMin: 0,
              domainMax,
              tone: 'brand',
              ariaLabel: `${t('speed')} ${fmtNum(speed, 1)} tok/s`,
              mini: true,
              reduced,
              duration: 520,
            }),
          ),
        )
      } else if (phase === 'prompt') {
        const progress = clamp((live.promptProgress || 0) * 100, 0, 100)
        content = h('div', { className: 'llm-mon-prompt' },
          h('div', { className: 'llm-mon-token-hero' },
            h('div', { className: 'llm-mon-token-countgroup' },
              h(AnimatedNumber, { className: 'llm-mon-token-count', value: progress, format: value => `${Math.round(value)}%`, reduced, duration: 700 }),
            ),
          ),
          h('div', { className: 'llm-mon-prompt-meta' },
            h(AnimatedNumber, { className: 'llm-mon-prompt-value', value: live.promptProcessed, format: value => fmtNum(value), reduced }),
            h('span', null, t('tokensUnit')),
            h('span', null, '·'),
            h(AnimatedNumber, { className: 'llm-mon-prompt-value', value: live.promptTps, format: value => fmtNum(value, 1), reduced }),
            h('span', null, 'tok/s'),
          ),
          h('div', { className: 'llm-mon-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(progress) },
            h('i', { style: { width: `${progress}%` } }),
          ),
        )
      } else {
        content = h('div', { className: 'llm-mon-token-idle' },
          h('div', { className: 'llm-mon-token-hero' },
            h('div', { className: 'llm-mon-token-countgroup' },
              h('strong', { className: 'llm-mon-token-count' }, '0'),
              h('span', { className: 'llm-mon-token-unit' }, t('tokensUnit')),
            ),
          ),
          h('div', { className: 'llm-mon-idle-line', 'aria-hidden': true }),
        )
      }

      return h('div', { className: 'llm-mon-card llm-mon-token-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('liveOutput')),
          status,
        ),
        content,
      )
    }

    function MonitorView({ t }) {
      const [settings, setSettings] = useState(readSettings)
      const [data, setData] = useState(null)
      const [netError, setNetError] = useState(null)
      const [paused, setPaused] = useState(false)
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [pageVisible, setPageVisible] = useState(() => (typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'))
      const reduced = useReducedMotion()

      useEffect(() => {
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)) } catch { /* preference persistence is optional */ }
      }, [settings])

      useEffect(() => {
        if (typeof document === 'undefined') return undefined
        const onVisibility = () => setPageVisible(document.visibilityState !== 'hidden')
        document.addEventListener('visibilitychange', onVisibility)
        return () => document.removeEventListener('visibilitychange', onVisibility)
      }, [])

      useEffect(() => {
        if (paused || !pageVisible) return undefined
        let cancelled = false
        let timer = null
        let controller = null
        async function poll() {
          controller = new AbortController()
          const timeout = setTimeout(() => controller.abort(), 8000)
          try {
            const response = await fetch(SNAPSHOT_URL, { cache: 'no-store', credentials: 'same-origin', signal: controller.signal })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const next = await response.json()
            if (cancelled) return
            setData(next)
            setNetError(null)
          } catch (error) {
            if (!cancelled) setNetError(error && error.name === 'AbortError' ? 'Timeout' : String(error?.message || error))
          } finally {
            clearTimeout(timeout)
            if (!cancelled) timer = setTimeout(poll, settings.refreshMs)
          }
        }
        poll()
        return () => {
          cancelled = true
          if (timer) clearTimeout(timer)
          if (controller) controller.abort()
        }
      }, [paused, pageVisible, settings.refreshMs])

      const update = (key, value) => setSettings(previous => ({ ...previous, [key]: value }))
      const ollama = data?.ollama
      const gpu = data?.gpu
      const activeModel = ollama?.running?.[0] || null
      const liveRaw = data?.tokens?.live
      const live = liveRaw && liveRaw.active ? liveRaw : null
      const livePhase = live ? live.phase : 'idle'
      const displaySpeed = useStableSpeed(live)
      const gpuAvailable = Boolean(gpu?.available)
      const util = gpuAvailable ? gpu.utilizationGpuPct : null
      const vramPct = gpuAvailable ? pct(gpu.memoryUsedMiB, gpu.memoryTotalMiB) : null
      const temperature = gpuAvailable ? gpu.temperatureC : null
      const cpuUsage = data?.cpu?.usagePct ?? null
      const memoryUsedPct = data?.memory?.usedPct ?? null

      let statusClass = 'idle'
      let statusText = t('statusLoading')
      if (data) {
        if (!ollama?.online) {
          statusClass = 'offline'
          statusText = t('statusOffline')
        } else if (livePhase === 'generating') {
          statusClass = 'active'
          statusText = t('statusGenerating')
        } else if (livePhase === 'prompt') {
          statusClass = 'prefill'
          statusText = t('statusPrefill')
        } else if (activeModel) {
          statusClass = 'loaded'
          statusText = t('statusReady')
        } else {
          statusClass = 'idle'
          statusText = t('statusUnloaded')
        }
      } else if (netError) {
        statusClass = 'warn'
        statusText = t('statusError')
      }

      const sampleIntervalMs = Math.max(5, data?.monitor?.sampleIntervalMs || 1000)
      const historyLimit = Math.max(2, Math.min(MAX_HISTORY, Math.ceil((settings.historySeconds * 1000) / sampleIntervalMs)))
      const recent = useMemo(() => {
        if (!data || !Array.isArray(data.history)) return []
        const cutoff = data.collectedAt - settings.historySeconds * 1000
        return data.history.filter(item => isFiniteNumber(item.t) && item.t >= cutoff).slice(-historyLimit)
      }, [data, settings.historySeconds, historyLimit])
      const series = useMemo(() => {
        const collectField = field => {
          const values = []
          const stamps = []
          for (const item of recent) {
            if (!isFiniteNumber(item[field])) continue
            values.push(item[field])
            stamps.push(item.t)
          }
          return { values, stamps }
        }
        return {
          gpu: collectField('gpuUtil'),
          vram: collectField('vramPct'),
          temp: collectField('temp'),
          cpu: collectField('cpu'),
        }
      }, [recent])
      const tokenSeries = useMemo(() => {
        const values = []
        const stamps = []
        if (livePhase === 'generating' && live?.id) {
          for (const item of recent) {
            if (item.liveId !== live.id || item.livePhase !== 'generating' || !isFiniteNumber(item.tokenTps)) continue
            values.push(item.tokenTps)
            stamps.push(item.t)
          }
        }
        return { values, stamps }
      }, [recent, livePhase, live?.id])

      const powerPct = gpuAvailable && isFiniteNumber(gpu?.powerDrawW) && isFiniteNumber(gpu?.powerLimitW) && gpu.powerLimitW > 0
        ? pct(gpu.powerDrawW, gpu.powerLimitW)
        : null
      const gpuTone = alarmTone(util, settings.gpuWarn, settings.gpuHot)
      const vramTone = alarmTone(vramPct, settings.vramWarn, settings.vramHot)
      const temperatureTone = alarmTone(temperature, settings.tempWarn, settings.tempHot)
      const powerTone = alarmTone(powerPct, settings.powerWarn, settings.powerHot)
      const cpuTone = alarmTone(cpuUsage, settings.cpuWarn, settings.cpuHot)
      const memoryTone = alarmTone(memoryUsedPct, settings.memWarn, settings.memHot)

      const alerts = []
      if (gpuAvailable) {
        if (isFiniteNumber(util) && util >= settings.gpuWarn) {
          alerts.push({ tone: gpuTone === 'error' ? 'error' : 'warn', text: `${t('alertGpu')} ${Math.round(util)}%` })
        }
        if (isFiniteNumber(vramPct) && vramPct >= settings.vramWarn) {
          alerts.push({ tone: vramTone === 'error' ? 'error' : 'warn', text: `${t('alertVram')} ${Math.round(vramPct)}%` })
        }
        if (isFiniteNumber(temperature) && temperature >= settings.tempWarn) {
          alerts.push({ tone: temperatureTone === 'error' ? 'error' : 'warn', text: `${t('alertTemp')} ${fmtNum(temperature, 0)}°C` })
        }
        if (isFiniteNumber(powerPct) && powerPct >= settings.powerWarn) {
          alerts.push({ tone: powerTone === 'error' ? 'error' : 'warn', text: `${t('ringPower')} ${fmtNum(gpu.powerDrawW, 1)}W` })
        }
      }

      const chip = (label, value, liveTone = false) => h('span', { className: `llm-mon-chip${liveTone ? ' llm-mon-chip-live' : ''}` },
        liveTone ? h('i', { className: 'llm-mon-chip-dot', 'aria-hidden': true }) : null,
        h('span', { className: 'llm-mon-chip-label' }, label),
        value,
      )

      const fact = (label, value, format, title) => h('div', { className: 'llm-mon-fact' },
        h('span', null, label),
        h(AnimatedNumber, { className: 'llm-mon-fact-value', value, format, title, reduced }),
      )

      const gpuCard = h('div', { className: 'llm-mon-card llm-mon-gpu-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-gpu-name', title: gpu?.name || '' }, gpuAvailable ? gpu.name : t('ringGpu')),
          gpuAvailable && gpu.driverVersion ? h('span', { className: 'llm-mon-badge' }, `${t('driver')} ${gpu.driverVersion}`, gpu.pstate ? ` · ${gpu.pstate}` : '') : null,
        ),
        alerts.length ? h('div', { className: 'llm-mon-alerts', role: 'status' }, alerts.map((alert, index) => h('span', { key: index, className: `llm-mon-alert llm-mon-tone-${alert.tone}` },
          h('span', { 'aria-hidden': true }, '⚠'), alert.text,
        ))) : null,
        !gpuAvailable ? h('div', { className: 'llm-mon-empty' }, t('noGpu')) : h(Fragment, null,
          h('div', { className: 'llm-mon-rings' },
            h(Ring, { value: util, max: 100, label: t('ringGpu'), ariaLabel: t('gpuAria'), format: value => `${Math.round(value)}%`, tone: gpuTone, title: `${t('gpuAria')} ${isFiniteNumber(util) ? `${Math.round(util)}%` : '—'}`, reduced }),
            h(Ring, { value: vramPct, max: 100, label: t('ringVram'), ariaLabel: t('vramAria'), format: value => `${Math.round(value)}%`, tone: vramTone, title: `${gib(gpu.memoryUsedMiB, 2)} / ${gib(gpu.memoryTotalMiB, 2)} GiB`, reduced }),
            h(Ring, { value: temperature, max: 100, label: t('ringTemp'), ariaLabel: t('tempAria'), format: value => `${fmtNum(value, 1)}°C`, tone: temperatureTone, reduced }),
            h(Ring, { value: gpu.powerDrawW, max: isFiniteNumber(gpu.powerLimitW) && gpu.powerLimitW > 0 ? gpu.powerLimitW : null, label: t('ringPower'), ariaLabel: t('powerAria'), format: value => `${fmtNum(value, 1)}W`, tone: powerTone, title: isFiniteNumber(gpu.powerLimitW) ? `${t('powerAria')} ${fmtNum(gpu.powerDrawW, 1)} / ${fmtNum(gpu.powerLimitW, 0)}W` : '', reduced }),
          ),
          h('div', { className: 'llm-mon-facts' },
            fact(t('memoryUsed'), gpu.memoryUsedMiB, value => `${gib(value, 2)} / ${gib(gpu.memoryTotalMiB, 2)} GiB`),
            fact(t('memoryFree'), gpu.memoryFreeMiB, value => `${gib(value, 2)} GiB`),
            fact(t('coreClock'), gpu.clockGraphicsMHz, value => `${fmtNum(value)} MHz`),
            fact(t('memoryClock'), gpu.clockMemoryMHz, value => `${fmtNum(value)} MHz`),
            fact(t('memoryController'), gpu.utilizationMemoryPct, value => `${fmtNum(value)}%`),
          ),
        ),
      )

      const tokenCard = h(TokenCard, {
        live,
        speed: displaySpeed,
        speedSeries: tokenSeries.values,
        speedStamps: tokenSeries.stamps,
        capacity: historyLimit,
        reduced,
        paused,
        t,
      })

      const chartAria = (label, values, unit, digits) => {
        if (!values.length) return `${label} ${t('waiting')}`
        const last = values[values.length - 1]
        const peak = Math.max(...values)
        return `${label} ${fmtNum(last, digits)}${unit} · ${t('peak')} ${fmtNum(peak, digits)}${unit}`
      }

      const chartDuration = reduced ? 0 : Math.min(1500, Math.max(420, settings.refreshMs))
      const chart = (label, data, domainMin, domainMax, unit, digits, tone) => h('div', { className: 'llm-mon-chart' },
        h('div', { className: 'llm-mon-chart-head' },
          h('span', null, label),
          h(AnimatedNumber, {
            className: 'llm-mon-chart-value',
            value: data.values.length ? data.values[data.values.length - 1] : null,
            format: value => `${fmtNum(value, digits)}${unit}`,
            reduced,
          }),
        ),
        h(TrendChart, {
          values: data.values,
          stamps: data.stamps,
          capacity: historyLimit,
          domainMin,
          domainMax,
          tone,
          ariaLabel: chartAria(label, data.values, unit, digits),
          reduced,
          duration: chartDuration,
        }),
      )

      const alarmField = (metric, levelKey, tone, value, min, max, onChange) => h('label', { className: `llm-mon-alarm-field llm-mon-level-${tone}` },
        h('span', { className: 'llm-mon-alarm-caption' },
          h('i', { className: 'llm-mon-alarm-dot', 'aria-hidden': true }),
          h('span', null, t(levelKey)),
          h('b', null, `${value}${metric.unit}`),
        ),
        h('input', {
          type: 'range',
          min,
          max,
          step: 1,
          value,
          'aria-label': `${metric.label} ${t(levelKey)}`,
          onChange: event => onChange(Number(event.target.value)),
        }),
      )

      const thresholdRow = (metric, warnKey, hotKey, min) => h('div', { className: 'llm-mon-threshold' },
        h('span', { className: 'llm-mon-threshold-label' }, metric.label),
        alarmField(metric, 'alarmLevel1', 'warn', settings[warnKey], min, settings[hotKey], value => update(warnKey, Math.min(value, settings[hotKey]))),
        alarmField(metric, 'alarmLevel2', 'error', settings[hotKey], settings[warnKey], 100, value => update(hotKey, Math.max(value, settings[warnKey]))),
      )

      const legendItem = (tone, label) => h('span', { className: 'llm-mon-alarm-legend-item' },
        h('i', { className: `llm-mon-alarm-dot llm-mon-tone-${tone}`, 'aria-hidden': true }),
        label,
      )

      const settingsPanel = settingsOpen ? h('div', { className: 'llm-mon-settings' },
        h('div', { className: 'llm-mon-settings-title' }, t('settingsTitle'), h('button', { type: 'button', className: 'llm-mon-btn', onClick: () => setSettingsOpen(false), title: t('close') }, t('close'))),
        h('div', { className: 'llm-mon-settings-grid' },
          h('label', { className: 'llm-mon-field' }, t('refresh'), h('select', { value: settings.refreshMs, onChange: event => update('refreshMs', Number(event.target.value)) },
            h('option', { value: 1000 }, t('interval1')), h('option', { value: 2000 }, t('interval2')), h('option', { value: 3000 }, t('interval3')), h('option', { value: 5000 }, t('interval5')),
          )),
          h('label', { className: 'llm-mon-field' }, t('historyWindow'), h('select', { value: settings.historySeconds, onChange: event => update('historySeconds', Number(event.target.value)) },
            h('option', { value: 30 }, t('seconds30')), h('option', { value: 60 }, t('seconds60')), h('option', { value: 90 }, t('seconds90')), h('option', { value: 180 }, t('seconds180')),
          )),
          h('label', { className: 'llm-mon-field' }, t('layout'), h('select', { value: settings.density, onChange: event => update('density', event.target.value) },
            h('option', { value: 'comfortable' }, t('densityComfort')), h('option', { value: 'compact' }, t('densityCompact')),
          )),
          h('div', { className: 'llm-mon-field', style: { justifyContent: 'flex-end' } }, h('button', { type: 'button', className: 'llm-mon-btn', onClick: () => setSettings({ ...DEFAULTS }) }, t('reset'))),
        ),
        h('div', { className: 'llm-mon-alarm-head' },
          h('span', { className: 'llm-mon-alarm-title' }, t('alarms')),
          h('div', { className: 'llm-mon-alarm-legend' },
            legendItem('success', t('alarmNormal')),
            legendItem('warn', t('alarmLevel1')),
            legendItem('error', t('alarmLevel2')),
          ),
        ),
        h('div', { className: 'llm-mon-thresholds' },
          thresholdRow({ label: t('chartGpu'), unit: '%' }, 'gpuWarn', 'gpuHot', 30),
          thresholdRow({ label: t('chartVram'), unit: '%' }, 'vramWarn', 'vramHot', 40),
          thresholdRow({ label: t('chartTemp'), unit: '°C' }, 'tempWarn', 'tempHot', 30),
          thresholdRow({ label: t('powerAlarm'), unit: '%' }, 'powerWarn', 'powerHot', 30),
          thresholdRow({ label: t('chartCpu'), unit: '%' }, 'cpuWarn', 'cpuHot', 20),
          thresholdRow({ label: t('memoryAlarm'), unit: '%' }, 'memWarn', 'memHot', 30),
        ),
      ) : null

      const modelStrip = data && ollama?.online && activeModel ? h('div', { className: 'llm-mon-model' },
        activeModel.contextLength ? h('span', { className: 'llm-mon-pill' }, `${t('context')} ${fmtContext(activeModel.contextLength)}`) : null,
        activeModel.quantization ? h('span', { className: 'llm-mon-pill' }, activeModel.quantization) : null,
        isFiniteNumber(activeModel.size) ? h('span', { className: 'llm-mon-pill' }, `${gib(activeModel.size / 1048576, 1)} GiB`) : null,
        isFiniteNumber(activeModel.gpuSharePct) ? h('span', { className: 'llm-mon-split' },
          h('span', { className: 'llm-mon-split-bar', 'aria-hidden': true }, h('i', { style: { width: `${clamp(activeModel.gpuSharePct, 0, 100)}%` } })),
          h('span', { className: 'llm-mon-split-gpu' }, `GPU ${fmtNum(activeModel.gpuSharePct, 1)}%`),
          h('span', null, `${t('splitRam')} ${fmtNum(activeModel.cpuSharePct, 1)}%`),
        ) : null,
      ) : null

      const hostBar = h('div', { className: 'llm-mon-hostbar' },
        h('div', { className: 'llm-mon-meter' },
          h('span', { className: 'llm-mon-meter-label' }, t('cpu')),
          h('div', { className: 'llm-mon-bar', role: 'progressbar', 'aria-label': t('cpu'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': isFiniteNumber(cpuUsage) ? Math.round(cpuUsage) : undefined },
            h('i', { className: cpuTone, style: { width: `${clamp(cpuUsage || 0, 0, 100)}%` } }),
          ),
          h(AnimatedNumber, { className: 'llm-mon-meter-value', value: cpuUsage, format: value => `${fmtNum(value, 1)}%`, reduced }),
        ),
        h('div', { className: 'llm-mon-meter' },
          h('span', { className: 'llm-mon-meter-label' }, t('ram')),
          h('div', { className: 'llm-mon-bar', role: 'progressbar', 'aria-label': t('ram'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': isFiniteNumber(memoryUsedPct) ? Math.round(memoryUsedPct) : undefined },
            h('i', { className: memoryTone, style: { width: `${clamp(memoryUsedPct || 0, 0, 100)}%` } }),
          ),
          h(AnimatedNumber, {
            className: 'llm-mon-meter-value',
            value: isFiniteNumber(data?.memory?.usedBytes) ? data.memory.usedBytes / 1073741824 : null,
            format: value => `${fmtNum(value, 1)} / ${fmtNum(data?.memory?.totalBytes / 1073741824, 1)} GiB`,
            reduced,
          }),
        ),
      )

      const chartsCard = h('div', { className: 'llm-mon-card llm-mon-charts-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('charts')),
          h('span', { className: 'llm-mon-chart-window' }, `${settings.historySeconds}${t('secondsShort')}`),
        ),
        h('div', { className: 'llm-mon-charts' },
          chart(t('chartGpu'), series.gpu, 0, 100, '%', 0, gpuTone),
          chart(t('chartVram'), series.vram, 0, 100, '%', 0, vramTone),
          chart(t('chartTemp'), series.temp, 20, 100, '°C', 1, temperatureTone),
          chart(t('chartCpu'), series.cpu, 0, 100, '%', 1, cpuTone),
        ),
      )

      return h(Fragment, null,
        h('style', null, CSS),
        h('section', { className: `llm-mon density-${settings.density}`, 'aria-label': t('aria'), 'data-llm-monitor': 'v3' },
          h('header', { className: 'llm-mon-header' },
            h('div', { className: 'llm-mon-heading' },
              h('div', { className: 'llm-mon-titleline' },
                h('strong', { className: 'llm-mon-title' }, t('title')),
                h('span', { className: `llm-mon-status llm-mon-status-${statusClass}` },
                  h('span', { className: `llm-mon-dot ${statusClass}`, 'aria-hidden': true }),
                  statusText,
                ),
              ),
              data && activeModel ? h('div', { className: 'llm-mon-model-heading', title: activeModel.name }, activeModel.name) : null,
            ),
            h('div', { className: 'llm-mon-chips' },
              chip('GPU', h(AnimatedNumber, { className: 'llm-mon-chip-value', value: util, format: value => `${Math.round(value)}%`, reduced })),
              chip('VRAM', h(AnimatedNumber, { className: 'llm-mon-chip-value', value: vramPct, format: value => `${Math.round(value)}%`, reduced })),
              chip(t('speed'), h(AnimatedNumber, { className: 'llm-mon-chip-value', value: displaySpeed, format: value => `${fmtNum(value, 1)} tok/s`, reduced, duration: 720 }), livePhase === 'generating'),
              paused ? h('span', { className: 'llm-mon-chip llm-mon-chip-paused' }, t('paused')) : null,
            ),
            h('div', { className: 'llm-mon-actions' },
              h('button', { type: 'button', className: 'llm-mon-iconbtn', title: paused ? t('resume') : t('pause'), 'aria-label': paused ? t('resume') : t('pause'), 'aria-pressed': paused, onClick: () => setPaused(value => !value) }, paused ? '▶' : '⏸'),
              h('button', { type: 'button', className: 'llm-mon-iconbtn', title: t('openSettings'), 'aria-label': t('openSettings'), 'aria-pressed': settingsOpen, onClick: () => setSettingsOpen(value => !value) }, '⚙'),
            ),
          ),
          h('div', { className: 'llm-mon-body' },
            netError ? h('div', { className: 'llm-mon-banner error', role: 'alert' }, `${t('unreachable')} · ${netError}${data ? ` · ${t('stale')}` : ''}`) : null,
            settingsPanel,
            !data && !netError ? h('div', { className: 'llm-mon-loading' }, h('span', { className: 'llm-mon-spinner' }), t('loading')) : null,
            modelStrip,
            data ? h(Fragment, null,
              h('div', { className: 'llm-mon-grid-main' }, gpuCard, tokenCard),
              chartsCard,
              hostBar,
              h('div', { className: 'llm-mon-foot' },
                h('span', null, `${t('updated')} ${fmtClock(data.collectedAt)} · ${paused ? t('paused') : `${settings.refreshMs / 1000}s`}`),
                data.ollama?.version ? h('span', null, `Ollama ${data.ollama.version}`) : null,
              ),
            ) : null,
          ),
        ),
      )
    }

    function MonitorGlyph() {
      return h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true, style: { display: 'block' } },
        h('path', { d: 'M4.2 16.6a8.4 8.4 0 0 1 15.7-1.3', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', opacity: 0.52 }),
        h('path', { d: 'M4.2 16.6a8.4 8.4 0 0 1 12.7-6', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
        h('path', { d: 'M12.1 16l3.4-5.7', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' }),
        h('circle', { cx: 12.1, cy: 16, r: 1.7, fill: 'currentColor' }),
        h('path', { d: 'M6.3 19.6h2M10.3 19.6h2M14.3 19.6h3.4', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', opacity: 0.65 }),
      )
    }

    function MonitorPage({ t }) {
      return h('div', { className: 'llm-mon-page', role: 'region', 'aria-label': t('pageAria') },
        h(MonitorView, { t }),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, STRINGS), 'local-llm-monitor: locale')
        const t = ctx.locale.bind(NS)
        const PANEL_ID = 'local-llm-monitor'
        function LocalLlmMonitorPage() {
          return h(MonitorPage, { t })
        }
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 20,
          label: () => t('sidebarLabel'),
        }, MonitorGlyph))
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
        }, LocalLlmMonitorPage))
      },
    }
  },
})
