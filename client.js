window.__ModuleLoader__.load({
  id: 'dsh-local-llm-monitor',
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
        tabsAria: '监控视图',
        tabOverview: '总览',
        tabRequests: '请求',
        tabHardware: '硬件',
        tabEvents: '事件',
        ctxCurrent: '当前请求',
        ctxLast: '上次请求',
        ctxIdle: '上下文空闲',
        ctxUsed: '已用',
        ctxRemaining: '剩余',
        ctxLimit: '窗口上限',
        ctxPrompt: '输入',
        ctxOutput: '输出',
        ctxUsedPct: '占用',
        ctxNearLimit: '已接近上下文上限，可能需要压缩或开启新会话',
        ctxLastHint: '上半部分为当前请求；空闲时显示最近一次请求的占用',
        estimatedShort: '估算',
        logUnavailable: 'Ollama 日志不可用，无法估算请求阶段与首 Token 延迟',
        estimatedHint: '当前 Ollama 未持续输出逐 Token 计数；生成阶段按上次生成速度估算，完成后会校正为实际值。',
        keepAlive: '保活',
        keepAliveForever: '常驻',
        keepAliveExpired: '等待卸载',
        keepAliveNoExpiry: '未设置过期时间',
        requestCurrent: '当前请求',
        requestLast: '最近一次请求',
        requestNone: '暂无请求',
        requestTimeline: '阶段时间线',
        phaseQueued: '排队',
        phasePrefill: '预填充',
        phaseGenerating: '生成',
        phaseIdle: '空闲',
        ttftLabel: '首 Token 延迟',
        ttftHint: '从请求开始到开始解码；由日志时间近似估算',
        totalElapsed: '已耗时',
        queueWait: '排队等待',
        prefillTime: '预填充',
        generationTime: '生成',
        generatedLabel: '已生成',
        generationSpeed: '生成速度',
        stallTitle: '停滞检测',
        stallDetected: '检测到无进展',
        stallOk: '推理活跃',
        stallUnknown: '等待更多采样',
        stallHint: '结合日志进度、生成速度与引擎活动度判断',
        stallThresholdLabel: '判定阈值',
        sinceProgress: '距上次进展',
        engineActivity: '引擎活动',
        engineActive: '活跃',
        engineIdle: '无活动',
        engineUnknown: '数据不足',
        requestStatsTitle: '请求与错误',
        completedCount: '完成',
        failedCount: '失败',
        cancelledCount: '取消',
        logErrorCount: '错误日志',
        logWarningCount: '警告',
        inferenceCount: '推理 HTTP',
        sinceMonitorStart: '插件启动以来',
        lastFailureLabel: '最近失败',
        lastCompletedLabel: '最近完成',
        lastErrorLabel: '最近错误',
        httpStatusLabel: '状态码',
        noneYet: '暂无',
        efficiencyTitle: 'GPU 能效',
        tokPerWatt: 'tok/W',
        whPer1k: 'Wh / 1k tok',
        efficiencyCurrent: '当前瞬时',
        efficiencyWindow: '近 190 秒平均',
        efficiencyTokens: '窗口生成',
        efficiencyEnergy: '估算耗电',
        efficiencyUnavailable: '等待 GPU 功耗与生成速度',
        efficiencyHint: '按 GPU 实时功耗估算，仅统计生成阶段，不含桌面与预填充能耗',
        lastRequestTitle: '上次请求',
        noActiveRequest: '当前没有活动请求',
        noCompletedRequest: '尚未观察到完成的请求',
        processTitle: 'Ollama 进程',
        processHint: 'CPU 为占整机逻辑核心比例；内存为工作集 RSS，多个进程合计可能包含共享内存',
        role_runner: '模型运行进程',
        role_server: 'Ollama 服务',
        role_app: '桌面应用',
        cpuShareLabel: '整机 CPU',
        ramShareLabel: '内存',
        processCountLabel: '进程数',
        ollamaTotal: 'Ollama 合计',
        noProcesses: '未找到 Ollama 进程',
        osSampling: '正在采样操作系统进程…',
        osUnavailable: '操作系统遥测不可用',
        sampleAge: '采样于',
        memoryPressureTitle: '系统内存压力',
        physicalMemory: '物理内存',
        commitMemory: '提交内存',
        pagefile: '页面文件',
        swap: '交换空间',
        memoryPressureHint: '物理内存、提交上限与页面文件/交换空间分开显示',
        availableLabel: '可用',
        gpuAttributionTitle: 'GPU 进程归属',
        gpuAttributionHint: '比较 Ollama 与其他程序的 GPU 计算和显存带宽活动度',
        gpuOllama: 'Ollama',
        gpuOther: '其他程序',
        gpuProcessCount: '进程数',
        gpuCompute: '计算 SM',
        gpuBandwidth: '显存带宽',
        gpuAttributionNote: 'pmon 只提供活动度百分比，不提供每进程显存容量；其他程序不展示名称',
        gpuDiagnosticsTitle: 'GPU 运行诊断',
        throttleTitle: '降频原因',
        throttleNone: '未触发降频原因',
        throttleUnavailable: '驱动未提供降频原因字段',
        throttle_gpuIdle: 'GPU 空闲',
        throttle_applicationsClocksSetting: '应用频率限制',
        throttle_swPowerCap: '软件功耗墙',
        throttle_hwSlowdown: '硬件降速',
        throttle_hwThermalSlowdown: '硬件过热',
        throttle_hwPowerBrakeSlowdown: '功耗制动',
        throttle_swThermalSlowdown: '软件过热',
        throttle_syncBoost: '同步加速',
        activeMaskLabel: '活动掩码',
        pstateLabel: 'P-State',
        computeModeLabel: '计算模式',
        graphicsClockLabel: '核心频率',
        memoryClockLabel: '显存时钟',
        controllerHint: '显存控制器活动时间占比，不等同于实际 GB/s',
        memoryClockPctLabel: '显存时钟速度',
        cpuCoreTitle: '每核心 CPU',
        cpuCoreHint: '每个逻辑核心的实时占用',
        coreLabel: '核心',
        noCoreData: '等待 CPU 采样',
        eventsTitle: '运行事件',
        eventAll: '全部',
        eventModelFilter: '模型',
        eventRequestFilter: '请求',
        eventLogFilter: '日志',
        noEvents: '暂无事件',
        event_model_loaded: '模型加载',
        event_model_unloaded: '模型卸载',
        event_request_completed: '请求完成',
        event_request_failed: '请求失败',
        event_request_cancelled: '请求取消',
        event_log_error: '日志错误',
        event_log_warning: '日志警告',
        loadDurationLabel: '加载耗时',
        initialDetected: '启动时检测到已加载',
        lastLoadLabel: '最近加载',
        readyAtLabel: '就绪于',
        lifecycleTitle: '模型生命周期',
        currentModelLabel: '当前模型',
        noLoadedModel: '未加载模型',
        keepAliveTitle: '保活倒计时',
        keepAliveHint: '由 Ollama 的 expires_at 计算',
        alertHistoryTitle: '告警历史',
        alertHistoryHint: '最近约 3 分钟内超过两级阈值的持续片段；阈值修改后会重新计算',
        noAlerts: '窗口内没有告警',
        ongoingLabel: '进行中',
        durationLabel: '持续',
        peakLabel: '峰值',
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
        tabsAria: 'Monitor views',
        tabOverview: 'Overview',
        tabRequests: 'Requests',
        tabHardware: 'Hardware',
        tabEvents: 'Events',
        ctxCurrent: 'Current request',
        ctxLast: 'Last request',
        ctxIdle: 'Context idle',
        ctxUsed: 'Used',
        ctxRemaining: 'Remaining',
        ctxLimit: 'Window limit',
        ctxPrompt: 'Prompt',
        ctxOutput: 'Output',
        ctxUsedPct: 'Used',
        ctxNearLimit: 'Context is near its limit; consider compacting or starting a new chat',
        ctxLastHint: 'The upper value is the current request; when idle it shows the last request',
        estimatedShort: 'approx.',
        logUnavailable: 'Ollama log unavailable; request phases and TTFT cannot be estimated',
        estimatedHint: 'This Ollama build does not stream per-token counts. Generation is extrapolated from the previous speed and corrected when the request completes.',
        keepAlive: 'Keep-alive',
        keepAliveForever: 'Resident',
        keepAliveExpired: 'Expiring',
        keepAliveNoExpiry: 'No expiry set',
        requestCurrent: 'Current request',
        requestLast: 'Last request',
        requestNone: 'No requests yet',
        requestTimeline: 'Phase timeline',
        phaseQueued: 'Queued',
        phasePrefill: 'Prefill',
        phaseGenerating: 'Generating',
        phaseIdle: 'Idle',
        ttftLabel: 'Time to first token',
        ttftHint: 'From request start to decoding; approximated from log timing',
        totalElapsed: 'Elapsed',
        queueWait: 'Queue wait',
        prefillTime: 'Prefill',
        generationTime: 'Generation',
        generatedLabel: 'Generated',
        generationSpeed: 'Generation speed',
        stallTitle: 'Stall detection',
        stallDetected: 'No progress detected',
        stallOk: 'Inference active',
        stallUnknown: 'Awaiting more samples',
        stallHint: 'Uses log progress, generation speed and engine activity',
        stallThresholdLabel: 'Threshold',
        sinceProgress: 'Since last progress',
        engineActivity: 'Engine activity',
        engineActive: 'Active',
        engineIdle: 'Idle',
        engineUnknown: 'Unavailable',
        requestStatsTitle: 'Requests & errors',
        completedCount: 'Completed',
        failedCount: 'Failed',
        cancelledCount: 'Cancelled',
        logErrorCount: 'Errors',
        logWarningCount: 'Warnings',
        inferenceCount: 'Inference HTTP',
        sinceMonitorStart: 'Since monitor started',
        lastFailureLabel: 'Last failure',
        lastCompletedLabel: 'Last completed',
        lastErrorLabel: 'Last error',
        httpStatusLabel: 'HTTP',
        noneYet: 'None yet',
        efficiencyTitle: 'GPU efficiency',
        tokPerWatt: 'tok/W',
        whPer1k: 'Wh / 1k tok',
        efficiencyCurrent: 'Live estimate',
        efficiencyWindow: '190 s average',
        efficiencyTokens: 'Generated in window',
        efficiencyEnergy: 'Estimated energy',
        efficiencyUnavailable: 'Awaiting GPU power and generation speed',
        efficiencyHint: 'Estimated from live GPU power during generation only; excludes desktop and prefill energy',
        lastRequestTitle: 'Last request',
        noActiveRequest: 'No active request',
        noCompletedRequest: 'No completed request observed yet',
        processTitle: 'Ollama processes',
        processHint: 'CPU is the share of all logical cores. Memory is working-set RSS; totals may include shared memory.',
        role_runner: 'Model runner',
        role_server: 'Ollama service',
        role_app: 'Desktop app',
        cpuShareLabel: 'Machine CPU',
        ramShareLabel: 'Memory',
        processCountLabel: 'Processes',
        ollamaTotal: 'Ollama total',
        noProcesses: 'No Ollama processes found',
        osSampling: 'Sampling OS processes…',
        osUnavailable: 'OS telemetry unavailable',
        sampleAge: 'Sampled',
        memoryPressureTitle: 'System memory pressure',
        physicalMemory: 'Physical RAM',
        commitMemory: 'Commit',
        pagefile: 'Pagefile',
        swap: 'Swap',
        memoryPressureHint: 'Physical RAM, commit limit and pagefile/swap are shown separately',
        availableLabel: 'Available',
        gpuAttributionTitle: 'GPU process attribution',
        gpuAttributionHint: 'Compare Ollama against other applications for GPU compute and memory-bandwidth activity',
        gpuOllama: 'Ollama',
        gpuOther: 'Other apps',
        gpuProcessCount: 'Processes',
        gpuCompute: 'Compute SM',
        gpuBandwidth: 'Memory bandwidth',
        gpuAttributionNote: 'pmon reports activity percentages, not per-process VRAM bytes; names of other apps are never shown',
        gpuDiagnosticsTitle: 'GPU diagnostics',
        throttleTitle: 'Clock event reasons',
        throttleNone: 'No throttle reason is active',
        throttleUnavailable: 'Driver did not report clock event reasons',
        throttle_gpuIdle: 'GPU idle',
        throttle_applicationsClocksSetting: 'App clock limit',
        throttle_swPowerCap: 'SW power cap',
        throttle_hwSlowdown: 'HW slowdown',
        throttle_hwThermalSlowdown: 'HW thermal slowdown',
        throttle_hwPowerBrakeSlowdown: 'HW power brake',
        throttle_swThermalSlowdown: 'SW thermal slowdown',
        throttle_syncBoost: 'Sync boost',
        activeMaskLabel: 'Active mask',
        pstateLabel: 'P-State',
        computeModeLabel: 'Compute mode',
        graphicsClockLabel: 'Graphics clock',
        memoryClockLabel: 'Memory clock',
        controllerHint: 'Share of time the memory controller is active, not GB/s',
        memoryClockPctLabel: 'Memory clock speed',
        cpuCoreTitle: 'Per-core CPU',
        cpuCoreHint: 'Live usage of every logical core',
        coreLabel: 'Core',
        noCoreData: 'Waiting for CPU samples',
        eventsTitle: 'Runtime events',
        eventAll: 'All',
        eventModelFilter: 'Model',
        eventRequestFilter: 'Requests',
        eventLogFilter: 'Logs',
        noEvents: 'No events yet',
        event_model_loaded: 'Model loaded',
        event_model_unloaded: 'Model unloaded',
        event_request_completed: 'Request completed',
        event_request_failed: 'Request failed',
        event_request_cancelled: 'Request cancelled',
        event_log_error: 'Log error',
        event_log_warning: 'Log warning',
        loadDurationLabel: 'Load time',
        initialDetected: 'Detected already loaded at startup',
        lastLoadLabel: 'Last load',
        readyAtLabel: 'Ready at',
        lifecycleTitle: 'Model lifecycle',
        currentModelLabel: 'Current model',
        noLoadedModel: 'No model loaded',
        keepAliveTitle: 'Keep-alive countdown',
        keepAliveHint: 'Computed from Ollama expires_at',
        alertHistoryTitle: 'Alert history',
        alertHistoryHint: 'Episodes above the two-level thresholds in the last ~3 minutes; recomputed when thresholds change',
        noAlerts: 'No alerts in this window',
        ongoingLabel: 'Ongoing',
        durationLabel: 'Duration',
        peakLabel: 'Peak',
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

    function fmtDuration(value, digits = 1) {
      if (!isFiniteNumber(value)) return '—'
      const ms = Math.max(0, value)
      if (ms < 1000) return `${Math.round(ms)} ms`
      if (ms < 60000) return `${(ms / 1000).toFixed(digits)} s`
      const pad = number => String(number).padStart(2, '0')
      if (ms < 3600000) return `${Math.floor(ms / 60000)}m ${pad(Math.floor((ms % 60000) / 1000))}s`
      return `${Math.floor(ms / 3600000)}h ${pad(Math.floor((ms % 3600000) / 60000))}m`
    }

    function fmtBytes(value, digits = 1) {
      if (!isFiniteNumber(value)) return '—'
      const sign = value < 0 ? '-' : ''
      const bytes = Math.abs(value)
      if (bytes >= 1073741824) return `${sign}${(bytes / 1073741824).toFixed(digits)} GiB`
      if (bytes >= 1048576) return `${sign}${(bytes / 1048576).toFixed(digits)} MiB`
      if (bytes >= 1024) return `${sign}${(bytes / 1024).toFixed(digits)} KiB`
      return `${sign}${Math.round(bytes)} B`
    }

    function fmtPctCompact(value) {
      if (!isFiniteNumber(value)) return '—'
      if (value > 0 && value < 0.1) return '<0.1%'
      return `${fmtNum(value, value < 10 ? 1 : 0)}%`
    }

    function countdownText(expiresAt, now, t) {
      if (!expiresAt) return t('keepAliveNoExpiry')
      const target = Date.parse(expiresAt)
      if (!Number.isFinite(target)) return t('keepAliveNoExpiry')
      const remaining = target - now
      if (remaining > 365 * 86400000) return t('keepAliveForever')
      if (remaining <= 0) return t('keepAliveExpired')
      const pad = number => String(number).padStart(2, '0')
      const seconds = Math.floor(remaining / 1000)
      const days = Math.floor(seconds / 86400)
      const hours = Math.floor((seconds % 86400) / 3600)
      const minutes = Math.floor((seconds % 3600) / 60)
      const rest = seconds % 60
      return days > 0 ? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(rest)}` : `${pad(hours)}:${pad(minutes)}:${pad(rest)}`
    }

    function useNow(enabled = true) {
      const [now, setNow] = useState(() => Date.now())
      useEffect(() => {
        if (!enabled) return undefined
        setNow(Date.now())
        const timer = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(timer)
      }, [enabled])
      return now
    }

    function deriveAlertEpisodes(history, metrics) {
      if (!Array.isArray(history) || !history.length) return []
      const samples = history.filter(item => item && isFiniteNumber(item.t))
      if (!samples.length) return []
      const maxGap = 3000
      const mergeGap = 2500
      const minimumDuration = 500
      const allEpisodes = []
      for (const metric of metrics) {
        const warn = metric.warn
        const hot = Math.max(metric.hot, warn)
        if (!isFiniteNumber(warn) || !isFiniteNumber(hot)) continue
        const raw = []
        let active = null
        let previousAt = null
        const finish = (endAt, ongoing = false) => {
          if (!active) return
          active.end = endAt
          active.ongoing = ongoing
          raw.push(active)
          active = null
        }
        for (const sample of samples) {
          const at = sample.t
          const value = sample[metric.key]
          if (previousAt !== null && at - previousAt > maxGap) {
            if (active) finish(previousAt)
            previousAt = null
          }
          if (!isFiniteNumber(value)) {
            if (active) finish(previousAt ?? at)
            previousAt = at
            continue
          }
          const level = value >= hot ? 2 : value >= warn ? 1 : 0
          if (active) {
            if (level === 0) {
              finish(previousAt ?? at)
              previousAt = at
              continue
            }
            const dt = Math.max(0, at - (active.lastSampleAt ?? at))
            if (level === 2) active.level2Ms += dt
            else active.level1Ms += dt
            if (value > active.peak) {
              active.peak = value
              active.peakAt = at
            }
            active.maxLevel = Math.max(active.maxLevel, level)
            active.lastSampleAt = at
            active.lastAboveAt = at
            active.lastValue = value
          } else if (level > 0) {
            active = {
              start: at,
              end: at,
              lastSampleAt: at,
              lastAboveAt: at,
              lastValue: value,
              peak: value,
              peakAt: at,
              maxLevel: level,
              level1Ms: 0,
              level2Ms: 0,
              ongoing: false,
            }
          }
          previousAt = at
        }
        if (active) finish(previousAt ?? active.lastAboveAt, true)
        const merged = []
        for (const episode of raw) {
          const previous = merged[merged.length - 1]
          if (previous && episode.start - previous.end <= mergeGap) {
            previous.end = Math.max(previous.end, episode.end)
            if (episode.peak > previous.peak) {
              previous.peak = episode.peak
              previous.peakAt = episode.peakAt
            }
            previous.maxLevel = Math.max(previous.maxLevel, episode.maxLevel)
            previous.level1Ms += episode.level1Ms
            previous.level2Ms += episode.level2Ms
            previous.ongoing = episode.ongoing
            previous.lastAboveAt = episode.lastAboveAt
          } else {
            merged.push({ ...episode })
          }
        }
        for (const episode of merged) {
          const durationMs = Math.max(0, episode.end - episode.start)
          if (durationMs < minimumDuration) continue
          allEpisodes.push({
            ...episode,
            metric: metric.key,
            label: metric.label,
            unit: metric.unit,
            digits: metric.digits,
            durationMs,
          })
        }
      }
      return allEpisodes
        .map((episode, index) => ({ ...episode, id: `${episode.metric}-${episode.start}-${index}` }))
        .sort((left, right) => right.start - left.start)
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
.llm-mon-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:clamp(8px,1.25vh,13px);padding:clamp(9px,1.4vh,15px) clamp(13px,1.8vw,22px) clamp(8px,1.1vh,12px);overflow-y:auto;overflow-x:hidden}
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
.llm-mon-tabs{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:3px;padding:3px;align-self:flex-start;max-width:100%;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-2)}
.llm-mon-tab{appearance:none;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);padding:5px 14px;font-size:11.5px;font-weight:650;line-height:1.35;white-space:nowrap;cursor:pointer}
.llm-mon-tab:hover{color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 60%,transparent)}
.llm-mon-tab[aria-selected="true"]{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.llm-mon-tab:focus-visible,.llm-mon-filter:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.llm-mon-tabview{flex:1 1 0;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:clamp(8px,1.1vh,12px);padding:1px 3px 3px 1px}
.llm-mon-tabview>*{flex:none}
.llm-mon-overview-panel{flex:1 1 0;min-height:0;display:flex;flex-direction:column;gap:clamp(8px,1.25vh,13px)}
.llm-mon-deep-grid{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:clamp(8px,1vw,12px);align-items:stretch}
.llm-mon-deep-card{flex:none;min-height:0;overflow:hidden}
.llm-mon-deep-card.span-2{grid-column:1/-1}
.llm-mon-hero-row{display:flex;align-items:flex-end;justify-content:space-between;gap:10px 16px;flex-wrap:wrap;min-width:0}
.llm-mon-big-value{font-size:clamp(25px,3.4vh,36px);line-height:1;font-weight:720;letter-spacing:-.03em;color:var(--dsw-alias-label-primary);white-space:nowrap}
.llm-mon-big-value small{font-size:12px;font-weight:600;letter-spacing:0;color:var(--dsw-alias-label-secondary);margin-left:4px}
.llm-mon-metric-label{font-size:10.5px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:7px;margin-top:10px}
.llm-mon-kpi{min-width:0;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.llm-mon-kpi>span{display:block;font-size:10px;line-height:1.3;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-kpi>strong{display:block;margin-top:2px;font-size:16px;line-height:1.15;font-weight:700;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-kpi>strong small{font-size:10px;font-weight:550;color:var(--dsw-alias-label-secondary)}
.llm-mon-note{font-size:10.5px;line-height:1.45;color:var(--dsw-alias-label-secondary);margin-top:8px}
.llm-mon-note.warn{color:var(--dsw-alias-state-warn-primary)}
.llm-mon-note.error{color:var(--dsw-alias-state-error-primary)}
.llm-mon-chipline{display:flex;align-items:center;flex-wrap:wrap;gap:5px 7px}
.llm-mon-status-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border:1px solid currentColor;border-radius:999px;background:var(--dsw-alias-bg-layer-1);font-size:10px;font-weight:650;line-height:1.5;white-space:nowrap}
.llm-mon-status-chip.llm-mon-tone-success{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 8%,var(--dsw-alias-bg-layer-1))}
.llm-mon-status-chip.llm-mon-tone-warn{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,var(--dsw-alias-bg-layer-1))}
.llm-mon-status-chip.llm-mon-tone-error{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1))}
.llm-mon-context-compact{flex:none;display:flex;flex-direction:column;gap:5px;margin-top:7px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.llm-mon-context-compact.idle{opacity:.76}
.llm-mon-context-line{display:flex;align-items:baseline;gap:8px;min-width:0;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.llm-mon-context-line>strong{font-weight:650;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-context-line>.llm-mon-context-value{margin-left:auto;text-align:right;color:var(--dsw-alias-label-primary);font-weight:650;white-space:nowrap}
.llm-mon-context-line>.llm-mon-context-value{min-width:0;overflow:hidden;text-overflow:ellipsis}
.llm-mon-context-bar{height:5px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden}
.llm-mon-context-bar>i{display:block;height:100%;min-width:0;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .7s cubic-bezier(.22,.7,.25,1),background .3s ease}
.llm-mon-context-bar>i.warn{background:var(--dsw-alias-state-warn-primary)}
.llm-mon-context-bar>i.error{background:var(--dsw-alias-state-error-primary)}
.llm-mon-context-hero{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:3px}
.llm-mon-context-hero .llm-mon-big-value{color:var(--dsw-alias-label-primary)}
.llm-mon-stack{display:flex;width:100%;height:9px;margin:9px 0 6px;border-radius:99px;overflow:hidden;background:var(--dsw-alias-border-l1);gap:1px}
.llm-mon-stack>i{display:block;height:100%;min-width:0;transition:width .7s cubic-bezier(.22,.7,.25,1)}
.llm-mon-stack.inactive{opacity:.58}
.llm-mon-stack>.llm-mon-stack-prompt{background:var(--dsw-alias-brand-primary)}
.llm-mon-stack>.llm-mon-stack-output{background:var(--dsw-alias-state-success-primary)}
.llm-mon-stack>.llm-mon-stack-last{background:var(--dsw-alias-state-idle-primary);opacity:.5}
.llm-mon-legend{display:flex;align-items:center;flex-wrap:wrap;gap:4px 12px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.llm-mon-legend>span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.llm-mon-legend i{display:inline-block;width:7px;height:7px;flex:none;border-radius:2px}
.llm-mon-legend i.prompt{background:var(--dsw-alias-brand-primary)}
.llm-mon-legend i.output{background:var(--dsw-alias-state-success-primary)}
.llm-mon-legend i.last{background:var(--dsw-alias-state-idle-primary)}
.llm-mon-ctx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;margin-top:9px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.llm-mon-mini-kv{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.llm-mon-mini-kv>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-mini-kv>b{font-weight:650;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-phase-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.llm-mon-phase-total{font-size:clamp(23px,3vh,32px);line-height:1.05;font-weight:720;letter-spacing:-.025em;color:var(--dsw-alias-label-primary);white-space:nowrap}
.llm-mon-phase-total small{font-size:11px;font-weight:600;letter-spacing:0;color:var(--dsw-alias-label-secondary);margin-left:4px}
.llm-mon-timeline{display:flex;width:100%;height:10px;margin:10px 0 8px;border-radius:99px;overflow:hidden;background:var(--dsw-alias-border-l1);gap:1px}
.llm-mon-timeline>i{display:block;height:100%;min-width:0;transition:width .35s ease}
.llm-mon-seg-queue{background:var(--dsw-alias-state-idle-primary);opacity:.5}
.llm-mon-seg-prefill{background:var(--dsw-alias-brand-primary)}
.llm-mon-seg-generation{background:var(--dsw-alias-state-success-primary)}
.llm-mon-phase-list{display:flex;flex-direction:column;gap:4px}
.llm-mon-phase-row{display:flex;align-items:center;gap:8px;min-width:0;padding:4px 0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.llm-mon-phase-row.current{color:var(--dsw-alias-label-primary)}
.llm-mon-phase-row.current .llm-mon-phase-dot{box-shadow:0 0 0 3px color-mix(in srgb,currentColor 16%,transparent)}
.llm-mon-phase-dot{width:7px;height:7px;flex:none;border-radius:50%;background:var(--dsw-alias-border-l2)}
.llm-mon-phase-dot.queue{background:var(--dsw-alias-state-idle-primary)}
.llm-mon-phase-dot.prefill{background:var(--dsw-alias-brand-primary)}
.llm-mon-phase-dot.generating{background:var(--dsw-alias-state-success-primary)}
.llm-mon-phase-name{font-weight:600;white-space:nowrap}
.llm-mon-phase-detail{min-width:0;color:var(--dsw-alias-label-secondary);font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-phase-time{margin-left:auto;flex:none;font-weight:650;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-stall{display:flex;align-items:center;flex-wrap:wrap;gap:5px 10px;margin-top:9px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.llm-mon-stall>strong{font-size:11px;font-weight:650;white-space:nowrap}
.llm-mon-stall .llm-mon-stall-meta{margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-stall.success{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 42%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 6%,var(--dsw-alias-bg-layer-1))}
.llm-mon-stall.warn{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,var(--dsw-alias-bg-layer-1))}
.llm-mon-stall.error{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 55%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,var(--dsw-alias-bg-layer-1))}
.llm-mon-stall.idle{opacity:.82}
.llm-mon-eff-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:5px}
.llm-mon-eff-box{min-width:0;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.llm-mon-eff-box>span{display:block;font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-eff-value{display:flex;align-items:baseline;gap:5px;margin-top:3px;font-size:clamp(20px,2.7vh,28px);line-height:1.05;font-weight:720;letter-spacing:-.025em;color:var(--dsw-alias-label-primary);white-space:nowrap}
.llm-mon-eff-value small{font-size:10px;font-weight:550;letter-spacing:0;color:var(--dsw-alias-label-secondary)}
.llm-mon-eff-sub{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.llm-mon-eff-sub b{font-weight:650;color:var(--dsw-alias-label-primary);white-space:nowrap}
.llm-mon-counter-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:5px}
.llm-mon-counter{min-width:0;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.llm-mon-counter>span{display:block;font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-counter>strong{display:block;margin-top:1px;font-size:19px;line-height:1.15;font-weight:720;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.llm-mon-counter.error>strong{color:var(--dsw-alias-state-error-primary)}
.llm-mon-counter.warn>strong{color:var(--dsw-alias-state-warn-primary)}
.llm-mon-counter.success>strong{color:var(--dsw-alias-state-success-primary)}
.llm-mon-counter-note{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 12px;margin-top:7px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.llm-mon-counter-note b{font-weight:650;color:var(--dsw-alias-label-primary)}
.llm-mon-process-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-top:5px}
.llm-mon-process-summary .llm-mon-kpi{background:var(--dsw-alias-bg-layer-1)}
.llm-mon-process-list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.llm-mon-process-row{display:grid;grid-template-columns:minmax(0,1fr) 72px 96px;align-items:center;gap:8px;padding:6px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);font-size:11px}
.llm-mon-process-row.header{padding-top:0;padding-bottom:0;border:0;background:transparent;font-size:9.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.llm-mon-process-name{display:flex;align-items:center;gap:7px;min-width:0;font-weight:600;color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-process-role-dot{width:7px;height:7px;flex:none;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.llm-mon-process-row .num{text-align:right;font-weight:650;white-space:nowrap;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.llm-mon-process-row.header .num{font-weight:600;color:var(--dsw-alias-label-secondary)}
.llm-mon-memory-list{display:flex;flex-direction:column;gap:10px;margin-top:5px}
.llm-mon-pressure{display:flex;flex-direction:column;gap:4px;min-width:0}
.llm-mon-pressure-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.llm-mon-pressure-head>span:first-child{font-weight:600;white-space:nowrap}
.llm-mon-pressure-head>.value{color:var(--dsw-alias-label-primary);font-weight:650;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-pressure-bar{height:7px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden}
.llm-mon-pressure-bar>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .7s cubic-bezier(.22,.7,.25,1),background .3s ease}
.llm-mon-pressure-bar>i.success{background:var(--dsw-alias-state-success-primary)}
.llm-mon-pressure-bar>i.warn{background:var(--dsw-alias-state-warn-primary)}
.llm-mon-pressure-bar>i.error{background:var(--dsw-alias-state-error-primary)}
.llm-mon-pressure-sub{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:9.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-gpu-attr-list{display:flex;flex-direction:column;gap:7px;margin-top:5px}
.llm-mon-gpu-attr-group{padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.llm-mon-gpu-attr-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:11px;font-weight:650;color:var(--dsw-alias-label-primary)}
.llm-mon-gpu-attr-head small{font-size:9.5px;font-weight:500;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-gpu-attr-cells{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.llm-mon-gpu-attr-cell{min-width:0}
.llm-mon-gpu-attr-cell .label{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:9.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-gpu-attr-cell .label b{font-size:11px;font-weight:650;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.llm-mon-gpu-attr-cell .bar{height:5px;margin-top:4px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden}
.llm-mon-gpu-attr-cell .bar>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .7s cubic-bezier(.22,.7,.25,1)}
.llm-mon-gpu-attr-group.other .bar>i{background:var(--dsw-alias-state-idle-primary)}
.llm-mon-throttles{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 8px}
.llm-mon-throttle{display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-1);font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-throttle.active{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,var(--dsw-alias-bg-layer-1))}
.llm-mon-throttle.inactive{opacity:.55}
.llm-mon-throttle:not(.active):not(.inactive){opacity:.85}
.llm-mon-clock-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 14px;margin-top:5px}
.llm-mon-clock{min-width:0}
.llm-mon-clock .label{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:10px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-clock .label b{font-weight:650;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.llm-mon-clock .track{height:5px;margin-top:4px;border-radius:99px;background:var(--dsw-alias-border-l1);overflow:hidden}
.llm-mon-clock .track>i{display:block;height:100%;border-radius:inherit;background:var(--dsw-alias-brand-primary);transition:width .7s cubic-bezier(.22,.7,.25,1)}
.llm-mon-heatmap{display:grid;grid-template-columns:repeat(auto-fit,minmax(48px,1fr));gap:5px;margin-top:6px}
.llm-mon-heat-cell{--llm-fill:18%;display:flex;flex-direction:column;gap:2px;min-width:0;padding:5px 6px;border:1px solid color-mix(in srgb,currentColor 34%,var(--dsw-alias-border-l1));border-radius:8px;background:color-mix(in srgb,currentColor var(--llm-fill),var(--dsw-alias-bg-layer-1))}
.llm-mon-heat-cell .core{font-size:9px;font-weight:600;line-height:1.25;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.llm-mon-heat-cell .pct{font-size:12.5px;font-weight:700;line-height:1.2;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-events-layout{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(8px,1vw,12px);align-items:stretch}
.llm-mon-lifecycle{display:flex;flex-direction:column;gap:7px;min-width:0;margin-top:4px}
.llm-mon-lifecycle .model{font-size:13px;font-weight:650;line-height:1.35;color:var(--dsw-alias-label-primary);overflow-wrap:anywhere}
.llm-mon-lifecycle .countdown{font-size:clamp(23px,3vh,31px);line-height:1.05;font-weight:720;letter-spacing:-.025em;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-lifecycle .countdown.near{color:var(--dsw-alias-state-warn-primary)}
.llm-mon-lifecycle .countdown.gone{color:var(--dsw-alias-state-error-primary)}
.llm-mon-lifecycle .caption{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.llm-mon-lifecycle .lastload{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1);font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.llm-mon-lifecycle .lastload b{font-weight:650;color:var(--dsw-alias-label-primary)}
.llm-mon-events-card{min-height:0}
.llm-mon-event-filters{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin:2px 0 3px}
.llm-mon-filter{appearance:none;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);padding:2px 9px;font-size:10px;font-weight:600;line-height:1.6;white-space:nowrap;cursor:pointer}
.llm-mon-filter:hover{color:var(--dsw-alias-label-primary)}
.llm-mon-filter[aria-pressed="true"]{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.llm-mon-event-list,.llm-mon-alert-list{display:flex;flex-direction:column;min-height:0;max-height:380px;overflow-y:auto;overflow-x:hidden;padding-right:2px}
.llm-mon-event{display:flex;align-items:flex-start;gap:9px;padding:8px 0;border-top:1px solid var(--dsw-alias-border-l1)}
.llm-mon-event:first-child{border-top:0}
.llm-mon-event-mark{flex:none;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;border:1px solid currentColor;border-radius:7px;background:color-mix(in srgb,currentColor 9%,var(--dsw-alias-bg-layer-1));font-size:11px;font-weight:750;line-height:1}
.llm-mon-event-main{flex:1;min-width:0}
.llm-mon-event-head{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px}
.llm-mon-event-title{font-size:11.5px;line-height:1.3;font-weight:650;color:var(--dsw-alias-label-primary)}
.llm-mon-event-time{margin-left:auto;font-size:10px;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-event-detail{margin-top:2px;font-size:10.5px;line-height:1.45;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.llm-mon-alert-list{gap:7px;margin-top:3px}
.llm-mon-alert-item{min-width:0;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.llm-mon-alert-head{display:flex;align-items:center;flex-wrap:wrap;gap:4px 7px;min-width:0}
.llm-mon-alert-head strong{font-size:11.5px;font-weight:650;color:var(--dsw-alias-label-primary);white-space:nowrap}
.llm-mon-alert-level{display:inline-flex;align-items:center;padding:1px 6px;border:1px solid currentColor;border-radius:999px;font-size:9.5px;font-weight:650;line-height:1.5;white-space:nowrap}
.llm-mon-alert-peak{margin-left:auto;font-size:10.5px;font-weight:650;color:var(--dsw-alias-label-primary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-alert-track{position:relative;height:6px;margin:6px 0 4px;border-radius:99px;overflow:hidden;background:var(--dsw-alias-border-l1)}
.llm-mon-alert-track>i{position:absolute;top:0;bottom:0;min-width:2px;border-radius:99px;background:currentColor}
.llm-mon-alert-times{display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:2px 10px;font-size:9.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}
.llm-mon-alert-times b{font-weight:650;color:var(--dsw-alias-label-primary)}
.llm-mon-keepalive-pill{max-width:100%}
.llm-mon-keepalive-pill .value{max-width:190px;overflow:hidden;text-overflow:ellipsis}
.llm-mon-deep-card .llm-mon-empty{min-height:120px;flex:1 1 auto}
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
@container (max-width:900px){
  .llm-mon-deep-grid,.llm-mon-events-layout{grid-template-columns:minmax(0,1fr)}
}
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
  .llm-mon-tabview{flex:none;min-height:auto;overflow:visible}
  .llm-mon-overview-panel{flex:none}
  .llm-mon-deep-card{min-height:auto}
}
@container (max-width:470px){
  .llm-mon-rings{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .llm-mon-charts{grid-template-columns:1fr}
  .llm-mon-charts-card{min-height:640px}
  .llm-mon-heading{max-width:64vw}
  .llm-mon-model-heading{font-size:19px}
  .llm-mon-chips{justify-content:flex-start}
  .llm-mon-counter-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .llm-mon-process-row{grid-template-columns:minmax(0,1fr) 60px 82px;gap:4px;font-size:10.5px}
  .llm-mon-process-summary{grid-template-columns:repeat(2,minmax(0,1fr))}
  .llm-mon-heatmap{grid-template-columns:repeat(auto-fit,minmax(42px,1fr))}
}
@media (prefers-reduced-motion:reduce){
  .llm-mon-card,.llm-mon-hostbar{animation:none}
  .llm-mon-dot.active,.llm-mon-dot.prefill,.llm-mon-live-generating .llm-mon-live-dot,.llm-mon-live-prompt .llm-mon-live-dot,.llm-mon-chip-dot,.llm-mon-idle-line::after,.llm-mon-spinner{animation:none}
  .llm-mon-bar>i,.llm-mon-progress>i,.llm-mon-ring-value,.llm-mon-split-bar>i,.llm-mon-context-bar>i,.llm-mon-stack>i,.llm-mon-timeline>i,.llm-mon-pressure-bar>i,.llm-mon-gpu-attr-cell .bar>i,.llm-mon-clock .track>i{transition:none}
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

    function TokenCard({ live, speed, speedSeries, speedStamps, capacity, reduced, paused, t, context }) {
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
        const base = live.generatedTokens + (live.estimated ? 0 : Math.min(3.2, Math.max(0, (Date.now() - live.updatedAt) / 1000)) * (live.recentTps || 0))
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
            const age = current.estimated ? 0 : Math.min(3.2, Math.max(0, (Date.now() - current.updatedAt) / 1000))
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
        ? live.generatedTokens + (live.estimated ? 0 : Math.min(3.2, Math.max(0, (Date.now() - live.updatedAt) / 1000)) * (live.recentTps || 0))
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
        h(ContextCompact, { context, t }),
      )
    }

    function ContextCompact({ context, t }) {
      if (!context || !isFiniteNumber(context.limit) || context.limit <= 0) return null
      const active = Boolean(context.active)
      const used = active ? Math.max(0, context.usedTokens || 0) : 0
      const remaining = Math.max(0, context.limit - used)
      const usedPct = active ? (isFiniteNumber(context.usedPct) ? context.usedPct : pct(used, context.limit) || 0) : 0
      const tone = usedPct >= 95 ? 'error' : usedPct >= 80 ? 'warn' : ''
      return h('div', { className: `llm-mon-context-compact${active ? '' : ' idle'}` },
        h('div', { className: 'llm-mon-context-line' },
          h('strong', null, active ? `${t('context')} · ${t('ctxCurrent')}` : t('ctxIdle')),
          h('span', { className: 'llm-mon-context-value', title: `${t('ctxUsed')} ${fmtNum(used)} / ${fmtNum(context.limit)} · ${t('ctxRemaining')} ${fmtNum(remaining)}` },
            `${active && context.estimated ? '≈' : ''}${fmtNum(used)} / ${fmtContext(context.limit)} · ${t('ctxRemaining')} ${fmtNum(remaining)}`,
          ),
        ),
        h('div', { className: 'llm-mon-context-bar', role: 'progressbar', 'aria-label': t('context'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(clamp(usedPct, 0, 100)) },
          h('i', { className: tone, style: { width: `${clamp(usedPct, 0, 100)}%` } }),
        ),
      )
    }

    function KeepAlivePill({ expiresAt, t }) {
      const now = useNow(Boolean(expiresAt))
      if (!expiresAt) return null
      const target = Date.parse(expiresAt)
      const title = Number.isFinite(target)
        ? `${t('keepAliveTitle')} · ${new Date(target).toLocaleString()}`
        : t('keepAliveHint')
      return h('span', { className: 'llm-mon-chip llm-mon-keepalive-pill', title },
        h('span', { className: 'llm-mon-chip-label' }, t('keepAlive')),
        h('span', { className: 'llm-mon-chip-value value' }, countdownText(expiresAt, now, t)),
      )
    }

    function RequestPanel({ data, t, settings, reduced }) {
      const tokens = data?.tokens || {}
      const live = tokens.live && tokens.live.active ? tokens.live : null
      const last = tokens.last || null
      const stats = tokens.stats || null
      const context = data?.context || null
      const efficiency = data?.efficiency || null
      const active = Boolean(live)
      const phaseKey = active ? live.phase : 'idle'
      const estimatedOutput = Boolean(active && live.estimated)
      const queueMs = active ? live.queueMs : last?.queueMs
      const prefillMs = active ? live.prefillElapsedMs : last?.promptMs
      const generationMs = active ? live.generationElapsedMs : last?.generationMs
      const numeric = value => (isFiniteNumber(value) ? Math.max(0, value) : 0)
      const phaseSum = numeric(queueMs) + numeric(prefillMs) + numeric(generationMs)
      const rawTotal = active ? live.totalElapsedMs : last?.totalMs
      const totalMs = isFiniteNumber(rawTotal)
        ? Math.max(numeric(rawTotal), phaseSum)
        : (phaseSum > 0 ? phaseSum : null)
      const denominator = Math.max(phaseSum, numeric(totalMs), 1)
      const ttftMs = active ? live.ttftMs : last?.ttftMs
      const generatedTokens = active ? live.generatedTokens : last?.generatedTokens
      const generationTps = active ? (live.recentTps ?? live.generationTps) : last?.generationTps
      const promptTokens = active ? (live.promptTokens ?? live.promptProcessed) : last?.promptTokens
      let badgeTone = 'idle'
      let badgeText = last ? t('requestLast') : t('requestNone')
      if (active) {
        if (live.stalled) {
          badgeTone = 'error'
          badgeText = t('stallDetected')
        } else if (phaseKey === 'generating') {
          badgeTone = 'success'
          badgeText = `${t('phaseGenerating')}${estimatedOutput ? ` · ${t('estimatedShort')}` : ''}`
        } else if (phaseKey === 'prompt') {
          badgeTone = 'brand'
          badgeText = t('phasePrefill')
        } else if (phaseKey === 'queued') {
          badgeText = t('phaseQueued')
        }
      }
      const stage = (key, label, ms, detail, current) => h('div', { className: `llm-mon-phase-row${current ? ' current' : ''}` },
        h('span', { className: `llm-mon-phase-dot ${key}`, 'aria-hidden': true }),
        h('span', { className: 'llm-mon-phase-name' }, label),
        detail ? h('span', { className: 'llm-mon-phase-detail' }, detail) : null,
        h('span', { className: 'llm-mon-phase-time' }, fmtDuration(ms)),
      )
      const kpi = (label, value, unit, title) => h('div', { className: 'llm-mon-kpi', title: title || undefined },
        h('span', null, label),
        h('strong', null, value, unit ? h('small', null, unit) : null),
      )
      const segment = (className, ms, label) => numeric(ms) > 0
        ? h('i', { className, style: { width: `${(numeric(ms) / denominator) * 100}%` }, title: `${label} ${fmtDuration(ms)}` })
        : null

      let stall = null
      if (active && (phaseKey === 'prompt' || phaseKey === 'generating')) {
        const stalled = Boolean(live.stalled)
        const busy = live.engineBusy
        const engineKnown = phaseKey === 'generating' || phaseKey === 'prompt'
        const tone = stalled ? 'error' : 'success'
        const headline = stalled ? t('stallDetected') : t('stallOk')
        const showEngine = engineKnown && (stalled || busy === true)
        stall = h('div', { className: `llm-mon-stall ${tone}`, title: t('stallHint') },
          h('strong', null, `${t('stallTitle')} · ${headline}`),
          showEngine ? h('span', null, `${t('engineActivity')} ${busy === true ? t('engineActive') : busy === false ? t('engineIdle') : t('engineUnknown')}`) : null,
          h('span', { className: 'llm-mon-stall-meta' }, `${t('sinceProgress')} ${fmtDuration(live.progressAgeMs)} / ${t('stallThresholdLabel')} ${fmtDuration(live.stallThresholdMs)}`),
        )
      }

      const phaseCard = h('div', { className: 'llm-mon-card llm-mon-deep-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('requestTimeline')),
          h('span', { className: 'llm-mon-badge' }, active ? t('requestCurrent') : last ? t('requestLast') : t('requestNone')),
        ),
        h('div', { className: 'llm-mon-phase-head' },
          h('div', null,
            h('span', { className: 'llm-mon-metric-label' }, t('totalElapsed')),
            h('div', { className: 'llm-mon-phase-total' }, fmtDuration(totalMs)),
          ),
          h('span', { className: `llm-mon-status-chip llm-mon-tone-${badgeTone}` }, badgeText),
        ),
        h('div', { className: 'llm-mon-timeline', role: 'img', 'aria-label': `${t('requestTimeline')} ${fmtDuration(totalMs)}` },
          segment('llm-mon-seg-queue', queueMs, t('queueWait')),
          segment('llm-mon-seg-prefill', prefillMs, t('prefillTime')),
          segment('llm-mon-seg-generation', generationMs, t('generationTime')),
        ),
        h('div', { className: 'llm-mon-phase-list' },
          stage('queue', t('phaseQueued'), queueMs, null, active && phaseKey === 'queued'),
          stage('prefill', t('phasePrefill'), prefillMs,
            active && phaseKey === 'prompt' && isFiniteNumber(live.promptTps)
              ? `${fmtPctCompact((live.promptProgress || 0) * 100)} · ${fmtNum(live.promptTps, 1)} tok/s`
              : null,
            active && phaseKey === 'prompt',
          ),
          stage('generating', t('phaseGenerating'), generationMs, estimatedOutput ? t('estimatedShort') : null, active && phaseKey === 'generating'),
        ),
        h('div', { className: 'llm-mon-kpi-grid' },
          kpi(t('ttftLabel'), isFiniteNumber(ttftMs) ? `~${fmtDuration(ttftMs)}` : '—', null, t('ttftHint')),
          kpi(t('generatedLabel'), `${estimatedOutput ? '≈' : ''}${fmtNum(generatedTokens)}`, t('tokensUnit')),
          kpi(t('generationSpeed'), isFiniteNumber(generationTps) ? `${estimatedOutput ? '~' : ''}${fmtNum(generationTps, 1)}` : '—', 'tok/s'),
          kpi(t('ctxPrompt'), fmtNum(promptTokens), t('tokensUnit')),
        ),
        stall,
        tokens.available === false ? h('div', { className: 'llm-mon-note warn' }, t('logUnavailable')) : null,
        estimatedOutput ? h('div', { className: 'llm-mon-note' }, t('estimatedHint')) : null,
      )

      let contextCard
      if (!context || !isFiniteNumber(context.limit) || context.limit <= 0) {
        contextCard = h('div', { className: 'llm-mon-card llm-mon-deep-card' },
          h('div', { className: 'llm-mon-card-head' },
            h('span', { className: 'llm-mon-card-title' }, t('context')),
            h('span', { className: 'llm-mon-badge' }, t('ctxLimit')),
          ),
          h('div', { className: 'llm-mon-empty' }, `${t('ctxLimit')} —`),
        )
      } else {
        const contextActive = Boolean(context.active)
        const source = contextActive ? context : context.last
        const used = source ? Math.max(0, source.usedTokens || 0) : 0
        const prompt = source ? Math.max(0, source.promptTokens || 0) : 0
        const output = source ? Math.max(0, source.outputTokens || 0) : 0
        const remaining = Math.max(0, context.limit - used)
        const usedPct = clamp((used / context.limit) * 100, 0, 100)
        const fillPct = clamp((used / context.limit) * 100, 0, 100)
        const promptWidth = used > 0 ? fillPct * (prompt / used) : 0
        const outputWidth = used > 0 ? fillPct * (output / used) : 0
        const estimated = Boolean(contextActive && context.estimated)
        const nearTone = usedPct >= 95 ? 'error' : 'warn'
        contextCard = h('div', { className: 'llm-mon-card llm-mon-deep-card' },
          h('div', { className: 'llm-mon-card-head' },
            h('span', { className: 'llm-mon-card-title' }, t('context')),
            h('span', { className: 'llm-mon-badge' }, contextActive ? t('ctxCurrent') : source ? t('ctxLast') : t('ctxIdle')),
          ),
          h('div', { className: 'llm-mon-context-hero' },
            h('div', null,
              h('span', { className: 'llm-mon-metric-label' }, t('ctxUsedPct')),
              h('div', { className: 'llm-mon-big-value', title: `${fmtNum(used)} / ${fmtNum(context.limit)}` }, fmtPctCompact(usedPct)),
            ),
            h('div', { className: 'llm-mon-metric-label' }, `${estimated ? '≈' : ''}${fmtNum(used)} / ${fmtContext(context.limit)}`),
          ),
          h('div', { className: `llm-mon-stack${contextActive ? '' : ' inactive'}`, role: 'img', 'aria-label': `${t('context')} ${fmtPctCompact(usedPct)}` },
            promptWidth > 0 ? h('i', { className: 'llm-mon-stack-prompt', style: { width: `${promptWidth}%` } }) : null,
            outputWidth > 0 ? h('i', { className: 'llm-mon-stack-output', style: { width: `${outputWidth}%` } }) : null,
          ),
          h('div', { className: 'llm-mon-legend' },
            h('span', null, h('i', { className: 'prompt', 'aria-hidden': true }), `${t('ctxPrompt')} ${estimated ? '≈' : ''}${fmtNum(prompt)}`),
            h('span', null, h('i', { className: 'output', 'aria-hidden': true }), `${t('ctxOutput')} ${estimated ? '≈' : ''}${fmtNum(output)}`),
          ),
          h('div', { className: 'llm-mon-ctx-grid' },
            h('div', { className: 'llm-mon-mini-kv' }, h('span', null, t('ctxRemaining')), h('b', null, fmtNum(remaining))),
            h('div', { className: 'llm-mon-mini-kv', title: fmtNum(context.limit) }, h('span', null, t('ctxLimit')), h('b', null, fmtContext(context.limit))),
            last && isFiniteNumber(last.completedAt)
              ? h('div', { className: 'llm-mon-mini-kv', style: { gridColumn: '1/-1' } }, h('span', null, t('lastCompletedLabel')), h('b', null, fmtClock(last.completedAt)))
              : null,
          ),
          contextActive && usedPct >= 80 ? h('div', { className: `llm-mon-note ${nearTone}` }, t('ctxNearLimit')) : null,
          estimated ? h('div', { className: 'llm-mon-note' }, t('estimatedHint')) : null,
        )
      }

      const current = efficiency?.current || null
      const window = efficiency?.window || null
      const effBox = (label, metric, noteLines) => h('div', { className: 'llm-mon-eff-box' },
        h('span', null, label),
        h('div', { className: 'llm-mon-eff-value' },
          metric ? fmtNum(metric.tokensPerWatt, 2) : '—',
          h('small', null, t('tokPerWatt')),
        ),
        h('div', { className: 'llm-mon-eff-sub' },
          h('span', null, metric ? `${fmtNum(metric.whPer1000Tokens, 2)} ${t('whPer1k')}` : t('noneYet')),
        ),
        noteLines,
      )
      const efficiencyCard = h('div', { className: 'llm-mon-card llm-mon-deep-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('efficiencyTitle')),
          h('span', { className: 'llm-mon-badge' }, t('estimatedShort')),
        ),
        current || window ? h(Fragment, null,
          h('div', { className: 'llm-mon-eff-grid' },
            effBox(t('efficiencyCurrent'), current,
              current ? h('div', { className: 'llm-mon-note' }, `${fmtNum(current.tps, 1)} tok/s · ${fmtNum(current.powerW, 1)} W`) : null,
            ),
            effBox(t('efficiencyWindow'), window,
              window ? h('div', { className: 'llm-mon-note' }, `${t('efficiencyTokens')} ${fmtNum(window.tokens)} · ${t('efficiencyEnergy')} ${fmtNum(window.energyWh, 3)} Wh`) : null,
            ),
          ),
          !window ? h('div', { className: 'llm-mon-note' }, t('efficiencyUnavailable')) : null,
          h('div', { className: 'llm-mon-note' }, t('efficiencyHint')),
        ) : h('div', { className: 'llm-mon-empty' }, t('efficiencyUnavailable')),
      )

      const statValue = key => stats && isFiniteNumber(stats[key]) ? fmtNum(stats[key]) : '—'
      const counter = (label, key, tone) => {
        const value = stats ? stats[key] : null
        const activeTone = isFiniteNumber(value) && value > 0 ? tone : ''
        return h('div', { className: `llm-mon-counter${activeTone ? ` ${activeTone}` : ''}` },
          h('span', null, label),
          h('strong', null, statValue(key)),
        )
      }
      const timestampOrNone = value => isFiniteNumber(value) ? fmtClock(value) : t('noneYet')
      const lastCompletedAt = stats?.lastCompletedAt ?? last?.completedAt ?? null
      const statsCard = h('div', { className: 'llm-mon-card llm-mon-deep-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('requestStatsTitle')),
          h('span', { className: 'llm-mon-badge' }, t('sinceMonitorStart')),
        ),
        h('div', { className: 'llm-mon-counter-grid' },
          counter(t('completedCount'), 'completedRequests', 'success'),
          counter(t('failedCount'), 'failedRequests', 'error'),
          counter(t('cancelledCount'), 'cancelledRequests', 'warn'),
          counter(t('inferenceCount'), 'inferenceRequests', ''),
          counter(t('logErrorCount'), 'logErrors', 'error'),
          counter(t('logWarningCount'), 'logWarnings', 'warn'),
        ),
        h('div', { className: 'llm-mon-ctx-grid' },
          h('div', { className: 'llm-mon-mini-kv' }, h('span', null, t('lastCompletedLabel')), h('b', null, timestampOrNone(lastCompletedAt))),
          h('div', { className: 'llm-mon-mini-kv' },
            h('span', null, t('lastFailureLabel')),
            h('b', null, isFiniteNumber(stats?.lastFailedAt)
              ? `${fmtClock(stats.lastFailedAt)} · HTTP ${stats.lastFailedStatus ?? '—'}`
              : t('noneYet')),
          ),
          h('div', { className: 'llm-mon-mini-kv', style: { gridColumn: '1/-1' } },
            h('span', null, t('lastErrorLabel')),
            h('b', null, timestampOrNone(stats?.lastErrorAt)),
          ),
        ),
      )

      return h('div', { className: 'llm-mon-deep-grid' }, phaseCard, contextCard, efficiencyCard, statsCard)
    }

    function HardwarePanel({ data, t, settings }) {
      const system = data?.system || {}
      const memory = system.memory || null
      const gpu = data?.gpu || {}
      const gpuProcesses = data?.gpuProcesses || null
      const cpu = data?.cpu || {}
      const card = (title, badge, children, span2 = false) => h('div', {
        className: `llm-mon-card llm-mon-deep-card${span2 ? ' span-2' : ''}`,
      },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, title),
          badge ? h('span', { className: 'llm-mon-badge' }, badge) : null,
        ),
        children,
      )
      const pressureRow = (label, usedBytes, totalBytes, givenPct) => {
        if (!isFiniteNumber(totalBytes) || totalBytes <= 0) return null
        const value = isFiniteNumber(givenPct) ? givenPct : pct(usedBytes, totalBytes)
        if (!isFiniteNumber(value)) return null
        const tone = alarmTone(value, settings.memWarn, settings.memHot)
        return h('div', { className: 'llm-mon-pressure' },
          h('div', { className: 'llm-mon-pressure-head' },
            h('span', null, label),
            h('span', { className: 'value' }, `${fmtPctCompact(value)} · ${fmtBytes(usedBytes)} / ${fmtBytes(totalBytes)}`),
          ),
          h('div', {
            className: 'llm-mon-pressure-bar',
            role: 'progressbar',
            'aria-label': label,
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuenow': Math.round(clamp(value, 0, 100)),
          }, h('i', { className: tone === 'idle' ? '' : tone, style: { width: `${clamp(value, 0, 100)}%` } })),
          h('div', { className: 'llm-mon-pressure-sub' },
            h('span', null, `${t('availableLabel')} ${fmtBytes(Math.max(0, totalBytes - usedBytes))}`),
          ),
        )
      }
      const memoryRows = []
      if (memory) {
        memoryRows.push(pressureRow(t('physicalMemory'), memory.physicalUsedBytes, memory.physicalTotalBytes, memory.physicalUsedPct))
        memoryRows.push(pressureRow(t('commitMemory'), memory.commitUsedBytes, memory.commitTotalBytes, memory.commitUsedPct))
        if (isFiniteNumber(memory.pageFileTotalBytes) && memory.pageFileTotalBytes > 0) {
          memoryRows.push(pressureRow(t('pagefile'), memory.pageFileUsedBytes, memory.pageFileTotalBytes, memory.pageFileUsedPct))
        } else if (isFiniteNumber(memory.swapTotalBytes) && memory.swapTotalBytes > 0) {
          memoryRows.push(pressureRow(t('swap'), memory.swapUsedBytes, memory.swapTotalBytes, memory.swapUsedPct))
        }
      }
      const memoryCard = card(t('memoryPressureTitle'), system.sampledAt ? fmtClock(system.sampledAt) : null,
        !system.available || !memory
          ? h('div', { className: 'llm-mon-empty' }, system.error ? t('osUnavailable') : t('osSampling'))
          : h(Fragment, null,
              memoryRows.some(Boolean)
                ? h('div', { className: 'llm-mon-memory-list' }, memoryRows)
                : h('div', { className: 'llm-mon-empty' }, t('osUnavailable')),
              h('div', { className: 'llm-mon-note' }, t('memoryPressureHint')),
            ),
      )

      const processes = Array.isArray(system.processes) ? system.processes : []
      const totals = system.totals || null
      const processCard = card(t('processTitle'), system.sampledAt ? fmtClock(system.sampledAt) : null,
        !system.available
          ? h('div', { className: 'llm-mon-empty' }, system.error ? t('osUnavailable') : t('osSampling'))
          : processes.length === 0
            ? h('div', { className: 'llm-mon-empty' }, t('noProcesses'))
            : h(Fragment, null,
                h('div', { className: 'llm-mon-process-summary' },
                  h('div', { className: 'llm-mon-kpi' },
                    h('span', null, t('processCountLabel')),
                    h('strong', null, fmtNum(totals?.processCount ?? processes.length)),
                  ),
                  h('div', { className: 'llm-mon-kpi' },
                    h('span', null, t('cpuShareLabel')),
                    h('strong', null, isFiniteNumber(totals?.cpuPct) ? `${fmtNum(totals.cpuPct, 1)}%` : '—'),
                  ),
                  h('div', { className: 'llm-mon-kpi' },
                    h('span', null, t('ramShareLabel')),
                    h('strong', null,
                      isFiniteNumber(totals?.memoryPct) ? `${fmtNum(totals.memoryPct, 1)}%` : '—',
                      isFiniteNumber(totals?.memoryBytes) ? h('small', null, ` · ${fmtBytes(totals.memoryBytes)}`) : null,
                    ),
                  ),
                ),
                h('div', { className: 'llm-mon-process-list' },
                  h('div', { className: 'llm-mon-process-row header' },
                    h('span', null, ''),
                    h('span', { className: 'num' }, t('cpu')),
                    h('span', { className: 'num' }, t('ram')),
                  ),
                  processes.map((process, index) => h('div', { key: `${process.role}-${index}`, className: 'llm-mon-process-row' },
                    h('span', { className: 'llm-mon-process-name' },
                      h('i', { className: 'llm-mon-process-role-dot', 'aria-hidden': true }),
                      t(`role_${process.role}`),
                    ),
                    h('span', { className: 'num' }, isFiniteNumber(process.cpuPct) ? `${fmtNum(process.cpuPct, 1)}%` : '—'),
                    h('span', { className: 'num', title: `${t('ramShareLabel')} ${fmtNum(process.memoryPct, 1)}%` }, fmtBytes(process.memoryBytes)),
                  )),
                ),
                h('div', { className: 'llm-mon-note' }, t('processHint')),
              ),
      )

      let attributionCard
      if (!gpuProcesses?.available) {
        attributionCard = card(t('gpuAttributionTitle'), null, h('div', { className: 'llm-mon-empty' }, t('noGpu')))
      } else {
        const runners = Array.isArray(gpuProcesses.ollama?.processes) ? gpuProcesses.ollama.processes : []
        const groups = []
        if (runners.length) {
          runners.forEach((runner, index) => {
            groups.push({
              label: runners.length > 1
                ? `${t('gpuOllama')} · ${t('role_runner')} ${index + 1}`
                : `${t('gpuOllama')} · ${t('role_runner')}`,
              count: 1,
              smPct: runner.smPct,
              memoryPct: runner.memoryPct,
              other: false,
            })
          })
        } else {
          groups.push({
            label: `${t('gpuOllama')} · ${t('role_runner')}`,
            count: gpuProcesses.ollama?.processCount || 0,
            smPct: gpuProcesses.ollama?.smPct,
            memoryPct: gpuProcesses.ollama?.memoryPct,
            other: false,
          })
        }
        groups.push({
          label: t('gpuOther'),
          count: gpuProcesses.others?.processCount || 0,
          smPct: gpuProcesses.others?.smPct,
          memoryPct: gpuProcesses.others?.memoryPct,
          other: true,
        })
        const attrCell = (label, value) => h('div', { className: 'llm-mon-gpu-attr-cell' },
          h('div', { className: 'label' },
            h('span', null, label),
            h('b', null, isFiniteNumber(value) ? `${fmtNum(value, 0)}%` : '—'),
          ),
          h('div', { className: 'bar' }, h('i', { style: { width: `${clamp(isFiniteNumber(value) ? value : 0, 0, 100)}%` } })),
        )
        attributionCard = card(t('gpuAttributionTitle'), gpuProcesses.sampledAt ? fmtClock(gpuProcesses.sampledAt) : null,
          h(Fragment, null,
            h('div', { className: 'llm-mon-gpu-attr-list' },
              groups.map((group, index) => h('div', { key: index, className: `llm-mon-gpu-attr-group${group.other ? ' other' : ''}` },
                h('div', { className: 'llm-mon-gpu-attr-head' },
                  h('span', null, group.label),
                  h('small', null, `${t('gpuProcessCount')} ${fmtNum(group.count)}`),
                ),
                h('div', { className: 'llm-mon-gpu-attr-cells' },
                  attrCell(t('gpuCompute'), group.smPct),
                  attrCell(t('gpuBandwidth'), group.memoryPct),
                ),
              )),
            ),
            h('div', { className: 'llm-mon-note' }, t('gpuAttributionNote')),
          ),
        )
      }

      let diagnosticsCard
      if (!gpu.available) {
        diagnosticsCard = card(t('gpuDiagnosticsTitle'), null, h('div', { className: 'llm-mon-empty' }, t('noGpu')))
      } else {
        const reasons = gpu.throttleReasons
        const activeReasons = reasons ? Object.entries(reasons).filter(([, active]) => active).map(([key]) => key) : null
        let throttleContent
        if (!reasons) {
          throttleContent = h('div', { className: 'llm-mon-note' }, t('throttleUnavailable'))
        } else if (!activeReasons.length) {
          throttleContent = h('div', { className: 'llm-mon-chipline' },
            h('span', { className: 'llm-mon-status-chip llm-mon-tone-success' }, t('throttleNone')),
          )
        } else {
          throttleContent = h('div', { className: 'llm-mon-throttles' },
            activeReasons.map(key => h('span', { key, className: 'llm-mon-throttle active' }, '⚠ ', t(`throttle_${key}`))),
          )
        }
        const clockNodes = []
        const clockRow = (label, current, maximum, givenPct, hint) => {
          const value = isFiniteNumber(givenPct) ? givenPct : pct(current, maximum)
          if (!isFiniteNumber(value)) return null
          return h('div', { className: 'llm-mon-clock', title: hint || undefined },
            h('div', { className: 'label' },
              h('span', null, label),
              isFiniteNumber(maximum)
                ? h('b', null, `${fmtNum(current)} / ${fmtNum(maximum)} MHz`)
                : h('b', null, fmtPctCompact(value)),
            ),
            h('div', { className: 'track' }, h('i', { style: { width: `${clamp(value, 0, 100)}%` } })),
          )
        }
        clockNodes.push(clockRow(t('graphicsClockLabel'), gpu.clockGraphicsMHz, gpu.clockGraphicsMaxMHz))
        clockNodes.push(clockRow(t('memoryClockLabel'), gpu.clockMemoryMHz, gpu.clockMemoryMaxMHz))
        clockNodes.push(clockRow(t('memoryController'), null, null, gpu.utilizationMemoryPct, t('controllerHint')))
        diagnosticsCard = card(t('gpuDiagnosticsTitle'), gpu.driverVersion ? `${t('driver')} ${gpu.driverVersion}` : null,
          h(Fragment, null,
            h('div', { className: 'llm-mon-metric-label' }, t('throttleTitle')),
            throttleContent,
            isFiniteNumber(gpu.throttleActiveMask) || typeof gpu.throttleActiveMask === 'string'
              ? h('div', { className: 'llm-mon-mini-kv', style: { marginTop: '8px' } },
                  h('span', null, t('activeMaskLabel')),
                  h('b', null, String(gpu.throttleActiveMask)),
                )
              : null,
            h('div', { className: 'llm-mon-clock-grid' }, clockNodes),
            h('div', { className: 'llm-mon-ctx-grid' },
              h('div', { className: 'llm-mon-mini-kv' }, h('span', null, t('pstateLabel')), h('b', null, gpu.pstate || '—')),
              h('div', { className: 'llm-mon-mini-kv' }, h('span', null, t('computeModeLabel')), h('b', null, gpu.computeMode || '—')),
            ),
            h('div', { className: 'llm-mon-note' }, t('controllerHint')),
          ),
        )
      }

      const cores = Array.isArray(cpu.coresPct) ? cpu.coresPct : []
      const heatmapCard = card(t('cpuCoreTitle'), isFiniteNumber(cpu.usagePct) ? `${t('cpu')} ${fmtNum(cpu.usagePct, 1)}%` : null,
        cores.length === 0
          ? h('div', { className: 'llm-mon-empty' }, t('noCoreData'))
          : h(Fragment, null,
              h('div', { className: 'llm-mon-heatmap' },
                cores.map((value, index) => {
                  const tone = value >= settings.cpuHot ? 'error' : value >= settings.cpuWarn ? 'warn' : 'brand'
                  const fill = Math.round(10 + clamp(isFiniteNumber(value) ? value : 0, 0, 100) * 0.35)
                  return h('div', {
                    key: index,
                    className: `llm-mon-heat-cell llm-mon-tone-${tone}`,
                    style: { '--llm-fill': `${fill}%` },
                    title: `${t('coreLabel')} ${index + 1} ${fmtNum(value, 1)}%`,
                  },
                    h('span', { className: 'core' }, `${t('coreLabel')} ${index + 1}`),
                    h('span', { className: 'pct' }, isFiniteNumber(value) ? `${fmtNum(value, 0)}%` : '—'),
                  )
                }),
              ),
              h('div', { className: 'llm-mon-note' }, t('cpuCoreHint')),
            ),
        true,
      )

      return h('div', { className: 'llm-mon-deep-grid' }, memoryCard, processCard, attributionCard, diagnosticsCard, heatmapCard)
    }

    function LifecycleCard({ model, tokens, t }) {
      const now = useNow(Boolean(model?.expiresAt))
      const target = model?.expiresAt ? Date.parse(model.expiresAt) : NaN
      const countdown = model ? countdownText(model.expiresAt, now, t) : '—'
      const forever = model && countdown === t('keepAliveForever')
      const gone = Boolean(model?.expiresAt) && Number.isFinite(target) && !forever && target <= now
      const near = Boolean(model?.expiresAt) && Number.isFinite(target) && !forever && !gone && target - now < 300000
      const stats = tokens?.stats || null
      const expiryLabel = Number.isFinite(target) ? new Date(target).toLocaleString() : t('keepAliveNoExpiry')
      return h('div', { className: 'llm-mon-card llm-mon-deep-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('lifecycleTitle')),
          h('span', { className: 'llm-mon-badge' }, model ? t('statusReady') : t('statusUnloaded')),
        ),
        h('div', { className: 'llm-mon-lifecycle' },
          h('div', { className: 'caption' }, t('currentModelLabel')),
          h('div', { className: 'model' }, model ? model.name : t('noLoadedModel')),
          model ? h(Fragment, null,
            h('div', { className: 'caption', style: { marginTop: '4px' } }, t('keepAliveTitle')),
            h('div', {
              className: `countdown${gone ? ' gone' : near ? ' near' : ''}`,
              title: `${t('keepAliveTitle')} · ${expiryLabel}`,
            }, countdown),
            h('div', { className: 'caption' }, model.expiresAt ? `${t('keepAliveHint')} · ${expiryLabel}` : t('keepAliveNoExpiry')),
          ) : h('div', { className: 'caption' }, t('noLoadedModel')),
          h('div', { className: 'lastload' },
            stats && isFiniteNumber(stats.lastLoadDurationMs)
              ? h(Fragment, null,
                  h('span', null, `${t('lastLoadLabel')} `, h('b', null, fmtDuration(stats.lastLoadDurationMs))),
                  isFiniteNumber(stats.lastLoadReadyAt) ? h('span', null, `${t('readyAtLabel')} ${fmtClock(stats.lastLoadReadyAt)}`) : null,
                )
              : h('span', null, t('noneYet')),
          ),
        ),
      )
    }

    function EventsPanel({ data, t, settings }) {
      const [eventFilter, setEventFilter] = useState('all')
      const model = data?.ollama?.running?.[0] || null
      const history = Array.isArray(data?.history) ? data.history : []
      const alertMetrics = useMemo(() => [
        { key: 'gpuUtil', label: t('chartGpu'), unit: '%', digits: 0, warn: settings.gpuWarn, hot: settings.gpuHot },
        { key: 'vramPct', label: t('chartVram'), unit: '%', digits: 0, warn: settings.vramWarn, hot: settings.vramHot },
        { key: 'temp', label: t('chartTemp'), unit: '°C', digits: 1, warn: settings.tempWarn, hot: settings.tempHot },
        { key: 'powerPct', label: t('powerAlarm'), unit: '%', digits: 0, warn: settings.powerWarn, hot: settings.powerHot },
        { key: 'cpu', label: t('chartCpu'), unit: '%', digits: 1, warn: settings.cpuWarn, hot: settings.cpuHot },
        { key: 'ramPct', label: t('memoryAlarm'), unit: '%', digits: 1, warn: settings.memWarn, hot: settings.memHot },
      ], [t, settings.gpuWarn, settings.gpuHot, settings.vramWarn, settings.vramHot, settings.tempWarn, settings.tempHot, settings.powerWarn, settings.powerHot, settings.cpuWarn, settings.cpuHot, settings.memWarn, settings.memHot])
      const episodes = useMemo(() => deriveAlertEpisodes(history, alertMetrics), [history, alertMetrics])
      const windowSpan = 190000
      const lastStamp = history.length && isFiniteNumber(history[history.length - 1]?.t) ? history[history.length - 1].t : data?.collectedAt
      const windowEnd = isFiniteNumber(lastStamp) ? lastStamp : Date.now()
      const windowStart = windowEnd - windowSpan
      const filters = [
        { id: 'all', label: t('eventAll') },
        { id: 'model', label: t('eventModelFilter') },
        { id: 'requests', label: t('eventRequestFilter') },
        { id: 'logs', label: t('eventLogFilter') },
      ]
      const events = (Array.isArray(data?.events) ? data.events : []).filter(event => {
        if (eventFilter === 'model') return event.source === 'model' || String(event.type).startsWith('model-')
        if (eventFilter === 'requests') return String(event.type).startsWith('request-')
        if (eventFilter === 'logs') return String(event.type).startsWith('log-')
        return true
      }).slice(0, 120)
      const toneByType = {
        'model-loaded': 'success',
        'model-unloaded': 'idle',
        'request-completed': 'success',
        'request-failed': 'error',
        'request-cancelled': 'warn',
        'log-error': 'error',
        'log-warning': 'warn',
      }
      const markByType = {
        'model-loaded': '▲',
        'model-unloaded': '▼',
        'request-completed': '✓',
        'request-failed': '✕',
        'request-cancelled': '∅',
        'log-error': '!',
        'log-warning': '⚠',
      }
      const describeEvent = event => {
        if (event.type === 'model-loaded') {
          return `${event.model || ''}${isFiniteNumber(event.loadDurationMs) ? ` · ${t('loadDurationLabel')} ${fmtDuration(event.loadDurationMs)}` : ''}${event.initial ? ` · ${t('initialDetected')}` : ''}`
        }
        if (event.type === 'model-unloaded') return event.model || ''
        if (event.type === 'request-completed') {
          return `${t('generatedLabel')} ${fmtNum(event.generatedTokens)} ${t('tokensUnit')} · ${fmtNum(event.generationTps, 1)} tok/s${isFiniteNumber(event.ttftMs) ? ` · ${t('ttftLabel')} ~${fmtDuration(event.ttftMs)}` : ''}`
        }
        if (event.type === 'request-failed') return `${t('httpStatusLabel')} ${event.status ?? '—'}`
        if (event.type === 'request-cancelled') return 'Ollama'
        if (event.type === 'log-error' || event.type === 'log-warning') return 'Ollama'
        return ''
      }
      const episodeItem = episode => {
        const tone = episode.maxLevel === 2 ? 'error' : 'warn'
        const duration = episode.ongoing ? Math.max(0, windowEnd - episode.start) : episode.durationMs
        const left = clamp(((episode.start - windowStart) / windowSpan) * 100, 0, 100)
        const width = clamp((duration / windowSpan) * 100, 0.7, 100 - left)
        const bothLevels = episode.level1Ms > 0 && episode.level2Ms > 0
        return h('div', { key: episode.id, className: `llm-mon-alert-item llm-mon-tone-${tone}` },
          h('div', { className: 'llm-mon-alert-head' },
            h('strong', null, episode.label),
            h('span', { className: 'llm-mon-alert-level' }, episode.maxLevel === 2 ? t('alarmLevel2') : t('alarmLevel1')),
            h('span', { className: 'llm-mon-alert-peak' }, `${t('peakLabel')} ${fmtNum(episode.peak, episode.digits)}${episode.unit}`),
          ),
          h('div', { className: 'llm-mon-alert-track', 'aria-hidden': true },
            h('i', { style: { left: `${left}%`, width: `${width}%` } }),
          ),
          h('div', { className: 'llm-mon-alert-times' },
            h('span', null, `${fmtClock(episode.start)} → ${episode.ongoing ? t('ongoingLabel') : fmtClock(episode.end)}`),
            h('span', null, `${t('durationLabel')} `, h('b', null, fmtDuration(duration)),
              bothLevels ? ` · ${t('alarmLevel1')} ${fmtDuration(episode.level1Ms)} / ${t('alarmLevel2')} ${fmtDuration(episode.level2Ms)}` : '',
            ),
          ),
        )
      }
      const alertCard = h('div', { className: 'llm-mon-card llm-mon-deep-card llm-mon-events-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('alertHistoryTitle')),
          h('span', { className: 'llm-mon-badge' }, '190 s'),
        ),
        episodes.length
          ? h('div', { className: 'llm-mon-alert-list' }, episodes.map(episodeItem))
          : h('div', { className: 'llm-mon-empty' }, t('noAlerts')),
        h('div', { className: 'llm-mon-note' }, t('alertHistoryHint')),
      )
      const eventCard = h('div', { className: 'llm-mon-card llm-mon-deep-card' },
        h('div', { className: 'llm-mon-card-head' },
          h('span', { className: 'llm-mon-card-title' }, t('eventsTitle')),
          h('span', { className: 'llm-mon-badge' }, fmtNum(events.length)),
        ),
        h('div', { className: 'llm-mon-event-filters', role: 'group', 'aria-label': t('eventsTitle') },
          filters.map(filter => h('button', {
            key: filter.id,
            type: 'button',
            className: 'llm-mon-filter',
            'aria-pressed': eventFilter === filter.id,
            onClick: () => setEventFilter(filter.id),
          }, filter.label)),
        ),
        events.length
          ? h('div', { className: 'llm-mon-event-list' },
              events.map(event => {
                const type = String(event.type || '')
                const tone = toneByType[type] || 'idle'
                const detail = describeEvent(event)
                return h('div', { key: event.id || `${type}-${event.t}`, className: 'llm-mon-event' },
                  h('span', { className: `llm-mon-event-mark llm-mon-tone-${tone}`, 'aria-hidden': true }, markByType[type] || '•'),
                  h('div', { className: 'llm-mon-event-main' },
                    h('div', { className: 'llm-mon-event-head' },
                      h('span', { className: 'llm-mon-event-title' }, t(`event_${type.replace(/-/g, '_')}`)),
                      h('span', { className: 'llm-mon-event-time' }, fmtClock(event.t)),
                    ),
                    detail ? h('div', { className: 'llm-mon-event-detail' }, detail) : null,
                  ),
                )
              }),
            )
          : h('div', { className: 'llm-mon-empty' }, t('noEvents')),
      )
      return h(Fragment, null,
        h('div', { className: 'llm-mon-events-layout' },
          alertCard,
          h(LifecycleCard, { model, tokens: data?.tokens, t }),
        ),
        eventCard,
      )
    }

    function MonitorView({ t }) {
      const [settings, setSettings] = useState(readSettings)
      const [data, setData] = useState(null)
      const [netError, setNetError] = useState(null)
      const [paused, setPaused] = useState(false)
      const [settingsOpen, setSettingsOpen] = useState(false)
      const [tab, setTab] = useState('overview')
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
        } else if (livePhase === 'queued') {
          statusClass = 'prefill'
          statusText = t('phaseQueued')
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
        context: data?.context,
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
        activeModel.expiresAt ? h(KeepAlivePill, { expiresAt: activeModel.expiresAt, t }) : null,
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

      const tabs = [
        { id: 'overview', label: t('tabOverview') },
        { id: 'requests', label: t('tabRequests') },
        { id: 'hardware', label: t('tabHardware') },
        { id: 'events', label: t('tabEvents') },
      ]
      const onTabKey = event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
        event.preventDefault()
        const currentIndex = Math.max(0, tabs.findIndex(item => item.id === tab))
        let nextIndex = currentIndex
        if (event.key === 'Home') nextIndex = 0
        else if (event.key === 'End') nextIndex = tabs.length - 1
        else nextIndex = (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
        const next = tabs[nextIndex]
        setTab(next.id)
        requestAnimationFrame(() => {
          if (typeof document !== 'undefined') document.getElementById(`llm-mon-tab-${next.id}`)?.focus()
        })
      }

      return h(Fragment, null,
        h('style', null, CSS),
        h('section', { className: `llm-mon density-${settings.density}`, 'aria-label': t('aria'), 'data-llm-monitor': 'v5' },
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
              h('div', { className: 'llm-mon-tabs', role: 'tablist', 'aria-label': t('tabsAria') },
                tabs.map(item => h('button', {
                  key: item.id,
                  id: `llm-mon-tab-${item.id}`,
                  type: 'button',
                  role: 'tab',
                  tabIndex: tab === item.id ? 0 : -1,
                  className: 'llm-mon-tab',
                  'aria-selected': tab === item.id,
                  'aria-controls': `llm-mon-panel-${item.id}`,
                  onClick: () => setTab(item.id),
                  onKeyDown: onTabKey,
                }, item.label)),
              ),
              tab === 'overview' ? h('div', {
                id: 'llm-mon-panel-overview',
                role: 'tabpanel',
                'aria-labelledby': 'llm-mon-tab-overview',
                className: 'llm-mon-overview-panel',
              },
                h('div', { className: 'llm-mon-grid-main' }, gpuCard, tokenCard),
                chartsCard,
                hostBar,
              ) : null,
              tab === 'requests' ? h('div', {
                id: 'llm-mon-panel-requests',
                role: 'tabpanel',
                'aria-labelledby': 'llm-mon-tab-requests',
                className: 'llm-mon-tabview',
              }, h(RequestPanel, { data, t, settings, reduced })) : null,
              tab === 'hardware' ? h('div', {
                id: 'llm-mon-panel-hardware',
                role: 'tabpanel',
                'aria-labelledby': 'llm-mon-tab-hardware',
                className: 'llm-mon-tabview',
              }, h(HardwarePanel, { data, t, settings })) : null,
              tab === 'events' ? h('div', {
                id: 'llm-mon-panel-events',
                role: 'tabpanel',
                'aria-labelledby': 'llm-mon-tab-events',
                className: 'llm-mon-tabview',
              }, h(EventsPanel, { data, t, settings })) : null,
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
