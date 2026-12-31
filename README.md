# dsh-local-llm-monitor

用于 DeepSeek Harness 的本地大模型实时运行中心。完整说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 一句话安装

在启用了插件管理工具的 DSH 会话（Standard / PTC / Creator 预设默认启用）中，直接发送这句话：

> 安装这个 DSH 插件：`dsh-local-llm-monitor@1.2.0`

English:

> Install this DSH plugin: `dsh-local-llm-monitor@1.2.0`

插件已发布到 npm 公共仓库。DSH 会按包名从 npm（或其镜像）下载并启用，不需要下载压缩包或手动复制目录。

也可以直接从 GitHub 标签安装：

> 安装这个 DSH 插件：`github:DrWU-MI/dsh-local-llm-monitor#v1.2.0`

English:

> Install this DSH plugin from GitHub: `github:DrWU-MI/dsh-local-llm-monitor#v1.2.0`

快速使用：在 DSH Plugins 中确认「本地大模型监控」已启用。左侧导航会出现「AI部署」入口，点击即可打开填满主区域的自适应仪表盘；对话页面与输入框保持原样。点击齿轮可调整刷新频率、走势窗口、显示密度和告警阈值。

## 1.2 运行中心

仪表盘保留原总览，并增加三个标签页：

- **总览**：模型、上下文、GPU 四环、实时输出与速度、30 Hz 趋势、Ollama 进程 CPU/RAM 与系统内存。Token 卡片底部新增当前上下文占用条与剩余 token，模型条显示保活倒计时。
- **请求**：排队/预填充/生成阶段时间线和耗时、近似首 Token 延迟、当前上下文已用/剩余/上限、输入输出占比、停滞检测、请求/失败/取消/日志错误统计，以及 GPU 瞬时与近 190 秒平均能效（`tok/W`、`Wh / 1k tokens`）。
- **硬件**：Ollama 进程 CPU/RAM、按进程的 GPU 计算与显存带宽归属、降频原因与活动掩码、P-State/计算模式/时钟/显存控制器诊断、系统物理内存/提交内存/页面文件或交换空间，以及每逻辑核心 CPU 热力图。
- **事件**：模型加载/卸载与最近加载耗时、保活倒计时、按当前两级阈值计算并带时间戳/持续时间/峰值的告警历史，以及可筛选的模型、请求与脱敏日志事件。

插件在 Host 侧后台工作：检测到 Ollama 有模型运行时以目标 30 Hz 记录趋势（约每 3 秒采样一次系统进程与内存，约每 200 ms 增量读取日志）。即使没有打开仪表盘，最近约 3 分钟的趋势与告警输入也会保留；打开后直接显示历史窗口。所有值都从本机 Ollama、NVIDIA 工具、操作系统接口与 Ollama 日志实时读取，不含预填的机器数据。配置项见 [docs/DETAIL.md](docs/DETAIL.md#配置)：`ollamaUrl` 可改服务地址，`logPath` 可覆盖 Ollama 日志路径。

告警采用两级阈值：GPU 利用率、显存、GPU 温度、功耗、CPU、系统内存正常为绿色，超过一级显示黄色，超过二级显示红色；每个指标的阈值均以 1 个单位为步长微调，并保持一级不高于二级、二级不低于一级。告警历史用同一组阈值从最近 190 秒的 30 Hz 历史反推；短暂抖动会合并或忽略，不改变实时颜色判定。

## 隐私与跨机器

- 不内置任何用户名、盘符、用户目录、特定模型或显卡信息、演示数值；所有运行时数据来自当前电脑。
- 快照路由要求当前 DSH 会话，只返回监控字段：运行模型、GPU/CPU/内存/核心、Ollama 相关进程的角色与用量、GPU 进程归属汇总、当前/最后请求的阶段与 token、启动后的请求/错误计数、模型生命周期、脱敏事件、能效估算与趋势缓冲。
- 不返回日志路径、已安装模型列表、提示词、补全内容、原始日志消息、其他程序名称或进程 PID。系统查询失败只返回通用错误/错误码。
- Linux 的 `ps` 和 `/proc/meminfo`、macOS 的 `ps` 与 `vm.swapusage` 提供 graceful fallback；GPU 与详细 NVIDIA 字段在无 `nvidia-smi` 的平台上显示不可用。
- 数据只在本机处理，不上传，不落盘；取消或失败不会修改 Ollama 设置。

## 已知边界

- 已验证的 Ollama 0.40.x 在默认 INFO 级别不持续输出逐 token 行：生成阶段会先用上一次真实生成速度外推 token/速度，并明确标记为「估算」，请求完成后用日志中的 `eval time` 校正。首 Token 延迟由 `init_sampler` 近似，不等同于网络首包延迟；没有可用历史速度时不会伪造速度。
- GPU 进程归属的 pmon 只提供活动度百分比，不提供每进程显存容量；诊断中的显存控制器活动度也不等同于实际 GB/s。
- 能效按 GPU 实时功耗积分，只覆盖生成阶段，不含桌面、待机或预填充能耗。
- 停滞检测是日志进度与引擎活动度的启发式组合，不是强制超时或自动中止机制。

## 实现

- `index.js` + `lib/monitor.js` + `lib/system.js`：Host 侧采样器、日志解析与快照路由 `/local-llm-monitor/snapshot`。
- `client.js`：通过 `sidebar.panellist` 与 `main` 注册原生「AI部署」全页仪表盘，使用 DSH 主题变量并随主题切换；总览与请求/硬件/事件视图共享同一快照。
- 仓库：https://github.com/DrWU-MI/dsh-local-llm-monitor
- npm：https://www.npmjs.com/package/dsh-local-llm-monitor
