# DSH 控制面模式

这是与控制面技能配套的 DeepSeek Harness（DSH）Agent 模式包，包名为 `@wisepears/dsh-control-plane-mode`。本仓库只提供 DSH 的模式定义、显示元数据和图标；控制面规则、项目模板与初始化技能不在本仓库。

## 配套关系

| 仓库 | 作用 |
|---|---|
| [Wisepears/control-plane-v1.0.0](https://github.com/Wisepears/control-plane-v1.0.0) | 控制面规则、项目模板与初始化技能。初始化后的项目根目录包含 `主AGENT.md` 等控制面文件。 |
| [Wisepears/dsh-control-plane-mode](https://github.com/Wisepears/dsh-control-plane-mode)（本仓库） | 把初始化后的控制面项目作为 DSH 的 **控制面** Agent 模式接入。 |

本仓库不修改控制面技能仓库。初始化后的项目（例如本机工作区 `DSH-ControlPlane`）是使用本模式的工作目录，不是这个模式仓库的源码，不应直接推到控制面技能仓库。

## 模式做什么

- 进入「控制面」后，主 Agent 的角色是主AGENTS（控制面大师），开工前先完整阅读当前会话工作目录下的 `主AGENT.md`，再按它指向的控制面上层材料和控制面流程工作。
- 主 Agent 通过 `subagent` 启动的子 Agent 使用 DSH 自带的 `standard` 预设。子 Agent 不继承控制面人格，也不继承主 Agent 的对话上下文，主 Agent 按控制面原文向它派发任务。
- 其余工具、技能发现、计划模式、目标、压缩与标准预设保持一致。为了让子 Agent 只走控制面指定的派发路径，未挂载 `subagent_fork` 和 workflow 子 Agent 工具。

## 安装与使用

1. 需要 DeepSeek Harness `0.3.0-rc.5`（`engines.dsh` 为 `^0.3.0-rc.5`）。克隆本仓库：`git clone https://github.com/Wisepears/dsh-control-plane-mode.git`。
2. 在 DSH 的 **插件** 页面添加克隆下来的本地目录（或由 DSH Agent 用 `plugin_manager` 的 `install_bundle` 安装该目录）。
3. 在一个已初始化的控制面项目根目录新建会话，在模式选择器中选择 **控制面**。已有会话不会自动切换模式。
4. 更新模式时在克隆目录执行 `git pull`，然后在 DSH 插件页停用再启用本模式，或让 DSH 重新加载该 bundle。

该模式假定会话工作目录是包含 `主AGENT.md` 的控制面项目根目录，不是本模式仓库自身。控制面原有的文档、技能和目录结构不由这个包改写。

## 只读控制面板

安装包同时提供一个 DSH 右侧栏只读页面 **控制面**。在控制面模式的会话里，点击输入区左侧的 **控制面** 小按钮即可打开；右侧栏的页面入口里也能找到它。

它显示：

- 当前会话的模式与工作目录；
- **最近一轮改动**：从当前会话的 `workspace/changes` 事件和 Host 的只读 `api/changes.summary` / `api/changes.diff` 路由读取实际文件改动。文件按行显示 `+新增` / `−删除`，点击文件行会展开增删行和内联差异预览；点击 **打开完整对比** 会打开 DSH 自带审查页，查看完整上下文和并排对比。没有差异快照时（例如 Host 重启后）会明确说明，而不是显示空数据。
- `UNDERSTANDING.md` 中「下一轮主导」栏的当前内容；
- 项目入口：`主AGENT.md`、`AGENTS.md`、`OBJECTIVE.md`、`UNDERSTANDING.md`、`foundation/communication-core.md`。每项说明它在控制面中的作用；存在项可直接点击，在右侧栏打开文件预览。
- 当前会话的子 Agent 列表与运行状态；

面板只读：它通过 `remote.workspaceFiles` 的只读方法读取文件，订阅已有的客户端会话事件与列表状态。`client.js` 不注册工具、提示词段、会话事件或消息，不调用会话发送接口，也不会把面板内容送给主 Agent 或子 Agent。`index.js` 的 Host 端为空实现，仅用于承载浏览器端模块。

点击文件、展开差异、打开审查页都只是你的本地界面操作，不发送消息，也不改变模型上下文。

面板是观察窗口，不是控制面状态的权威来源：改动摘要只保留最近一个已完成的顶层轮次，事件窗口可能不含更早的历史，步骤语义仍以会话和控制面原文为准。「最近一轮改动」来自 DSH 的 `workspace/changes` 记录：在 git 仓库里按轮次起止工作树比较；没有 git 或没有记录时可能只包含文件工具的编辑，终端的间接修改和未记录的子 Agent 编辑不会凭空出现。若当前会话不是「控制面」模式，面板仍可打开，但会提示这里显示的可能只是其他开发任务的改动。

模式的声明和控制面板入口在 `cordis.patch.yml`，浏览器端面板在 `client.js`，显示元数据在 `locale/`，清单在 `package.json`。
