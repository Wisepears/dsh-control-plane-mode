/*
 * Read-only Control plane observation panel.
 *
 * This module is a Client UI plugin only. It contributes a right-sidebar page
 * and a compact opener in the composer toolbar. It registers no tool, prompt
 * section, agent instruction, session event, or model-visible message. All
 * data is read from the existing Session event window, the Session catalog and
 * read-only workspace-file RPCs; it never enters either Agent's context.
 */
window.__ModuleLoader__.load({
  id: '@wisepears/dsh-control-plane-mode',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useState } = React

    const NS = 'controlPlanePanel'
    const TAB_KIND = 'control-plane-panel'
    const TAB_ID = '@wisepears/dsh-control-plane-mode'

    const dictionaries = {
      zh: {
        title: '控制面',
        readonly: '只读',
        subtitle: '只读观察面板：显示实际改动、项目入口和下一步主导。不写入会话，也不进入主 Agent 或子 Agent 的上下文。',
        open: '控制面',
        openHint: '打开控制面的只读观察面板',
        refresh: '刷新',
        reading: '读取中…',
        mode: '模式',
        modeControlPlane: '控制面',
        notControlPlane: '当前会话不是「控制面」模式。下面是这个工作区实际可读到的文件与会话改动，可能来自其他开发任务；要查看控制面轮次，请到控制面模式的会话里打开。',
        docs: '项目入口',
        docsHint: '点击存在项会在右侧栏打开文件预览。',
        openDocHint: '打开文件预览',
        docRoleMainAgent: '主 Agent 角色与接手规则',
        docRoleAgents: '工作区说明与入口路由',
        docRoleObjective: '项目目标与用户原话',
        docRoleUnderstanding: '问题域理解与下一轮主导',
        docRoleCommunication: '交流内核与工作流程',
        docsLoading: '正在检查项目文件…',
        draftPending: '新会话尚未开始；发送第一条消息后即可读取项目文件。',
        docMissing: '缺失',
        readFailed: '部分文件读取失败：',
        changes: '最近一轮改动',
        changesHint: '点击文件行展开增删内容；要查看完整上下文和并排对比，打开内置审查页。',
        changesLoading: '正在读取已完成轮次的改动…',
        changesNone: '还没有已完成的改动记录。',
        changesPending: '新会话开始后这里会出现改动。',
        changesMissing: '这一轮的改动快照已不可用（DSH 重启后会释放）。',
        changesError: '暂时无法读取这一轮的改动摘要。',
        changesEmpty: '与这一轮开始时相比，没有净文件变化。',
        changesTurn: '轮次',
        changesFiles: '个文件',
        changesBinary: '二进制',
        changesOversized: '文件过大',
        changesTruncated: '摘要列出了部分文件；完整总数：',
        changesLiveHint: '只显示最近一个已完成轮次；当前轮次结束时会出现新的记录。',
        diffLoading: '正在加载差异…',
        diffMissing: '该文件的差异快照已不可用。',
        diffError: '差异加载失败。',
        diffBinary: '这是二进制文件，不提供逐行差异。',
        diffOversized: '文件超过快照大小限制，不提供逐行差异。',
        diffBeforeMissing: '文件在这一轮被创建。',
        diffAfterMissing: '文件在这一轮被删除。',
        diffCoarse: '差异过大，DSH 按整文件替换方式显示。',
        diffTruncated: '这里只显示部分差异行；打开完整对比查看全部内容。',
        openReview: '打开完整对比',
        next: '下一步主导',
        nextLoading: '正在读取 UNDERSTANDING.md…',
        nextPending: '新会话开始后会显示这一栏。',
        noNext: '「下一轮主导」栏尚未写入内容。',
        understandingMissing: '未找到 UNDERSTANDING.md。',
        understandingUnreadable: 'UNDERSTANDING.md 暂时无法读取。',
        children: '子 Agent',
        noChildren: '当前会话还没有子 Agent。',
        childRunning: '运行中',
        childIdle: '已停止',
        writebacks: '最近写回',
        noWritebacks: '本轮尚未观察到直接文件写入或编辑。',
        writebacksFootnote: '来自本轮主会话的 write、edit、apply_patch 调用；终端的间接修改不计入。',
        writebacksDedup: '同一文件的多次修改只显示最后一次，计数为直接修改次数。',
        actions: '最近动作',
        noActions: '还没有可显示的工具动作。',
        actionsFootnote: '来自当前会话已加载的事件窗口，较早的历史可能尚未加载。',
        more: '还有 {n} 项未显示',
      },
      en: {
        title: 'Control plane',
        readonly: 'Read-only',
        subtitle: 'Read-only view of actual changes, project entry points, and the next focus. It writes no session data and enters neither the main Agent nor any sub-Agent context.',
        open: 'Control plane',
        openHint: 'Open the read-only Control plane observation panel',
        refresh: 'Refresh',
        reading: 'Reading…',
        mode: 'Mode',
        modeControlPlane: 'Control plane',
        notControlPlane: 'This session is not in the Control plane mode. The files and changes shown come from this workspace and may belong to other work; open this panel from a Control plane session to follow a control-plane round.',
        docs: 'Project entry points',
        docsHint: 'Select an available entry to open its file preview in the right sidebar.',
        openDocHint: 'Open file preview',
        docRoleMainAgent: 'Main-Agent role and handoff rules',
        docRoleAgents: 'Workspace instructions and entry routing',
        docRoleObjective: 'Project goal and user quotes',
        docRoleUnderstanding: 'Problem understanding and next focus',
        docRoleCommunication: 'Communication core and workflow',
        docsLoading: 'Checking project files…',
        draftPending: 'This new session has not started yet. Project files become readable after its first message.',
        docMissing: 'missing',
        readFailed: 'Some files could not be read:',
        changes: 'Latest turn changes',
        changesHint: 'Select a file row to expand its added and removed lines. Open the built-in review for full context, side-by-side comparison, and actions.',
        changesLoading: 'Reading the completed turn patch…',
        changesNone: 'No completed change record yet.',
        changesPending: 'Changes appear here after the new session starts.',
        changesMissing: 'This turn’s change snapshot is no longer available (DSH releases it on restart).',
        changesError: 'The change summary for this turn could not be read right now.',
        changesEmpty: 'No net file changes compared with the start of this turn.',
        changesTurn: 'Turn',
        changesFiles: 'files',
        changesBinary: 'binary',
        changesOversized: 'too large',
        changesTruncated: 'The summary lists only some files; complete total:',
        changesLiveHint: 'Only the latest completed turn is shown; the current turn appears when it finishes.',
        diffLoading: 'Loading difference…',
        diffMissing: 'This file’s comparison snapshot is no longer available.',
        diffError: 'Could not load the difference.',
        diffBinary: 'This is a binary file; no line difference is available.',
        diffOversized: 'The file exceeded the snapshot size limit; no line difference is available.',
        diffBeforeMissing: 'The file was created in this turn.',
        diffAfterMissing: 'The file was deleted in this turn.',
        diffCoarse: 'The change was large, so DSH represents it as a whole-file replacement.',
        diffTruncated: 'Only part of the difference is shown here; open the full comparison for everything.',
        openReview: 'Open full comparison',
        next: 'Next focus',
        nextLoading: 'Reading UNDERSTANDING.md…',
        nextPending: 'This section appears after the new session starts.',
        noNext: 'The “Next focus” section is not filled in yet.',
        understandingMissing: 'UNDERSTANDING.md was not found.',
        understandingUnreadable: 'UNDERSTANDING.md could not be read right now.',
        children: 'Sub-Agents',
        noChildren: 'No sub-Agents have been recorded for this session yet.',
        childRunning: 'running',
        childIdle: 'stopped',
        writebacks: 'Recent write-backs',
        noWritebacks: 'No direct file writes or edits have been observed in this round.',
        writebacksFootnote: 'From write, edit, and apply_patch calls in the main session this round; indirect shell changes are not included.',
        writebacksDedup: 'Only the last edit per file is shown; the count is the number of direct mutations.',
        actions: 'Recent actions',
        noActions: 'No tool actions to show yet.',
        actionsFootnote: 'From the event window currently loaded for this session; older history may not be loaded.',
        more: '{n} more not shown',
      },
    }

    const DOC_PATHS = [
      '主AGENT.md',
      'AGENTS.md',
      'OBJECTIVE.md',
      'UNDERSTANDING.md',
      'foundation/communication-core.md',
    ]
    const DOC_ROLE_KEYS = {
      '主AGENT.md': 'docRoleMainAgent',
      'AGENTS.md': 'docRoleAgents',
      'OBJECTIVE.md': 'docRoleObjective',
      'UNDERSTANDING.md': 'docRoleUnderstanding',
      'foundation/communication-core.md': 'docRoleCommunication',
    }

    const WB_NS = 'controlPlaneWorkbench'
    const WB_TAB_ID = '@wisepears/dsh-control-plane-mode/workbench'
    const WB_TAB_KIND = 'control-plane-workbench'
    const WB_SKILL_PATH = '.agents/skills/control-domain-workflow/SKILL.md'
    const WB_VERSION_PATH = '.agents/skills/control-domain-workflow/VERSION'
    const WB_UNDERSTANDING_PATH = 'UNDERSTANDING.md'
    const WB_EXPECTED_VERSION = 'v1.0.33'
    const WB_QUICK_PATHS = ['主AGENT.md', 'OBJECTIVE.md', 'UNDERSTANDING.md', 'ORIGINAL-INTENT.md']
    const WB_STEP_META = {
      1: { shortKey: 'step1', actor: 'main', actorShortKey: 'actorMainShort', actorKey: 'stepActor1', nodes: 'M1' },
      2: { shortKey: 'step2', actor: 'main', actorShortKey: 'actorMainShort', actorKey: 'stepActor2', nodes: 'M2' },
      3: { shortKey: 'step3', actor: 'sub', actorShortKey: 'actorSubShort', actorKey: 'stepActor3', nodes: 'M3 → S3 → M4' },
      4: { shortKey: 'step4', actor: 'sub', actorShortKey: 'actorSubShort', actorKey: 'stepActor4', nodes: 'M4R → S4 → M4' },
      5: { shortKey: 'step5', actor: 'main', actorShortKey: 'actorMainShort', actorKey: 'stepActor5', nodes: 'M5' },
      6: { shortKey: 'step6', actor: 'main', actorShortKey: 'actorMainShort', actorKey: 'stepActor6', nodes: 'M6' },
    }
    const WB_DICTS = {
      zh: {
        title: '控制面工作台',
        eyebrow: 'CONTROL PLANE · WORKBENCH',
        subtitle: '把流程、提示词和项目文档放到同一个工作面：先在图上定位步骤，再看这一步真正要执行的规则。',
        openWorkbench: '工作台',
        openWorkbenchHint: '打开控制面工作台',
        refresh: '刷新',
        refreshBusy: '读取中…',
        fullscreen: '全屏 / 还原',
        fullscreenHint: '切换右侧栏全屏；全屏更适合讲解',
        busy: '主 Agent 正在运行',
        modeControlPlane: '控制面',
        modeOther: '非控制面',
        modeWarning: '当前会话不是「控制面」模式。工作台读取的是当前工作区的控制面文件；要按本轮工作，请切到控制面会话。',
        versionMismatch: '工作台按 {expected} 编写，当前项目的 SKILL.md 是 {actual}；请核对映射或更新工作台。',
        parseWarning: '当前 SKILL.md 的步骤结构和工作台映射不一致；地图可能不是完整的 1–6 步。',
        loadingSummary: '正在读取当前会话…',
        draft: '新会话尚未开始；发送第一条消息后，工作台会读取这个项目的控制面文件。',
        loading: '正在读取控制面文件…',
        missingSkill: '未找到控制面工作流：{path}。请确认当前工作区是已初始化的控制面项目。',
        readSkillError: '读取 SKILL.md 失败：{error}',
        noSteps: 'SKILL.md 里没有解析到 1–6 步的工作流。',
        flowTitle: '工作流地图',
        flowHint: '点一个步骤，查看本步提示词与相关文档。顺序按当前 SKILL.md。',
        stepNo: '第 {n} 步',
        step1: '同步原话',
        step2: '问题域分析',
        step3: '交流内核',
        step4: '本轮入口',
        step5: '控制面核查',
        step6: '目标对齐 / 交付',
        actorMainShort: '主',
        actorSubShort: '子',
        stepActor1: '主 Agent',
        stepActor2: '主 Agent · 独立完成',
        stepActor3: '主 Agent 派发 → 子 Agent 交流内核 → 主 Agent 读回',
        stepActor4: '主 Agent 选入口 → 子 Agent 本轮入口 → 主 Agent 读回',
        stepActor5: '主 Agent',
        stepActor6: '主 Agent',
        loopTitle: '读产出、回退与出口',
        loopHint: '图中的决策与回退；按 v1.0.33 的顺序',
        loop1Title: '读产出后',
        loop1Text: '3 / 4 每次交回 → 主 Agent 读（M4）→ M4R：继续内核 / 走本轮入口 / 本轮产出完成',
        loop2Title: '控制面核查 M5',
        loop2Text: '符合 → M6；控制面断裂 → M2；核对后接回 → S4',
        loop3Title: '目标对齐 M6',
        loop3Text: '未满足 → S3 补齐；通过 → 写主导并交付',
        loop4Title: '交付之后',
        loop4Text: '用户追问 → 下一轮 M1；不追问 → 结束',
        promptTitle: '本步提示词',
        promptMeta: '来自 {path}',
        promptLinkNote: '复制或放进输入框时，会把提示词里的相对链接改写成项目根路径。',
        relatedTitle: '相关文档',
        relatedEmpty: '本步提示词没有直接链接文档。',
        copy: '复制提示词',
        insert: '放进输入框',
        openSkill: '打开 SKILL.md',
        copied: '已复制本步提示词。',
        copyFailed: '复制失败，请手动选择提示词文本。',
        appended: '已追加到输入框，未自动发送；检查后再发送。',
        appendBlocked: '输入框正在提交或被占用，稍后再试。',
        appendPreserved: '输入框已有内容，未改动。',
        appendUnavailable: '当前会话的输入框不可用。',
        openFailed: '无法打开这个文件。',
        contextTitle: '本轮上下文',
        latestUser: '最新用户原话',
        noUser: '当前会话还没有用户原话。',
        nextFocus: '下一轮主导',
        noNext: 'UNDERSTANDING.md 的「下一轮主导」尚未写入。',
        understandingMissing: '未找到 UNDERSTANDING.md。',
        quickOpen: '快速打开',
        boundaryTitle: '上下文与写入边界',
        boundaryHint: '来自 SKILL.md 的顶层规则；工作台只读取，不改写。',
        boundaryEmpty: '未解析到边界规则。',
        boundaryCount: '{n} 条',
        stepZeroSummary: '0 · 全程规则：即时写回领域面',
        stepZeroHint: '来自 SKILL.md',
        footer: '规则、提示词和当前上下文都来自这个工作区的真实文件与会话。工作台不修改这些文件，也不会自动发送消息。',
      },
      en: {
        title: 'Control-plane workbench',
        eyebrow: 'CONTROL PLANE · WORKBENCH',
        subtitle: 'Put the workflow, prompts, and project documents on one surface: locate a step on the map, then read what that step actually requires.',
        openWorkbench: 'Workbench',
        openWorkbenchHint: 'Open the control-plane workbench',
        refresh: 'Refresh',
        refreshBusy: 'Reading…',
        fullscreen: 'Fullscreen / restore',
        fullscreenHint: 'Toggle right-sidebar fullscreen; fullscreen is better for presenting',
        busy: 'Main Agent is running',
        modeControlPlane: 'Control plane',
        modeOther: 'Not control plane',
        modeWarning: 'This session is not in Control-plane mode. The workbench is reading control-plane files from this workspace; switch to a control-plane session to work a round.',
        versionMismatch: 'The workbench was written for {expected}, but this project’s SKILL.md is {actual}. Check the mapping or update the workbench.',
        parseWarning: 'The structure of this SKILL.md does not match the workbench mapping; the map may not be a complete 1–6 step flow.',
        loadingSummary: 'Reading the current session…',
        draft: 'This new session has not started yet. The workbench reads the project’s control-plane files after its first message.',
        loading: 'Reading control-plane files…',
        missingSkill: 'Control-plane workflow not found: {path}. Check that this workspace is an initialized control-plane project.',
        readSkillError: 'Could not read SKILL.md: {error}',
        noSteps: 'No 1–6 step workflow was parsed from SKILL.md.',
        flowTitle: 'Workflow map',
        flowHint: 'Select a step to see its prompt and documents. The order follows the current SKILL.md.',
        stepNo: 'Step {n}',
        step1: 'Sync the user quote',
        step2: 'Problem-domain analysis',
        step3: 'Communication kernel',
        step4: 'This round’s entrance',
        step5: 'Control-plane check',
        step6: 'Goal alignment / delivery',
        actorMainShort: 'Main',
        actorSubShort: 'Sub',
        stepActor1: 'Main Agent',
        stepActor2: 'Main Agent · independently',
        stepActor3: 'Main Agent dispatches → Sub-Agent kernel → Main Agent reads back',
        stepActor4: 'Main Agent selects entrance → Sub-Agent delivery → Main Agent reads back',
        stepActor5: 'Main Agent',
        stepActor6: 'Main Agent',
        loopTitle: 'Reading, loops, and exits',
        loopHint: 'Decisions and returns in the diagram, ordered for v1.0.33',
        loop1Title: 'After reading an output',
        loop1Text: '3 / 4 return → Main Agent reads (M4) → M4R: another kernel / go to this round’s entrance / run the control-plane check',
        loop2Title: 'Control-plane check M5',
        loop2Text: 'Pass → M6; control-plane break → M2; resume at entrance → S4',
        loop3Title: 'Goal alignment M6',
        loop3Text: 'Unmet items → S3; pass → write next leadership and deliver',
        loop4Title: 'After delivery',
        loop4Text: 'User follow-up → next-round M1; no follow-up → end',
        promptTitle: 'This step’s prompt',
        promptMeta: 'From {path}',
        promptLinkNote: 'Copy or insert rewrites relative links to project-root paths.',
        relatedTitle: 'Related documents',
        relatedEmpty: 'This step’s prompt directly links no documents.',
        copy: 'Copy prompt',
        insert: 'Insert into composer',
        openSkill: 'Open SKILL.md',
        copied: 'Copied this step’s prompt.',
        copyFailed: 'Copy failed; select the prompt text manually.',
        appended: 'Appended to the composer; it was not sent. Review it, then send.',
        appendBlocked: 'The composer is submitting or unavailable right now. Try again shortly.',
        appendPreserved: 'The composer already had content and was left unchanged.',
        appendUnavailable: 'The composer is unavailable for this session.',
        openFailed: 'Could not open this file.',
        contextTitle: 'This round’s context',
        latestUser: 'Latest user message',
        noUser: 'This session has no user message yet.',
        nextFocus: 'Next-round leadership',
        noNext: 'The “Next focus” section in UNDERSTANDING.md has not been written.',
        understandingMissing: 'UNDERSTANDING.md was not found.',
        quickOpen: 'Quick open',
        boundaryTitle: 'Context and write boundaries',
        boundaryHint: 'Top-level rules from SKILL.md; the workbench only reads them.',
        boundaryEmpty: 'No boundary rules were parsed.',
        boundaryCount: '{n} items',
        stepZeroSummary: '0 · always-on rule: write domain docs back immediately',
        stepZeroHint: 'From SKILL.md',
        footer: 'Rules, prompts, and current context come from real files and the session in this workspace. The workbench edits nothing and never sends a message automatically.',
      },
    }
    const WB_CSS = `
      .cpw-root {
        --cpw-mono: "Cascadia Code", "JetBrains Mono", Consolas, monospace;
        min-height: 100%;
        box-sizing: border-box;
        padding: 18px 20px 34px;
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.55;
      }
      .cpw-root *, .cpw-root *::before, .cpw-root *::after { box-sizing: border-box; }
      .cpw-root button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .cpw-shell { width: 100%; max-width: 1180px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
      .cpw-top { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
      .cpw-brand { display: flex; align-items: flex-start; gap: 10px; flex: 1 1 260px; min-width: 0; }
      .cpw-brand > svg { flex: 0 0 auto; margin-top: 3px; color: var(--dsw-alias-brand-primary); }
      .cpw-brand-copy { min-width: 0; }
      .cpw-eyebrow { margin: 0 0 2px; color: var(--dsw-alias-label-secondary); font-size: 10px; font-weight: 700; letter-spacing: .12em; }
      .cpw-title { margin: 0; font-size: 22px; font-weight: 650; letter-spacing: -.01em; line-height: 1.25; }
      .cpw-subtitle { margin: 4px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12px; max-width: 760px; }
      .cpw-tools { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
      .cpw-btn { display: inline-flex; align-items: center; justify-content: center; gap: 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; line-height: 1.5; padding: 4px 9px; cursor: pointer; }
      .cpw-btn:hover:not(:disabled) { border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary); }
      .cpw-btn:disabled { opacity: .55; cursor: default; }
      .cpw-btn-primary { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
      .cpw-btn-primary:hover:not(:disabled) { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); opacity: .9; }
      .cpw-btn-ghost { border-color: transparent; background: transparent; }
      .cpw-btn-ghost:hover:not(:disabled) { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2); }
      .cpw-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin-top: -3px; }
      .cpw-pill { display: inline-flex; align-items: center; gap: 4px; padding: 1px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.7; white-space: nowrap; }
      .cpw-pill-main { color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
      .cpw-pill-sub { color: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
      .cpw-pill-warn { color: var(--dsw-alias-state-warn-primary); border-color: var(--dsw-alias-state-warn-primary); }
      .cpw-cwd { max-width: 520px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font: 10.5px/1.7 var(--cpw-mono); }
      .cpw-warning { margin: 0; padding: 8px 11px; border: 1px solid var(--dsw-alias-state-warn-primary); border-radius: 10px; color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 7%, transparent); font-size: 12px; line-height: 1.55; }
      .cpw-state-card { padding: 16px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 12px; }
      .cpw-layout { display: grid; grid-template-columns: minmax(235px, 300px) minmax(0, 1fr); align-items: start; gap: 14px; }
      .cpw-side, .cpw-main { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
      .cpw-card { min-width: 0; padding: 14px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
      .cpw-card-title { margin: 0; font-size: 13px; font-weight: 650; letter-spacing: .01em; line-height: 1.4; }
      .cpw-card-sub { margin: 3px 0 9px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
      .cpw-step-list { display: flex; flex-direction: column; }
      .cpw-step { display: flex; align-items: center; gap: 9px; width: 100%; padding: 7px 8px; border: 1px solid transparent; border-radius: 10px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
      .cpw-step:hover { background: var(--dsw-alias-bg-layer-2); }
      .cpw-step[aria-pressed="true"] { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-2); }
      .cpw-step-num { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 25px; height: 25px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 50%; color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 650; }
      .cpw-step[aria-pressed="true"] .cpw-step-num { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); }
      .cpw-step-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 1px; }
      .cpw-step-name { font-size: 13px; font-weight: 600; line-height: 1.4; }
      .cpw-step-meta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 1.45; }
      .cpw-step .cpw-pill { flex: 0 0 auto; }
      .cpw-connector { width: 1px; height: 11px; margin-left: 21px; border-left: 1px dashed var(--dsw-alias-border-l2); }
      .cpw-loop-card { margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--dsw-alias-border-l1); }
      .cpw-loops { display: flex; flex-direction: column; gap: 8px; }
      .cpw-loop { padding-left: 9px; border-left: 2px solid var(--dsw-alias-border-l2); }
      .cpw-loop-title { display: block; margin: 0 0 1px; color: var(--dsw-alias-label-primary); font-size: 11.5px; font-weight: 650; line-height: 1.45; }
      .cpw-loop-text { display: block; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.55; }
      .cpw-context-block + .cpw-context-block { margin-top: 10px; }
      .cpw-label { margin: 0 0 4px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 600; }
      .cpw-quote { margin: 0; padding: 8px 10px; border-left: 2px solid var(--dsw-alias-brand-primary); border-radius: 0 8px 8px 0; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 112px; overflow: auto; }
      .cpw-next { margin: 0; padding: 8px 10px; border-left: 2px solid var(--dsw-alias-border-l2); border-radius: 0 8px 8px 0; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.6; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 96px; overflow: auto; }
      .cpw-muted { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.55; }
      .cpw-quick { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 9px; }
      .cpw-file-btn { border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font: 10.5px/1.7 var(--cpw-mono); padding: 2px 7px; cursor: pointer; }
      .cpw-file-btn:hover { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-label-primary); }
      .cpw-detail { padding: 16px 18px 18px; }
      .cpw-detail-head { display: flex; align-items: flex-start; gap: 11px; }
      .cpw-detail-index { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 10px; background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); font-size: 16px; font-weight: 700; }
      .cpw-detail-title-wrap { flex: 1; min-width: 0; }
      .cpw-detail-title { margin: 0; font-size: 19px; font-weight: 650; letter-spacing: -.01em; line-height: 1.35; overflow-wrap: anywhere; }
      .cpw-detail-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 5px; }
      .cpw-actor { color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
      .cpw-prompt { margin-top: 13px; padding: 12px 13px; border: 1px solid var(--dsw-alias-border-l1); border-left: 2px solid var(--dsw-alias-brand-primary); border-radius: 0 10px 10px 0; background: var(--dsw-alias-bg-layer-2); }
      .cpw-prompt-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px; margin-bottom: 7px; }
      .cpw-prompt-title { color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 650; letter-spacing: .02em; }
      .cpw-prompt-source { margin-left: auto; color: var(--dsw-alias-label-secondary); font: 10px/1.5 var(--cpw-mono); overflow-wrap: anywhere; }
      .cpw-prompt-text { color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.75; overflow-wrap: anywhere; }
      .cpw-inline-link { display: inline; border: 0; padding: 0; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; text-align: left; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
      .cpw-inline-link:hover { opacity: .75; }
      .cpw-inline-code { padding: 1px 4px; border-radius: 4px; background: var(--dsw-alias-bg-layer-1); font: .92em/1.4 var(--cpw-mono); }
      .cpw-related { margin-top: 13px; padding-top: 11px; border-top: 1px dashed var(--dsw-alias-border-l1); }
      .cpw-related-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; margin-bottom: 6px; }
      .cpw-related-title { color: var(--dsw-alias-label-secondary); font-size: 11px; font-weight: 650; }
      .cpw-doc-chips { display: flex; flex-wrap: wrap; gap: 6px; }
      .cpw-doc-chip { display: inline-flex; align-items: baseline; gap: 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: 11px/1.6 var(--cpw-mono); padding: 3px 8px; cursor: pointer; text-align: left; }
      .cpw-doc-chip:hover { border-color: var(--dsw-alias-brand-primary); }
      .cpw-doc-anchor { color: var(--dsw-alias-label-secondary); font-size: 10px; }
      .cpw-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; margin-top: 12px; }
      .cpw-notice { margin-top: 10px; padding: 7px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; background: var(--dsw-alias-bg-layer-2); font-size: 11.5px; line-height: 1.55; }
      .cpw-notice-ok { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }
      .cpw-notice-error { border-color: var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); }
      .cpw-note { margin: 8px 0 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.55; }
      .cpw-details { overflow: hidden; border: 1px solid var(--dsw-alias-border-l1); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); }
      .cpw-details > summary { display: flex; flex-wrap: wrap; align-items: baseline; gap: 7px; padding: 10px 13px; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 650; line-height: 1.45; cursor: pointer; list-style: none; }
      .cpw-details > summary::-webkit-details-marker { display: none; }
      .cpw-details > summary::before { content: '▸'; color: var(--dsw-alias-label-secondary); font-size: 10px; }
      .cpw-details[open] > summary::before { content: '▾'; }
      .cpw-details-hint { margin-left: auto; color: var(--dsw-alias-label-secondary); font-size: 10.5px; font-weight: 400; }
      .cpw-details-body { padding: 0 14px 13px; }
      .cpw-rule-list { list-style: none; display: flex; flex-direction: column; gap: 8px; margin: 0; padding: 0; }
      .cpw-rule-item { padding-left: 11px; border-left: 2px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
      .cpw-rule-item strong { font-weight: 650; }
      .cpw-zero-text { margin: 0; color: var(--dsw-alias-label-primary); font-size: 12px; line-height: 1.7; overflow-wrap: anywhere; }
      .cpw-footer { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.6; }
      @media (max-width: 860px) {
        .cpw-root { padding: 14px 12px 28px; }
        .cpw-layout { display: flex; flex-direction: column; align-items: stretch; }
        .cpw-side { display: contents; }
        .cpw-rail-card { order: 1; }
        .cpw-main { order: 2; }
        .cpw-context-card { order: 3; }
        .cpw-title { font-size: 20px; }
      }
    `

    const S = {
      root: {
        boxSizing: 'border-box',
        minHeight: '100%',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        color: 'var(--dsw-alias-label-primary)',
        background: 'var(--dsw-alias-bg-base)',
        lineHeight: 1.5,
        fontSize: '13px',
      },
      header: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 },
      title: { margin: 0, fontSize: '16px', fontWeight: 600, letterSpacing: '0.01em' },
      badge: {
        fontSize: '11px',
        lineHeight: '18px',
        padding: '0 6px',
        borderRadius: '999px',
        color: 'var(--dsw-alias-label-secondary)',
        background: 'var(--dsw-alias-bg-layer-2)',
        whiteSpace: 'nowrap',
      },
      refresh: {
        marginLeft: 'auto',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '8px',
        padding: '3px 9px',
        background: 'var(--dsw-alias-bg-layer-1)',
        color: 'var(--dsw-alias-label-secondary)',
        font: 'inherit',
        fontSize: '12px',
        cursor: 'pointer',
      },
      subtitle: { margin: 0, color: 'var(--dsw-alias-label-secondary)', fontSize: '12px' },
      metaRow: { display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '12px' },
      metaLine: { display: 'flex', gap: '6px', minWidth: 0, alignItems: 'baseline' },
      metaKey: { color: 'var(--dsw-alias-label-secondary)', flex: '0 0 auto' },
      metaValue: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 },
      warning: {
        margin: 0,
        padding: '9px 10px',
        border: '1px solid var(--dsw-alias-state-warn-primary)',
        borderRadius: '10px',
        color: 'var(--dsw-alias-label-primary)',
        fontSize: '12px',
      },
      card: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '12px',
        borderRadius: '12px',
        background: 'var(--dsw-alias-bg-layer-1)',
        border: '1px solid var(--dsw-alias-border-l1)',
        minWidth: 0,
      },
      cardHead: { display: 'flex', alignItems: 'baseline', gap: '8px' },
      cardTitle: { margin: 0, fontSize: '12px', fontWeight: 600, color: 'var(--dsw-alias-label-secondary)', letterSpacing: '0.02em' },
      count: { marginLeft: 'auto', color: 'var(--dsw-alias-label-secondary)', fontSize: '11px' },
      muted: { margin: 0, color: 'var(--dsw-alias-label-secondary)', fontSize: '12px' },
      footnote: { margin: 0, color: 'var(--dsw-alias-label-secondary)', fontSize: '11px', opacity: 0.9 },
      docList: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
      docChip: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '1px 7px',
        borderRadius: '7px',
        border: '1px solid var(--dsw-alias-border-l1)',
        fontSize: '11px',
        color: 'var(--dsw-alias-label-secondary)',
        whiteSpace: 'nowrap',
      },
      docDotOk: { width: '6px', height: '6px', borderRadius: '50%', background: 'var(--dsw-alias-state-success-primary)' },
      docDotMiss: { width: '6px', height: '6px', borderRadius: '50%', background: 'var(--dsw-alias-state-idle-primary)' },
      docMissingText: { textDecoration: 'line-through', opacity: 0.8 },
      docButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        width: '100%',
        minWidth: 0,
        padding: '5px 6px',
        border: '1px solid transparent',
        borderRadius: '8px',
        background: 'transparent',
        color: 'var(--dsw-alias-label-primary)',
        font: 'inherit',
        fontSize: '12px',
        textAlign: 'left',
        cursor: 'pointer',
      },
      docButtonDisabled: { color: 'var(--dsw-alias-label-secondary)', cursor: 'default', opacity: 0.72 },
      docName: { flex: '0 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      docRole: { flex: '0 1 auto', marginLeft: 'auto', color: 'var(--dsw-alias-label-secondary)', fontSize: '11px', textAlign: 'right' },
      changeList: { display: 'flex', flexDirection: 'column', gap: '5px', margin: 0, padding: 0, listStyle: 'none' },
      changeItem: {
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '9px',
        overflow: 'hidden',
        background: 'var(--dsw-alias-bg-layer-2)',
      },
      changeRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        width: '100%',
        minWidth: 0,
        padding: '6px 8px',
        border: 'none',
        background: 'transparent',
        color: 'var(--dsw-alias-label-primary)',
        font: 'inherit',
        fontSize: '12px',
        textAlign: 'left',
        cursor: 'pointer',
      },
      chevron: { flex: '0 0 auto', width: '11px', color: 'var(--dsw-alias-label-secondary)', fontSize: '10px' },
      added: { flex: '0 0 auto', color: 'var(--dsw-alias-state-success-primary)', fontSize: '11px', fontVariantNumeric: 'tabular-nums' },
      deleted: { flex: '0 0 auto', color: 'var(--dsw-alias-state-error-primary)', fontSize: '11px', fontVariantNumeric: 'tabular-nums' },
      changesHeadline: { display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '7px', fontSize: '12px' },
      changesHeadlineMain: { fontWeight: 500 },
      changeBody: {
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
        padding: '7px 8px 9px',
        borderTop: '1px solid var(--dsw-alias-border-l1)',
        background: 'var(--dsw-alias-bg-layer-1)',
      },
      diffLines: {
        margin: 0,
        padding: '5px 0',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '7px',
        background: 'var(--dsw-alias-bg-base)',
        maxHeight: '260px',
        overflow: 'auto',
        fontFamily: 'ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace',
        fontSize: '11px',
        lineHeight: 1.5,
        fontVariantNumeric: 'tabular-nums',
      },
      diffLine: { display: 'block', padding: '0 8px', whiteSpace: 'pre', color: 'var(--dsw-alias-label-secondary)' },
      diffLineAdd: { display: 'block', padding: '0 8px', whiteSpace: 'pre', color: 'var(--dsw-alias-state-success-primary)' },
      diffLineDel: { display: 'block', padding: '0 8px', whiteSpace: 'pre', color: 'var(--dsw-alias-state-error-primary)' },
      diffHunk: { display: 'block', padding: '3px 8px 1px', whiteSpace: 'pre', color: 'var(--dsw-alias-label-secondary)', opacity: 0.85 },
      buttonRow: { display: 'flex', flexWrap: 'wrap', gap: '7px', alignItems: 'center' },
      actionButton: {
        padding: '3px 9px',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '7px',
        background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)',
        font: 'inherit',
        fontSize: '12px',
        cursor: 'pointer',
      },
      nextText: {
        margin: 0,
        padding: 0,
        fontFamily: 'inherit',
        fontSize: '13px',
        lineHeight: 1.55,
        whiteSpace: 'pre-wrap',
        overflowWrap: 'anywhere',
        maxHeight: '190px',
        overflowY: 'auto',
        color: 'var(--dsw-alias-label-primary)',
      },
      list: { display: 'flex', flexDirection: 'column', gap: '6px', margin: 0, padding: 0, listStyle: 'none' },
      row: { display: 'flex', alignItems: 'baseline', gap: '7px', minWidth: 0 },
      dot: { flex: '0 0 auto', width: '7px', height: '7px', borderRadius: '50%', background: 'var(--dsw-alias-state-idle-primary)', marginTop: '6px' },
      dotOn: { flex: '0 0 auto', width: '7px', height: '7px', borderRadius: '50%', background: 'var(--dsw-alias-state-success-primary)', marginTop: '6px' },
      rowMain: { minWidth: 0, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      rowSub: { color: 'var(--dsw-alias-label-secondary)', fontSize: '11px', marginLeft: '6px' },
      mono: { fontFamily: 'ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace', fontSize: '11px', color: 'var(--dsw-alias-label-secondary)', fontVariantNumeric: 'tabular-nums', flex: '0 0 auto' },
      trigger: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        height: '30px',
        padding: '0 8px',
        border: '1px solid var(--dsw-alias-border-l1)',
        borderRadius: '8px',
        background: 'transparent',
        color: 'var(--dsw-alias-label-secondary)',
        font: 'inherit',
        fontSize: '12px',
        cursor: 'pointer',
      },
    }

    function tFor(props, key) {
      const value = props.label(key)
      return typeof value === 'string' ? value : key
    }

    function Glyph({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 36 36', fill: 'none', 'aria-hidden': true, style: { display: 'block', flex: '0 0 auto' } },
        h('circle', { cx: 18, cy: 18, r: 14, stroke: 'currentColor', strokeWidth: 1.8, opacity: 0.45 }),
        h('path', { d: 'M18 18L18 6.2M18 18L27.7 23.6M18 18L8.3 23.6', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', opacity: 0.7 }),
        h('circle', { cx: 18, cy: 6.2, r: 2.8, fill: 'currentColor' }),
        h('circle', { cx: 8.3, cy: 23.6, r: 2.8, fill: 'currentColor' }),
        h('circle', { cx: 27.7, cy: 23.6, r: 2.8, fill: 'currentColor' }),
        h('circle', { cx: 18, cy: 18, r: 4.7, fill: 'var(--dsw-alias-brand-primary)' }),
        h('circle', { cx: 18, cy: 18, r: 1.7, fill: 'var(--dsw-alias-bg-base)' }),
      )
    }

    function OpenControlPlaneButton(props) {
      const [visible, setVisible] = useState(false)
      useEffect(() => {
        let active = true
        const update = () => {
          if (!active) return
          let preset
          try { preset = props.getPreset() } catch (_error) { preset = undefined }
          setVisible(preset === 'control-plane')
        }
        update()
        const stop = props.subscribe(update)
        return () => { active = false; if (typeof stop === 'function') stop() }
      }, [props])
      if (!visible) return null
      const title = tFor(props, 'openHint')
      return h(
        'button',
        {
          type: 'button',
          style: S.trigger,
          onClick: props.openPanel,
          title,
          'aria-label': title,
        },
        h(Glyph, { size: 15 }),
        h('span', null, tFor(props, 'open')),
      )
    }

    function safeJson(value) {
      if (value !== null && typeof value === 'object') return value
      if (typeof value !== 'string' || value.length === 0) return {}
      try {
        const parsed = JSON.parse(value)
        return parsed !== null && typeof parsed === 'object' ? parsed : {}
      } catch (_error) {
        return {}
      }
    }

    function oneLine(value, max = 96) {
      const text = String(value ?? '').replace(/\s+/g, ' ').trim()
      return text.length > max ? `${text.slice(0, max - 1)}…` : text
    }

    async function settled(call) {
      try {
        const result = await call()
        if (result !== null && typeof result === 'object' && Object.prototype.hasOwnProperty.call(result, 'ok')) {
          return result.ok ? { ok: true, value: result.value } : { ok: false, error: result.error }
        }
        return { ok: true, value: result }
      } catch (error) {
        return { ok: false, error }
      }
    }

    function errorText(error) {
      if (error === null || error === undefined) return ''
      if (typeof error === 'string') return oneLine(error, 160)
      return oneLine(error.message ?? error.code ?? String(error), 160)
    }

    function shortPath(value, cwd) {
      const raw = String(value ?? '')
      if (raw === '' || typeof cwd !== 'string' || cwd === '') return raw
      const normalized = raw.replace(/\\/g, '/')
      const base = cwd.replace(/\\/g, '/').replace(/\/+$/u, '')
      const prefix = `${base}/`
      return normalized.toLowerCase().startsWith(prefix.toLowerCase()) ? normalized.slice(prefix.length) : normalized
    }

    function patchPaths(args) {
      const text = typeof args.input === 'string' ? args.input : typeof args.patch === 'string' ? args.patch : ''
      const paths = []
      for (const line of text.split(/\r?\n/u)) {
        const match = /^\*\*\* (?:Add|Update|Delete) File: (.+)$/u.exec(line)
        if (match) paths.push(match[1].trim())
      }
      return paths
    }

    function mutationOf(call) {
      const name = call.data?.name
      if (name !== 'write' && name !== 'edit' && name !== 'apply_patch') return []
      const args = safeJson(call.data?.arguments)
      if (name === 'write' || name === 'edit') {
        const path = typeof args.file_path === 'string' ? args.file_path : typeof args.path === 'string' ? args.path : ''
        return path === '' ? [] : [{ path, action: name }]
      }
      const paths = patchPaths(args)
      return paths.length > 0 ? paths.map(path => ({ path, action: 'apply_patch' })) : []
    }

    function describeCall(call, cwd) {
      const name = String(call.data?.name ?? 'tool')
      const args = safeJson(call.data?.arguments)
      let detail = ''
      if (name === 'write' || name === 'edit' || name === 'read' || name === 'read_image') {
        detail = shortPath(args.file_path ?? args.path ?? '', cwd)
      } else if (name === 'apply_patch') {
        detail = shortPath(patchPaths(args)[0] ?? '', cwd)
      } else if (name === 'subagent') {
        detail = oneLine(args.description ?? args.name ?? '', 60)
      } else if (name === 'send_message') {
        detail = oneLine(args.agent ?? args.name ?? args.to ?? '', 60)
      } else if (name === 'pwsh' || name === 'bash') {
        detail = oneLine(args.description ?? args.command ?? '', 60)
      } else {
        detail = oneLine(args.description ?? args.query ?? args.path ?? args.file_path ?? '', 60)
      }
      return { name, detail }
    }

    function isDirectUserEvent(event) {
      if (event?.type !== 'user/message') return false
      const source = event.data?.source
      return source === undefined || source === null || source.kind === 'user'
    }

    function summarize(events, cwd) {
      const actions = []
      let roundStart = 0
      for (let i = 0; i < events.length; i += 1) {
        if (isDirectUserEvent(events[i])) roundStart = i
      }
      const round = events.slice(roundStart)
      const writes = new Map()
      let writeCount = 0
      for (const event of round) {
        if (event?.type !== 'tool/call') continue
        for (const mutation of mutationOf(event)) {
          writeCount += 1
          const key = mutation.path.replace(/\\/g, '/').toLowerCase()
          writes.delete(key)
          writes.set(key, {
            key,
            path: shortPath(mutation.path, cwd),
            action: mutation.action,
            time: event.time,
          })
        }
      }
      for (let i = events.length - 1; i >= 0 && actions.length < 16; i -= 1) {
        const event = events[i]
        if (event?.type !== 'tool/call') continue
        const info = describeCall(event, cwd)
        actions.push({ key: `${event.seq}-${actions.length}`, time: event.time, name: info.name, detail: info.detail })
      }
      const recentWrites = Array.from(writes.values()).slice(-12).reverse()
      return { actions, writes: recentWrites, writeCount }
    }

    function extractLeadership(markdown) {
      const lines = String(markdown ?? '').replace(/\r\n?/gu, '\n').split('\n')
      let start = -1
      for (let i = 0; i < lines.length; i += 1) {
        if (/^#{1,6}\s*下一轮主导\s*$/u.test(lines[i].trim())) start = i + 1
      }
      if (start < 0) return ''
      const body = []
      for (let i = start; i < lines.length; i += 1) {
        const line = lines[i]
        const trimmed = line.trim()
        if (/^＜?\/?\?\.\.\.!?＞$/u.test(trimmed) || /^＜?\/?\?\.\.\.!?＞$/u.test(lines[i])) break
        if (/^<a\s+id=/iu.test(trimmed) || /^#{1,6}\s/u.test(trimmed)) break
        body.push(line)
      }
      return body.join('\n').trim()
    }

    function formatTime(time) {
      if (typeof time !== 'number' || !Number.isFinite(time)) return ''
      const date = new Date(time)
      if (Number.isNaN(date.getTime())) return ''
      const pad = value => String(value).padStart(2, '0')
      return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
    }

    function sectionCard(title, count, children) {
      return h(
        'section',
        { style: S.card, 'aria-label': title },
        h('div', { style: S.cardHead }, h('h3', { style: S.cardTitle }, title), count === undefined ? null : h('span', { style: S.count }, count)),
        children,
      )
    }

    function encodeFileSegment(segment) {
      return encodeURIComponent(segment).replace(/%3A/gi, ':')
    }

    function sessionFileAddress(sessionId, path) {
      const normalized = String(path ?? '').replace(/\\/g, '/').replace(/^(?:\.\/)+/u, '')
      return `dsh-resource://file/session/${encodeFileSegment(sessionId)}/${normalized.split('/').map(encodeFileSegment).join('/')}`
    }

    function isChangeSummary(value) {
      if (value === null || typeof value !== 'object') return false
      return Number.isSafeInteger(value.turn) && Number.isSafeInteger(value.total)
        && Number.isFinite(value.added) && Number.isFinite(value.deleted)
        && Array.isArray(value.files)
        && value.files.every(file => file !== null && typeof file === 'object'
          && typeof file.path === 'string' && typeof file.display === 'string'
          && Number.isFinite(file.added) && Number.isFinite(file.deleted))
    }

    function isChangeDiff(value) {
      if (value === null || typeof value !== 'object') return false
      if (value.kind === 'binary' || value.kind === 'oversized') {
        return typeof value.path === 'string' && typeof value.display === 'string'
      }
      if (value.kind !== 'text') return false
      return Array.isArray(value.hunks) && value.hunks.every(hunk => hunk !== null && typeof hunk === 'object'
        && Array.isArray(hunk.lines) && hunk.lines.every(line => typeof line === 'string'))
    }

    function RecentChanges(props) {
      const { sessionId, event, label, refreshNonce, draft } = props
      const eventSeq = event && Number.isSafeInteger(event.seq) ? event.seq : null
      const eventTurn = event && Number.isSafeInteger(event.data?.turn) ? event.data.turn : null
      const [summary, setSummary] = useState({ status: eventSeq === null ? 'none' : 'loading', value: null })
      const [expanded, setExpanded] = useState(-1)
      const [diffs, setDiffs] = useState({})

      useEffect(() => {
        setExpanded(-1)
        setDiffs({})
        if (eventSeq === null || eventTurn === null) {
          setSummary({ status: 'none', value: null })
          return undefined
        }
        const controller = new AbortController()
        setSummary({ status: 'loading', value: null })
        const query = new URLSearchParams({ sessionId, seq: String(eventSeq) })
        fetch(`api/changes.summary?${query}`, { signal: controller.signal })
          .then(async response => {
            if (controller.signal.aborted) return
            if (!response.ok) {
              setSummary({ status: 'missing', value: null })
              return
            }
            const value = await response.json()
            if (controller.signal.aborted) return
            setSummary(isChangeSummary(value) ? { status: 'ready', value } : { status: 'error', value: null })
          })
          .catch(() => {
            if (!controller.signal.aborted) setSummary({ status: 'error', value: null })
          })
        return () => controller.abort()
      }, [sessionId, eventSeq, eventTurn, refreshNonce])

      const loadDiff = index => {
        if (eventSeq === null) return
        const key = `${eventSeq}:${index}`
        const standing = diffs[key]
        if (standing !== undefined && standing.status !== 'error') return
        setDiffs(previous => ({ ...previous, [key]: { status: 'loading', value: null } }))
        const query = new URLSearchParams({ sessionId, seq: String(eventSeq), index: String(index) })
        fetch(`api/changes.diff?${query}`)
          .then(async response => {
            if (response.status === 404) {
              setDiffs(previous => ({ ...previous, [key]: { status: 'missing', value: null } }))
              return
            }
            if (!response.ok) throw new Error(`changes.diff ${response.status}`)
            const value = await response.json()
            setDiffs(previous => ({
              ...previous,
              [key]: isChangeDiff(value) ? { status: 'ready', value } : { status: 'error', value: null },
            }))
          })
          .catch(() => {
            setDiffs(previous => ({ ...previous, [key]: { status: 'error', value: null } }))
          })
      }

      const diffContent = (index, file) => {
        const key = `${eventSeq}:${index}`
        const state = diffs[key]
        if (state === undefined || state.status === 'loading') return h('p', { style: S.muted }, label('diffLoading'))
        if (state.status === 'missing') return h('p', { style: S.muted }, label('diffMissing'))
        if (state.status === 'error') return h('p', { style: S.muted }, label('diffError'))
        const diff = state.value
        if (diff.kind === 'binary') return h('p', { style: S.muted }, label('diffBinary'))
        if (diff.kind === 'oversized') return h('p', { style: S.muted }, label('diffOversized'))
        const rendered = []
        let truncated = false
        const MAX_LINES = 120
        for (let hunkIndex = 0; hunkIndex < diff.hunks.length && !truncated; hunkIndex += 1) {
          const hunk = diff.hunks[hunkIndex]
          if (rendered.length >= MAX_LINES) {
            truncated = true
            break
          }
          rendered.push(h('span', {
            key: `hunk-${hunkIndex}`,
            style: S.diffHunk,
          }, `@@ -${hunk.oldStart},${hunk.oldLines} +${hunk.newStart},${hunk.newLines} @@`))
          for (let lineIndex = 0; lineIndex < hunk.lines.length; lineIndex += 1) {
            if (rendered.length >= MAX_LINES) {
              truncated = true
              break
            }
            const line = hunk.lines[lineIndex]
            const marker = line[0]
            rendered.push(h('span', {
              key: `line-${hunkIndex}-${lineIndex}`,
              style: marker === '+' ? S.diffLineAdd : marker === '-' ? S.diffLineDel : S.diffLine,
            }, line))
          }
        }
        return h(
          React.Fragment,
          null,
          diff.before === false ? h('p', { style: S.footnote }, label('diffBeforeMissing')) : null,
          diff.after === false ? h('p', { style: S.footnote }, label('diffAfterMissing')) : null,
          diff.coarse === true ? h('p', { style: S.footnote }, label('diffCoarse')) : null,
          rendered.length > 0
            ? h('div', { style: S.diffLines, role: 'group', 'aria-label': `${file.display} diff` }, rendered)
            : h('p', { style: S.muted }, label('changesEmpty')),
          truncated ? h('p', { style: S.footnote }, label('diffTruncated')) : null,
          h('div', { style: S.buttonRow },
            h('button', {
              type: 'button',
              style: S.actionButton,
              onClick: () => props.openReview(eventSeq, summary.value.turn, index),
            }, label('openReview')),
          ),
        )
      }

      let content
      let count
      if (summary.status === 'loading') {
        content = h('p', { style: S.muted, role: 'status' }, label('changesLoading'))
      } else if (summary.status === 'none') {
        content = h('p', { style: S.muted }, label(draft ? 'changesPending' : 'changesNone'))
      } else if (summary.status === 'missing') {
        content = h('p', { style: S.muted }, label('changesMissing'))
      } else if (summary.status === 'error') {
        content = h('p', { style: S.muted }, label('changesError'))
      } else {
        const value = summary.value
        count = `+${value.added} −${value.deleted}`
        const rows = value.files.map((file, index) => {
          const open = expanded === index
          const unavailable = file.binary === true || file.oversized === true
          return h(
            'li',
            { key: `${file.display}-${index}`, style: S.changeItem },
            h(
              'button',
              {
                type: 'button',
                style: S.changeRow,
                'aria-expanded': open,
                title: file.path,
                onClick: () => {
                  if (open) {
                    setExpanded(-1)
                  } else {
                    setExpanded(index)
                    if (!unavailable) loadDiff(index)
                  }
                },
              },
              h('span', { style: S.chevron, 'aria-hidden': true }, open ? '▾' : '▸'),
              h('span', { style: S.rowMain }, file.display),
              unavailable
                ? h('span', { style: S.rowSub }, label(file.binary === true ? 'changesBinary' : 'changesOversized'))
                : h(React.Fragment, null,
                  h('span', { style: S.added }, `+${file.added}`),
                  h('span', { style: S.deleted }, `−${file.deleted}`),
                ),
            ),
            open
              ? h('div', { style: S.changeBody },
                unavailable
                  ? h(React.Fragment, null,
                    h('p', { style: S.muted }, label(file.binary === true ? 'diffBinary' : 'diffOversized')),
                    h('div', { style: S.buttonRow },
                      h('button', {
                        type: 'button',
                        style: S.actionButton,
                        onClick: () => props.openReview(eventSeq, value.turn, index),
                      }, label('openReview')),
                    ),
                  )
                  : diffContent(index, file),
              )
              : null,
          )
        })
        content = h(
          React.Fragment,
          null,
          h('div', { style: S.changesHeadline },
            h('span', { style: S.changesHeadlineMain }, `${label('changesTurn')} ${value.turn}`),
            h('span', { style: S.added }, `+${value.added}`),
            h('span', { style: S.deleted }, `−${value.deleted}`),
            h('span', { style: S.rowSub }, `${value.files.length}/${value.total} ${label('changesFiles')}`),
          ),
          value.files.length === 0
            ? h('p', { style: S.muted }, label('changesEmpty'))
            : h(React.Fragment, null,
              h('p', { style: S.footnote }, label('changesHint')),
              h('ul', { style: S.changeList }, rows),
            ),
          value.total > value.files.length
            ? h('p', { style: S.footnote }, `${label('changesTruncated')} ${value.total}`)
            : null,
          h('p', { style: S.footnote }, label('changesLiveHint')),
        )
      }

      return sectionCard(label('changes'), count, content)
    }

    function ControlPlanePanel(props) {
      const sessionId = props.sessionId
      const [summary, setSummary] = useState(null)
      const [children, setChildren] = useState([])
      const [events, setEvents] = useState([])
      const [docs, setDocs] = useState({ loading: true, draft: false, files: {}, leadership: '', understandingError: null, diagnostic: '' })
      const [refreshNonce, setRefreshNonce] = useState(0)
      const [refreshEventsNonce, setRefreshEventsNonce] = useState(0)
      const reload = useCallback(() => {
        setRefreshNonce(value => value + 1)
        setRefreshEventsNonce(value => value + 1)
      }, [])
      const summaryLoaded = summary !== null
      const sessionBlank = summary?.blank === true

      useEffect(() => {
        let active = true
        let lastEvents = ''
        let lastSummary = ''
        const update = () => {
          if (!active) return
          try {
            const nextEvents = props.getEntries()
            const last = nextEvents.length > 0 ? nextEvents[nextEvents.length - 1] : null
            const eventSig = `${nextEvents.length}|${last?.seq ?? ''}`
            if (eventSig !== lastEvents) {
              lastEvents = eventSig
              setEvents(nextEvents)
            }
            const nextSummary = props.getSummary()
            const nextChildren = props.getChildren()
            const summarySig = JSON.stringify([
              nextSummary?.displayTitle, nextSummary?.cwd, nextSummary?.running,
              nextSummary?.projectionValues?.agentPreset,
              nextChildren.map(child => [child.id, child.title, child.running]),
            ])
            if (summarySig !== lastSummary) {
              lastSummary = summarySig
              setSummary(nextSummary)
              setChildren(nextChildren)
            }
          } catch (_error) {
            // A transiently unavailable binding leaves the last rendered snapshot intact.
          }
        }
        update()
        let stopEvents
        let stopList
        try { stopEvents = props.subscribeEvents(update) } catch (_error) { stopEvents = undefined }
        try { stopList = props.subscribeList(update) } catch (_error) { stopList = undefined }
        return () => {
          active = false
          if (typeof stopEvents === 'function') stopEvents()
          if (typeof stopList === 'function') stopList()
        }
      }, [sessionId, refreshEventsNonce])

      useEffect(() => {
        let active = true
        const controller = new AbortController()
        setDocs(previous => ({ ...previous, loading: true }))
        const load = async () => {
          const files = {}
          let diagnostic = ''
          await Promise.all(DOC_PATHS.map(async path => {
            const result = await settled(() => props.statFile(path, controller.signal))
            files[path] = result.ok
            if (!result.ok && result.error?.code !== 'workspace-file/not-found' && diagnostic === '') {
              diagnostic = errorText(result.error)
            }
          }))
          let leadership = ''
          let understandingError = null
          const read = await settled(() => props.readFile('UNDERSTANDING.md', { offset: 1, limit: 400 }, controller.signal))
          if (read.ok) {
            leadership = extractLeadership(read.value?.text ?? '')
          } else {
            understandingError = files['UNDERSTANDING.md'] === false ? 'missing' : 'unreadable'
            if (files['UNDERSTANDING.md'] === true && diagnostic === '') diagnostic = errorText(read.error)
          }
          if (active) setDocs({ loading: false, draft: false, files, leadership, understandingError, diagnostic })
        }
        if (!summaryLoaded) return () => { active = false; controller.abort() }
        if (sessionBlank) {
          setDocs({ loading: false, draft: true, files: {}, leadership: '', understandingError: null, diagnostic: '' })
          return () => { active = false; controller.abort() }
        }
        load().catch(() => {
          if (active) setDocs(previous => ({ ...previous, loading: false, understandingError: 'unreadable', diagnostic: 'unexpected panel read failure' }))
        })
        return () => {
          active = false
          controller.abort()
        }
      }, [sessionId, refreshNonce, summaryLoaded, sessionBlank])

      const label = key => tFor(props, key)
      const presetId = summary?.projectionValues?.agentPreset
      const cwd = summary?.cwd
      const modeText = presetId === 'control-plane' ? label('modeControlPlane') : (presetId || '—')
      let latestChange = null
      for (const event of events) {
        if (event?.type !== 'workspace/changes') continue
        if (!Number.isSafeInteger(event.seq) || !Number.isSafeInteger(event.data?.turn)) continue
        if (latestChange === null || event.seq > latestChange.seq) latestChange = event
      }

      const docButtons = DOC_PATHS.map(path => {
        const exists = docs.files[path]
        const role = DOC_ROLE_KEYS[path] ? label(DOC_ROLE_KEYS[path]) : ''
        return h(
          'button',
          {
            key: path,
            type: 'button',
            disabled: exists !== true,
            style: { ...S.docButton, ...(exists !== true ? S.docButtonDisabled : {}) },
            title: exists === true ? `${path} · ${label('openDocHint')}` : `${path} · ${label('docMissing')}`,
            'aria-label': exists === true ? `${label('openDocHint')}: ${path}` : `${path} · ${label('docMissing')}`,
            onClick: exists === true ? () => props.openWorkspacePath(path) : undefined,
          },
          h('span', { style: exists === true ? S.docDotOk : S.docDotMiss }),
          h('span', { style: S.docName }, path),
          h('span', { style: S.docRole }, exists === true ? role : `${label('docMissing')} · ${role}`),
        )
      })

      let nextContent
      if (docs.loading) nextContent = h('p', { style: S.muted }, label('nextLoading'))
      else if (docs.draft) nextContent = h('p', { style: S.muted }, label('nextPending'))
      else if (docs.leadership !== '') nextContent = h('pre', { style: S.nextText }, docs.leadership)
      else if (docs.understandingError === 'missing') nextContent = h('p', { style: S.muted }, label('understandingMissing'))
      else if (docs.understandingError === 'unreadable') nextContent = h('p', { style: S.muted }, label('understandingUnreadable'))
      else nextContent = h('p', { style: S.muted }, label('noNext'))

      const childrenList = children.length === 0
        ? h('p', { style: S.muted }, label('noChildren'))
        : h('ul', { style: S.list }, children.map(child => h(
          'li', { key: child.id, style: S.row },
          h('span', { style: child.running ? S.dotOn : S.dot }),
          h('span', { style: S.rowMain, title: child.title }, child.title),
          h('span', { style: S.rowSub }, child.running ? label('childRunning') : label('childIdle')),
        )))

      return h(
        'div',
        { style: S.root, 'data-dsh-control-plane-panel': 'true' },
        h(
          'div',
          { style: S.header },
          h(Glyph, { size: 18 }),
          h('h2', { style: S.title }, label('title')),
          h('span', { style: S.badge }, label('readonly')),
          h('button', { type: 'button', style: S.refresh, onClick: reload, disabled: docs.loading }, docs.loading ? label('reading') : label('refresh')),
        ),
        h('p', { style: S.subtitle }, label('subtitle')),
        h(
          'div',
          { style: S.metaRow },
          h('div', { style: S.metaLine }, h('span', { style: S.metaKey }, `${label('mode')}`), h('span', { style: S.metaValue }, modeText)),
          cwd ? h('div', { style: S.metaLine }, h('span', { style: S.metaKey }, 'cwd'), h('span', { style: S.metaValue, title: cwd }, cwd)) : null,
        ),
        presetId !== 'control-plane'
          ? h('p', { style: S.warning, role: 'note' }, label('notControlPlane'))
          : null,
        h(RecentChanges, {
          sessionId: props.sessionId,
          event: latestChange,
          label,
          refreshNonce,
          draft: sessionBlank,
          openReview: props.openReview,
        }),
        sectionCard(label('next'), undefined, nextContent),
        sectionCard(label('docs'), undefined,
          docs.loading ? h('p', { style: S.muted }, label('docsLoading'))
            : docs.draft ? h('p', { style: S.muted }, label('draftPending'))
              : h(React.Fragment, null,
            h('p', { style: S.footnote }, label('docsHint')),
            h('div', { style: S.list }, docButtons),
            docs.diagnostic ? h('p', { style: S.footnote, role: 'note' }, `${label('readFailed')} ${docs.diagnostic}`) : null,
          ),
        ),
        sectionCard(label('children'), String(children.length), childrenList),
      )
    }

    // ---------------------------------------------------------------------
    // Control-plane workbench (v1)
    // A session-bound, read-only reader for the real control-plane files plus
    // two explicit prompt actions: copy, or append to the current composer
    // draft. It never sends a message and never edits project files.
    // ---------------------------------------------------------------------

    function WorkbenchGlyph({ size = 16 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          'aria-hidden': true,
          style: { display: 'block', flex: '0 0 auto' },
        },
        h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3, stroke: 'currentColor', strokeWidth: 1.6, opacity: 0.45 }),
        h('path', { d: 'M3 9h18M9 9v11', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', opacity: 0.65 }),
        h('path', { d: 'M11.4 12.4h6M11.4 15.7h4.2', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', opacity: 0.8 }),
      )
    }

    function OpenWorkbenchButton(props) {
      const [visible, setVisible] = useState(false)
      useEffect(() => {
        let active = true
        const update = () => {
          if (!active) return
          let preset
          try { preset = props.getPreset() } catch (_error) { preset = undefined }
          setVisible(preset === 'control-plane')
        }
        update()
        const stop = props.subscribe(update)
        return () => { active = false; if (typeof stop === 'function') stop() }
      }, [props])
      if (!visible) return null
      const title = tFor(props, 'openWorkbenchHint')
      return h(
        'button',
        {
          type: 'button',
          style: S.trigger,
          onClick: props.openPanel,
          title,
          'aria-label': title,
        },
        h(WorkbenchGlyph, { size: 15 }),
        h('span', null, tFor(props, 'openWorkbench')),
      )
    }

    function stripSourceMarkers(text) {
      let value = String(text ?? '')
      let previous = null
      while (value !== previous) {
        previous = value
        value = value
          .replace(/^\s*＜\/?\?\.\.\.!＞\s*/u, '')
          .replace(/\s*＜\/?\?\.\.\.!＞\s*$/u, '')
          .replace(/^\s*＜\/?!!＞\s*/u, '')
          .replace(/\s*＜\/?!!＞\s*$/u, '')
      }
      return value.trim()
    }

    function decodePathPart(value) {
      try { return decodeURIComponent(value) } catch (_error) { return value }
    }

    function normalizePathSegments(value) {
      const parts = String(value ?? '').replace(/\\/gu, '/').split('/')
      const out = []
      for (const part of parts) {
        if (part === '' || part === '.') continue
        if (part === '..') { out.pop(); continue }
        out.push(part)
      }
      return out.join('/')
    }

    function resolveSkillHref(href) {
      const raw = String(href ?? '').trim()
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(raw)) return { kind: 'external', href: raw }
      if (raw.startsWith('#')) return { kind: 'anchor', path: WB_SKILL_PATH, anchor: raw.slice(1), href: raw }
      const hash = raw.indexOf('#')
      const filePart = hash < 0 ? raw : raw.slice(0, hash)
      const anchor = hash < 0 ? '' : raw.slice(hash + 1)
      const withoutLeading = filePart.replace(/^\/+/u, '')
      const joined = filePart.startsWith('/')
        ? withoutLeading
        : `.agents/skills/control-domain-workflow/${withoutLeading}`
      return {
        kind: 'local',
        path: normalizePathSegments(decodePathPart(joined)),
        anchor,
        href: raw,
      }
    }

    function linkDisplayTarget(resolved) {
      if (resolved.kind === 'external') return resolved.href
      return resolved.path + (resolved.anchor ? `#${resolved.anchor}` : '')
    }

    function tokenizeInline(text) {
      const source = String(text ?? '')
      const tokens = []
      const pattern = /(\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^)\n]+\)|`[^`\n]+`)/gu
      let last = 0
      let match
      while ((match = pattern.exec(source)) !== null) {
        if (match.index > last) tokens.push({ type: 'text', text: source.slice(last, match.index) })
        const token = match[0]
        if (token.startsWith('**')) {
          tokens.push({ type: 'bold', children: tokenizeInline(token.slice(2, -2)) })
        } else if (token.startsWith('[')) {
          const link = /^\[([^\]\n]+)\]\(([^)\n]+)\)$/u.exec(token)
          tokens.push({ type: 'link', label: link[1], href: link[2], resolved: resolveSkillHref(link[2]) })
        } else {
          tokens.push({ type: 'code', text: token.slice(1, -1) })
        }
        last = match.index + token.length
      }
      if (last < source.length) tokens.push({ type: 'text', text: source.slice(last) })
      return tokens
    }

    function renderInlineTokens(tokens, keyPrefix, openLocal) {
      const out = []
      for (let index = 0; index < tokens.length; index += 1) {
        const token = tokens[index]
        const key = `${keyPrefix}-${index}`
        if (token.type === 'text') {
          out.push(token.text)
        } else if (token.type === 'code') {
          out.push(h('code', { key, className: 'cpw-inline-code' }, token.text))
        } else if (token.type === 'bold') {
          out.push(h('strong', { key }, renderInlineTokens(token.children, `${key}-b`, openLocal)))
        } else if (token.type === 'link') {
          if (token.resolved.kind === 'local' || token.resolved.kind === 'anchor') {
            out.push(h(
              'button',
              {
                key,
                type: 'button',
                className: 'cpw-inline-link',
                title: linkDisplayTarget(token.resolved),
                onClick: () => openLocal(token.resolved.path),
              },
              renderInlineTokens(tokenizeInline(token.label), `${key}-l`, openLocal),
            ))
          } else {
            out.push(h(
              'a',
              { key, className: 'cpw-inline-link', href: token.resolved.href, target: '_blank', rel: 'noreferrer noopener' },
              token.label,
            ))
          }
        }
      }
      return out
    }

    function parseSkillWorkflow(text) {
      const source = String(text ?? '').replace(/\r\n?/gu, '\n')
      const lines = source.split('\n')
      const steps = []
      const boundary = []
      let stepZero = null
      let inBoundary = false
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i].trim()
        if (!inBoundary && /^\*\*上下文与写入边界。\*\*/u.test(line)) {
          inBoundary = true
          continue
        }
        if (inBoundary) {
          if (/^0\.\s+\*\*/u.test(line)) {
            inBoundary = false
          } else {
            if (line.startsWith('- ')) boundary.push(line.slice(2).trim())
            continue
          }
        }
        const match = /^(\d+)\.\s+\*\*(.+?)\*\*\s*([\s\S]*)$/u.exec(line)
        if (!match) continue
        const number = Number(match[1])
        const item = {
          number,
          title: stripSourceMarkers(match[2]).replace(/[。.]\s*$/u, '').trim(),
          body: stripSourceMarkers(match[3]).trim(),
          raw: stripSourceMarkers(line),
          lineNumber: i + 1,
        }
        if (number === 0) stepZero = item
        else if (number >= 1 && number <= 6) steps.push(item)
      }
      const keywords = ['同步', '问题域', '内核', '入口', '核查', '交付']
      const warnings = []
      if (steps.length !== 6) {
        warnings.push('step-count')
      } else {
        for (let i = 0; i < 6; i += 1) {
          if (!steps[i].title.includes(keywords[i])) warnings.push(`step-${i + 1}-shape`)
        }
      }
      return { steps, boundary, stepZero, warnings }
    }

    function collectStepDocs(text) {
      const docs = []
      const seen = new Set()
      const pattern = /\[([^\]\n]+)\]\(([^)\n]+)\)/gu
      let match
      while ((match = pattern.exec(String(text ?? ''))) !== null) {
        const resolved = resolveSkillHref(match[2])
        if (resolved.kind !== 'local') continue
        const key = `${resolved.path}#${resolved.anchor}`
        if (seen.has(key)) continue
        seen.add(key)
        docs.push({ key, label: match[1], path: resolved.path, anchor: resolved.anchor, href: resolved.href })
      }
      return docs
    }

    function rewritePromptLinks(text) {
      return String(text ?? '').replace(/\[([^\]\n]+)\]\(([^)\n]+)\)/gu, (whole, label, href) => {
        const resolved = resolveSkillHref(href)
        if (resolved.kind === 'local' || resolved.kind === 'anchor') {
          return `[${label}](${resolved.path}${resolved.anchor ? `#${resolved.anchor}` : ''})`
        }
        return whole
      })
    }

    function stepPromptForUse(step) {
      return rewritePromptLinks(stripSourceMarkers(step.raw).trim())
    }

    function latestUserPrompt(events) {
      const list = Array.isArray(events) ? events : []
      for (let i = list.length - 1; i >= 0; i -= 1) {
        const event = list[i]
        if (!isDirectUserEvent(event)) continue
        const content = event?.data?.content ?? event?.data?.message?.content
        if (!Array.isArray(content)) continue
        const text = content
          .flatMap(block => block?.type === 'text' && typeof block.text === 'string' ? [block.text] : [])
          .join('')
        if (text.trim() !== '') return text.trim()
      }
      return ''
    }

    function documentBaseName(path) {
      const parts = String(path ?? '').split('/')
      return parts[parts.length - 1] || String(path ?? '')
    }

    function ControlPlaneWorkbench(props) {
      const sessionId = props.sessionId
      const label = key => tFor(props, key)
      const [summary, setSummary] = useState(null)
      const [events, setEvents] = useState([])
      const [docs, setDocs] = useState({ loading: true, draft: false, skill: null, version: null, understanding: null })
      const [refreshNonce, setRefreshNonce] = useState(0)
      const [selectedStep, setSelectedStep] = useState(1)
      const [notice, setNotice] = useState(null)
      const reload = useCallback(() => {
        setNotice(null)
        setRefreshNonce(value => value + 1)
      }, [])
      const summaryLoaded = summary !== null
      const sessionBlank = summary?.blank === true

      useEffect(() => {
        setSelectedStep(1)
        setNotice(null)
        setDocs({ loading: true, draft: false, skill: null, version: null, understanding: null })
      }, [sessionId])

      useEffect(() => {
        let active = true
        let lastEvents = ''
        let lastSummary = ''
        const update = () => {
          if (!active) return
          try {
            const nextEvents = props.getEntries()
            const last = nextEvents.length > 0 ? nextEvents[nextEvents.length - 1] : null
            const eventSig = `${nextEvents.length}|${last?.seq ?? ''}`
            if (eventSig !== lastEvents) {
              lastEvents = eventSig
              setEvents(nextEvents)
            }
            const nextSummary = props.getSummary()
            const summarySig = JSON.stringify([
              nextSummary?.blank,
              nextSummary?.displayTitle,
              nextSummary?.cwd,
              nextSummary?.running,
              nextSummary?.projectionValues?.agentPreset,
            ])
            if (summarySig !== lastSummary) {
              lastSummary = summarySig
              setSummary(nextSummary)
            }
          } catch (_error) {
            // Transient binding loss keeps the last readable snapshot on screen.
          }
        }
        update()
        let stopEvents
        let stopList
        try { stopEvents = props.subscribeEvents(update) } catch (_error) { stopEvents = undefined }
        try { stopList = props.subscribeList(update) } catch (_error) { stopList = undefined }
        return () => {
          active = false
          if (typeof stopEvents === 'function') stopEvents()
          if (typeof stopList === 'function') stopList()
        }
      }, [sessionId, refreshNonce])

      useEffect(() => {
        let active = true
        const controller = new AbortController()
        if (!summaryLoaded) return () => { active = false; controller.abort() }
        if (sessionBlank) {
          setDocs({ loading: false, draft: true, skill: null, version: null, understanding: null })
          return () => { active = false; controller.abort() }
        }
        setDocs(previous => ({ ...previous, loading: true, draft: false }))
        const read = async (path, limit) => {
          const result = await settled(() => props.readFile(path, { offset: 1, limit }, controller.signal))
          return result.ok ? { ok: true, text: result.value?.text ?? '' } : { ok: false, error: result.error }
        }
        Promise.all([
          read(WB_SKILL_PATH, 400),
          read(WB_VERSION_PATH, 10),
          read(WB_UNDERSTANDING_PATH, 600),
        ]).then(([skill, version, understanding]) => {
          if (!active) return
          setDocs({ loading: false, draft: false, skill, version, understanding })
        }).catch(error => {
          if (active) setDocs({ loading: false, draft: false, skill: { ok: false, error }, version: null, understanding: null })
        })
        return () => { active = false; controller.abort() }
      }, [sessionId, refreshNonce, summaryLoaded, sessionBlank])

      const parsed = docs.skill && docs.skill.ok ? parseSkillWorkflow(docs.skill.text) : null
      const versionText = docs.version && docs.version.ok ? String(docs.version.text ?? '').trim() : ''
      const steps = parsed?.steps ?? []
      const activeStep = steps.find(step => step.number === selectedStep) ?? steps[0] ?? null
      const activeMeta = activeStep ? WB_STEP_META[activeStep.number] ?? null : null
      const latestUser = latestUserPrompt(events)
      const leadership = docs.understanding && docs.understanding.ok ? extractLeadership(docs.understanding.text) : ''
      const presetId = summary?.projectionValues?.agentPreset
      const isControlPlane = presetId === 'control-plane'
      const warnings = []
      if (summaryLoaded && !isControlPlane) warnings.push(label('modeWarning'))
      if (versionText !== '' && versionText !== WB_EXPECTED_VERSION) {
        warnings.push(label('versionMismatch').replace('{expected}', WB_EXPECTED_VERSION).replace('{actual}', versionText))
      }
      if (parsed && parsed.warnings.length > 0) warnings.push(label('parseWarning'))

      const openLocal = path => {
        try { props.openWorkspacePath(path) } catch (_error) { setNotice({ kind: 'error', text: label('openFailed') }) }
      }

      const copyPrompt = async () => {
        if (!activeStep) return
        try {
          if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            throw new Error('clipboard unavailable')
          }
          await navigator.clipboard.writeText(stepPromptForUse(activeStep))
          setNotice({ kind: 'ok', text: label('copied') })
        } catch (_error) {
          setNotice({ kind: 'error', text: label('copyFailed') })
        }
      }

      const insertPrompt = () => {
        if (!activeStep) return
        let result = 'unavailable'
        try { result = props.appendToDraft(stepPromptForUse(activeStep)) } catch (_error) { result = 'unavailable' }
        if (result === 'applied') setNotice({ kind: 'ok', text: label('appended') })
        else if (result === 'blocked') setNotice({ kind: 'error', text: label('appendBlocked') })
        else if (result === 'preserved') setNotice({ kind: 'info', text: label('appendPreserved') })
        else setNotice({ kind: 'error', text: label('appendUnavailable') })
      }

      const toggleFullscreen = () => {
        try { props.toggleFullscreen() } catch (_error) { /* the built-in strip control remains available */ }
      }

      let body
      if (!summaryLoaded) {
        body = h('div', { className: 'cpw-state-card' }, label('loadingSummary'))
      } else if (sessionBlank) {
        body = h('div', { className: 'cpw-state-card' }, label('draft'))
      } else if (docs.loading || docs.skill === null) {
        body = h('div', { className: 'cpw-state-card' }, label('loading'))
      } else if (!docs.skill.ok) {
        const detail = errorText(docs.skill.error)
        const missing = docs.skill.error?.code === 'workspace-file/not-found'
          || /not[ -]?found|ENOENT/iu.test(detail)
        body = h(
          'div',
          { className: 'cpw-state-card' },
          missing
            ? label('missingSkill').replace('{path}', WB_SKILL_PATH)
            : label('readSkillError').replace('{error}', detail || 'unknown'),
        )
      } else if (!parsed || steps.length === 0) {
        body = h('div', { className: 'cpw-state-card' }, label('noSteps'))
      } else {
        const rail = h(
          'section',
          { className: 'cpw-card cpw-rail-card', 'aria-label': label('flowTitle') },
          h('h3', { className: 'cpw-card-title' }, label('flowTitle')),
          h('p', { className: 'cpw-card-sub' }, label('flowHint')),
          h('div', { className: 'cpw-step-list' }, steps.map((step, index) => {
            const meta = WB_STEP_META[step.number] ?? {
              shortKey: '',
              actor: 'main',
              actorShortKey: 'actorMainShort',
              actorKey: '',
              nodes: '',
            }
            const pressed = activeStep !== null && step.number === activeStep.number
            return h(
              React.Fragment,
              { key: step.number },
              index > 0 ? h('div', { className: 'cpw-connector', 'aria-hidden': true }) : null,
              h(
                'button',
                {
                  type: 'button',
                  className: 'cpw-step',
                  'aria-pressed': pressed,
                  onClick: () => { setSelectedStep(step.number); setNotice(null) },
                },
                h('span', { className: 'cpw-step-num' }, step.number),
                h(
                  'span',
                  { className: 'cpw-step-copy' },
                  h('span', { className: 'cpw-step-name' }, label(meta.shortKey)),
                  h('span', { className: 'cpw-step-meta' }, meta.nodes),
                ),
                h('span', { className: `cpw-pill ${meta.actor === 'sub' ? 'cpw-pill-sub' : 'cpw-pill-main'}` }, label(meta.actorShortKey)),
              ),
            )
          })),
          h(
            'div',
            { className: 'cpw-loop-card' },
            h('h4', { className: 'cpw-card-title', style: { marginBottom: '2px' } }, label('loopTitle')),
            h('p', { className: 'cpw-card-sub', style: { margin: '2px 0 9px' } }, label('loopHint')),
            h('div', { className: 'cpw-loops' }, [1, 2, 3, 4].map(number => h(
              'div',
              { key: number, className: 'cpw-loop' },
              h('span', { className: 'cpw-loop-title' }, label(`loop${number}Title`)),
              h('span', { className: 'cpw-loop-text' }, label(`loop${number}Text`)),
            ))),
          ),
        )

        const contextCard = h(
          'section',
          { className: 'cpw-card cpw-context-card', 'aria-label': label('contextTitle') },
          h('h3', { className: 'cpw-card-title' }, label('contextTitle')),
          h(
            'div',
            { className: 'cpw-context-block', style: { marginTop: '9px' } },
            h('div', { className: 'cpw-label' }, label('latestUser')),
            latestUser !== ''
              ? h('div', { className: 'cpw-quote' }, latestUser)
              : h('p', { className: 'cpw-muted' }, label('noUser')),
          ),
          h(
            'div',
            { className: 'cpw-context-block' },
            h('div', { className: 'cpw-label' }, label('nextFocus')),
            leadership !== ''
              ? h('div', { className: 'cpw-next' }, leadership)
              : h(
                'p',
                { className: 'cpw-muted' },
                docs.understanding && !docs.understanding.ok ? label('understandingMissing') : label('noNext'),
              ),
          ),
          h(
            'div',
            { className: 'cpw-context-block' },
            h('div', { className: 'cpw-label' }, label('quickOpen')),
            h('div', { className: 'cpw-quick' }, WB_QUICK_PATHS.map(path => h(
              'button',
              {
                key: path,
                type: 'button',
                className: 'cpw-file-btn',
                title: path,
                onClick: () => openLocal(path),
              },
              path,
            ))),
          ),
        )

        let detail = null
        if (activeStep && activeMeta) {
          const activeDocs = collectStepDocs(activeStep.body)
          const promptTokens = tokenizeInline(activeStep.body)
          const actorClass = activeMeta.actor === 'sub' ? 'cpw-pill-sub' : 'cpw-pill-main'
          detail = h(
            'section',
            { className: 'cpw-card cpw-detail', 'aria-label': activeStep.title },
            h(
              'div',
              { className: 'cpw-detail-head' },
              h('div', { className: 'cpw-detail-index' }, activeStep.number),
              h(
                'div',
                { className: 'cpw-detail-title-wrap' },
                h(
                  'div',
                  { className: 'cpw-detail-meta' },
                  h('span', { className: 'cpw-eyebrow', style: { margin: 0 } }, label('stepNo').replace('{n}', String(activeStep.number))),
                  h('span', { className: `cpw-pill ${actorClass}` }, label(activeMeta.actorShortKey)),
                  h('span', { className: 'cpw-pill' }, activeMeta.nodes),
                ),
                h('h3', { className: 'cpw-detail-title' }, activeStep.title),
                h('div', { className: 'cpw-actor', style: { marginTop: '4px' } }, label(activeMeta.actorKey)),
              ),
            ),
            h(
              'div',
              { className: 'cpw-prompt' },
              h(
                'div',
                { className: 'cpw-prompt-head' },
                h('span', { className: 'cpw-prompt-title' }, label('promptTitle')),
                h('span', { className: 'cpw-prompt-source' }, label('promptMeta').replace('{path}', WB_SKILL_PATH)),
              ),
              h('div', { className: 'cpw-prompt-text' }, renderInlineTokens(promptTokens, 'prompt', openLocal)),
            ),
            h(
              'div',
              { className: 'cpw-related' },
              h(
                'div',
                { className: 'cpw-related-head' },
                h('span', { className: 'cpw-related-title' }, label('relatedTitle')),
              ),
              activeDocs.length === 0
                ? h('p', { className: 'cpw-muted' }, label('relatedEmpty'))
                : h('div', { className: 'cpw-doc-chips' }, activeDocs.map(doc => h(
                  'button',
                  {
                    key: doc.key,
                    type: 'button',
                    className: 'cpw-doc-chip',
                    title: `${doc.path}${doc.anchor ? `#${doc.anchor}` : ''}`,
                    onClick: () => openLocal(doc.path),
                  },
                  h('span', null, documentBaseName(doc.path)),
                  doc.anchor ? h('span', { className: 'cpw-doc-anchor' }, `#${doc.anchor}`) : null,
                ))),
            ),
            h(
              'div',
              { className: 'cpw-actions' },
              h('button', { type: 'button', className: 'cpw-btn cpw-btn-primary', onClick: insertPrompt }, label('insert')),
              h('button', { type: 'button', className: 'cpw-btn', onClick: copyPrompt }, label('copy')),
              h('button', { type: 'button', className: 'cpw-btn cpw-btn-ghost', onClick: () => openLocal(WB_SKILL_PATH) }, label('openSkill')),
            ),
            notice
              ? h(
                'div',
                {
                  className: `cpw-notice ${notice.kind === 'ok' ? 'cpw-notice-ok' : notice.kind === 'error' ? 'cpw-notice-error' : ''}`,
                  role: 'status',
                },
                notice.text,
              )
              : null,
            h('p', { className: 'cpw-note' }, label('promptLinkNote')),
          )
        }

        const stepZeroDetails = parsed.stepZero
          ? h(
            'details',
            { className: 'cpw-details' },
            h(
              'summary',
              null,
              h('span', null, label('stepZeroSummary')),
              h('span', { className: 'cpw-details-hint' }, label('stepZeroHint')),
            ),
            h(
              'div',
              { className: 'cpw-details-body' },
              h(
                'p',
                { className: 'cpw-zero-text' },
                h('strong', null, `${parsed.stepZero.title}。`),
                ' ',
                renderInlineTokens(tokenizeInline(parsed.stepZero.body), 'stepzero', openLocal),
              ),
            ),
          )
          : null

        const boundaryDetails = h(
          'details',
          { className: 'cpw-details' },
          h(
            'summary',
            null,
            h('span', null, label('boundaryTitle')),
            h('span', { className: 'cpw-details-hint' }, label('boundaryCount').replace('{n}', String(parsed.boundary.length))),
          ),
          h(
            'div',
            { className: 'cpw-details-body' },
            parsed.boundary.length === 0
              ? h('p', { className: 'cpw-muted' }, label('boundaryEmpty'))
              : h('ul', { className: 'cpw-rule-list' }, parsed.boundary.map((rule, index) => h(
                'li',
                { key: index, className: 'cpw-rule-item' },
                renderInlineTokens(tokenizeInline(rule), `rule-${index}`, openLocal),
              ))),
          ),
        )

        body = h(
          'div',
          { className: 'cpw-layout' },
          h('div', { className: 'cpw-side' }, rail, contextCard),
          h('div', { className: 'cpw-main' }, detail, stepZeroDetails, boundaryDetails),
        )
      }

      return h(
        'div',
        { className: 'cpw-root', 'data-dsh-control-plane-workbench': 'true' },
        h('style', null, WB_CSS),
        h(
          'div',
          { className: 'cpw-shell' },
          h(
            'div',
            { className: 'cpw-top' },
            h(
              'div',
              { className: 'cpw-brand' },
              h(WorkbenchGlyph, { size: 22 }),
              h(
                'div',
                { className: 'cpw-brand-copy' },
                h('div', { className: 'cpw-eyebrow' }, label('eyebrow')),
                h('h2', { className: 'cpw-title' }, label('title')),
                h('p', { className: 'cpw-subtitle' }, label('subtitle')),
              ),
            ),
            h(
              'div',
              { className: 'cpw-tools' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'cpw-btn cpw-btn-ghost',
                  onClick: reload,
                  disabled: docs.loading || !summaryLoaded,
                  title: label('refresh'),
                },
                docs.loading || !summaryLoaded ? label('refreshBusy') : label('refresh'),
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'cpw-btn',
                  onClick: toggleFullscreen,
                  title: label('fullscreenHint'),
                },
                label('fullscreen'),
              ),
            ),
          ),
          h(
            'div',
            { className: 'cpw-meta' },
            summaryLoaded
              ? h(
                'span',
                { className: `cpw-pill ${isControlPlane ? 'cpw-pill-main' : 'cpw-pill-warn'}` },
                isControlPlane ? label('modeControlPlane') : label('modeOther'),
              )
              : null,
            summary?.running ? h('span', { className: 'cpw-pill cpw-pill-warn' }, label('busy')) : null,
            versionText !== '' ? h('span', { className: 'cpw-pill' }, `SKILL ${versionText}`) : null,
            summary?.cwd ? h('span', { className: 'cpw-cwd', title: summary.cwd }, summary.cwd) : null,
          ),
          warnings.map((text, index) => h('p', { key: `workbench-warning-${index}`, className: 'cpw-warning' }, text)),
          body,
          h('p', { className: 'cpw-footer' }, label('footer')),
        ),
      )
    }

    return {
      inject: ['slots', 'locale', 'sidebarRight', 'sidebarRightTabs', 'sessions', 'remote', 'remote.workspaceFiles'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'control-plane-panel: dictionaries')
        const t = ctx.locale.bind(NS)

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          priority: 'extension',
          title: () => t('title'),
          guide: [{
            id: TAB_KIND,
            order: 60,
            title: () => t('title'),
            description: () => t('subtitle'),
          }],
        }), 'control-plane-panel: tab type')

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: TAB_ID,
          locale: NS,
          inject: sessionId => ({
            sessionId,
            label: key => t(key),
            getSummary: () => ctx.sessions.list.getSnapshot().byId[sessionId] ?? null,
            getChildren: () => Object.values(ctx.sessions.list.getSnapshot().byId)
              .filter(row => row.parentId === sessionId)
              .map(row => ({ id: row.id, title: row.displayTitle, running: row.running })),
            subscribeList: listener => ctx.sessions.list.subscribe(listener),
            getEntries: () => (ctx.sessions.binding(sessionId)?.eventSource.getSnapshot().entries ?? [])
              .filter(entry => entry.type === 'event')
              .map(entry => entry.event),
            subscribeEvents: listener => ctx.sessions.binding(sessionId)?.eventSource.subscribe(listener) ?? (() => {}),
            statFile: (path, signal) => ctx.remote.workspaceFiles.stat(sessionId, path, signal),
            readFile: (path, range, signal) => ctx.remote.workspaceFiles.read(sessionId, path, range, signal),
            openWorkspacePath: path => ctx.sidebarRight.openResource(sessionFileAddress(sessionId, path)),
            openReview: (seq, turn, index) => ctx.sidebarRight.openResource(
              `dsh-resource://changes-review/session/${encodeURIComponent(sessionId)}/${seq}/${turn}`,
              { params: { index } },
            ),
          }),
        }, ControlPlanePanel))

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: TAB_ID,
          order: 30,
          locale: NS,
          inject: sessionId => ({
            label: key => t(key),
            getPreset: () => ctx.sessions.list.getSnapshot().byId[sessionId]?.projectionValues?.agentPreset,
            subscribe: listener => ctx.sessions.list.subscribe(listener),
            openPanel: () => ctx.sidebarRight.openTab(TAB_KIND),
          }),
        }, OpenControlPlaneButton))

        ctx.effect(() => ctx.locale.register(WB_NS, WB_DICTS), 'control-plane-workbench: dictionaries')
        const tw = ctx.locale.bind(WB_NS)

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: WB_TAB_ID,
          kind: WB_TAB_KIND,
          priority: 'extension',
          title: () => tw('title'),
          guide: [{
            id: WB_TAB_KIND,
            order: 61,
            title: () => tw('title'),
            description: () => tw('subtitle'),
          }],
        }), 'control-plane-workbench: tab type')

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
          name: 'sidebar.right.pane.tab',
          key: WB_TAB_ID,
          locale: WB_NS,
          inject: sessionId => ({
            sessionId,
            label: key => tw(key),
            getSummary: () => ctx.sessions.list.getSnapshot().byId[sessionId] ?? null,
            subscribeList: listener => ctx.sessions.list.subscribe(listener),
            getEntries: () => (ctx.sessions.binding(sessionId)?.eventSource.getSnapshot().entries ?? [])
              .filter(entry => entry.type === 'event')
              .map(entry => entry.event),
            subscribeEvents: listener => ctx.sessions.binding(sessionId)?.eventSource.subscribe(listener) ?? (() => {}),
            readFile: (path, range, signal) => ctx.remote.workspaceFiles.read(sessionId, path, range, signal),
            openWorkspacePath: path => ctx.sidebarRight.openResource(sessionFileAddress(sessionId, path)),
            appendToDraft: text => {
              try {
                const binding = ctx.sessions.binding(sessionId)
                if (binding === undefined) return 'unavailable'
                const conversation = binding.ctx.get('conversation')
                if (conversation === undefined || conversation === null) return 'unavailable'
                const result = conversation.input.requestDraftInitialization(binding, {
                  prompt: text,
                  whenDraftExists: 'append',
                })
                if (result === 'applied') {
                  try { conversation.input.for(binding.ctx).focus() } catch (_error) { /* focus is best effort */ }
                }
                return result
              } catch (_error) {
                return 'unavailable'
              }
            },
            toggleFullscreen: () => {
              try {
                if (ctx.sidebarRight.isFullscreen()) ctx.sidebarRight.exitFullscreen()
                else ctx.sidebarRight.enterFullscreen()
              } catch (_error) { /* the built-in strip controls remain available */ }
            },
          }),
        }, ControlPlaneWorkbench))

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: WB_TAB_ID,
          order: 31,
          locale: WB_NS,
          inject: sessionId => ({
            label: key => tw(key),
            getPreset: () => ctx.sessions.list.getSnapshot().byId[sessionId]?.projectionValues?.agentPreset,
            subscribe: listener => ctx.sessions.list.subscribe(listener),
            openPanel: () => ctx.sidebarRight.openTab(WB_TAB_KIND),
          }),
        }, OpenWorkbenchButton))
      },
    }
  },
})
