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
        subtitle: '只从当前会话事件和项目文件读取；不写入会话，也不进入主 Agent 或子 Agent 的上下文。',
        open: '控制面',
        openHint: '打开控制面的只读观察面板',
        refresh: '刷新',
        reading: '读取中…',
        mode: '模式',
        modeControlPlane: '控制面',
        notControlPlane: '当前会话不是「控制面」模式；下面显示的是这个工作区实际可读到的文件与会话事件。',
        docs: '关键文件',
        docsLoading: '正在检查项目文件…',
        draftPending: '新会话尚未开始；发送第一条消息后即可读取项目文件。',
        docMissing: '缺失',
        readFailed: '部分文件读取失败：',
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
        subtitle: 'Reads existing session events and project files only. It writes no session data and enters neither the main Agent nor any sub-Agent context.',
        open: 'Control plane',
        openHint: 'Open the read-only Control plane observation panel',
        refresh: 'Refresh',
        reading: 'Reading…',
        mode: 'Mode',
        modeControlPlane: 'Control plane',
        notControlPlane: 'This session is not in the Control plane mode. The view below shows the files and session events actually available in this workspace.',
        docs: 'Key files',
        docsLoading: 'Checking project files…',
        draftPending: 'This new session has not started yet. Project files become readable after its first message.',
        docMissing: 'missing',
        readFailed: 'Some files could not be read:',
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
      const view = summarize(events, cwd)
      const modeText = presetId === 'control-plane' ? label('modeControlPlane') : (presetId || '—')

      const docChips = DOC_PATHS.map(path => {
        const exists = docs.files[path]
        return h(
          'span',
          { key: path, style: { ...S.docChip, ...(exists === false ? S.docMissingText : {}) }, title: exists === false ? `${path} · ${label('docMissing')}` : path },
          h('span', { style: exists === true ? S.docDotOk : S.docDotMiss }),
          exists === true ? path : `${path} · ${label('docMissing')}`,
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

      const writeList = view.writes.length === 0
        ? h('p', { style: S.muted }, label('noWritebacks'))
        : h('ul', { style: S.list }, view.writes.map(item => h(
          'li', { key: item.key, style: S.row },
          h('span', { style: S.mono }, formatTime(item.time)),
          h('span', { style: S.rowMain, title: item.path }, item.path),
          h('span', { style: S.rowSub }, item.action),
        )))

      const actionList = view.actions.length === 0
        ? h('p', { style: S.muted }, label('noActions'))
        : h('ul', { style: S.list }, view.actions.map(item => h(
          'li', { key: item.key, style: S.row },
          h('span', { style: S.mono }, formatTime(item.time)),
          h('span', { style: S.rowMain, title: item.detail ? `${item.name} · ${item.detail}` : item.name },
            h('span', null, item.name),
            item.detail ? h('span', { style: S.rowSub }, item.detail) : null,
          ),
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
        sectionCard(label('docs'), undefined,
          docs.loading ? h('p', { style: S.muted }, label('docsLoading'))
            : docs.draft ? h('p', { style: S.muted }, label('draftPending'))
              : h(React.Fragment, null,
            h('div', { style: S.docList }, docChips),
            docs.diagnostic ? h('p', { style: S.footnote, role: 'note' }, `${label('readFailed')} ${docs.diagnostic}`) : null,
          ),
        ),
        sectionCard(label('next'), undefined, nextContent),
        sectionCard(label('children'), String(children.length), childrenList),
        sectionCard(
          label('writebacks'),
          String(view.writeCount),
          h(React.Fragment, null, writeList,
            h('p', { style: S.footnote }, label('writebacksFootnote')),
            view.writeCount > view.writes.length ? h('p', { style: S.footnote }, label('writebacksDedup')) : null,
          ),
        ),
        sectionCard(
          label('actions'),
          undefined,
          h(React.Fragment, null, actionList, h('p', { style: S.footnote }, label('actionsFootnote'))),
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
