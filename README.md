# dsh-local-llm-monitor

用于 DeepSeek Harness 的本地大模型实时监控插件。完整说明见 [docs/DETAIL.md](docs/DETAIL.md)。

## 一句话安装

在启用了插件管理工具的 DSH 会话（Standard / PTC / Creator 预设默认启用）中，直接发送这句话：

> 安装这个 DSH 插件：`dsh-local-llm-monitor@1.1.0`

English:

> Install this DSH plugin: `dsh-local-llm-monitor@1.1.0`

插件已发布到 npm 公共仓库。DSH 会按包名从 npm（或其镜像）下载并启用，不需要下载压缩包或手动复制目录。

也可以直接从 GitHub 标签安装：

> 安装这个 DSH 插件：`github:DrWU-MI/dsh-local-llm-monitor#v1.1.0`

English:

> Install this DSH plugin from GitHub: `github:DrWU-MI/dsh-local-llm-monitor#v1.1.0`

快速使用：在 DSH Plugins 中确认「本地大模型监控」已启用。左侧导航会出现「AI部署」入口，点击即可打开填满主区域的自适应仪表盘；对话页面与输入框保持原样。点击齿轮可调整刷新频率、走势窗口、显示密度和告警阈值。

插件会在 Host 侧后台记录趋势：检测到 Ollama 已加载模型后以目标 30 Hz（每秒约 30 次）采样，因此无论是否打开仪表盘，最近约 3 分钟的趋势都会被保留；之后打开「AI部署」会直接看到最近窗口，而不是从空图开始。当前运行模型名、GPU 型号、显存、温度、功耗、token 与速度全部从本机 Ollama API、`nvidia-smi`、系统 CPU/内存与 Ollama 日志实时读取，不含预填的机器或型号数据。

配置项见 [docs/DETAIL.md](docs/DETAIL.md#配置)：`ollamaUrl` 可改服务地址，`logPath` 可覆盖 Ollama 日志路径。

告警采用两级阈值：GPU 利用率、显存、GPU 温度、功耗、CPU、系统内存正常为绿色，超过一级显示黄色，超过二级显示红色；每个指标的阈值均以 1 个单位为步长微调，并保持一级不高于二级、二级不低于一级。

隐私与跨机器：插件不内置任何用户名、盘符、用户目录、特定模型/显卡信息或演示数值；运行时数据均从当前电脑的 Ollama、NVIDIA 工具与系统接口读取。快照路由要求当前 DSH 会话，只返回监控所需的实时字段，不返回日志路径、已安装模型列表或历史请求统计；数据只在本机处理，不上传。

说明：DSH 的公开插件插槽只支持在侧栏新增独立面板入口，不能改写内置「工作区」标题区域。因此「AI部署」作为原生侧栏入口显示在工作区列表上方，而不是把内置标题拆成两个标签。

实现由两部分组成：

- `index.js` + `lib/monitor.js`：Host 侧后台趋势记录器与按需快照共用同一采样器，读取 Ollama API、`nvidia-smi`、CPU/内存与 Ollama 实时进度日志，并提供只读快照路由 `/local-llm-monitor/snapshot`。
- `client.js`：通过 `sidebar.panellist` 与 `main` 注册原生「AI部署」全页仪表盘，使用 DSH 主题变量并随主题切换；数值、环形仪表与 Canvas 走势图平滑过渡。
