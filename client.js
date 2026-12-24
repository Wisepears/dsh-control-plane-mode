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
      },
    }
  },
})
