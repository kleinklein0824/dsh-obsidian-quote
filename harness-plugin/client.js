/**
 * dsh-obsidian-quote-panel — Client half.
 *
 * One tab in the right Sidebar. It answers two questions the model already asks
 * the MCP tools: *is the knowledge base reachable, and what does it say about X?*
 * The difference is who gets the answer — the model gets it as a tool result,
 * a human gets it as something readable, and both read the same service, so the
 * two can never disagree.
 *
 * Three rules the harness's plugin guidance imposes, kept deliberately:
 *
 *  - Only host theme tokens colour the chrome (`--dsw-alias-*`). A hard-coded
 *    colour is invisible in the other theme, and a plugin that looks foreign
 *    reads as untrusted.
 *  - Every piece of text is a React child, i.e. a text node. Nothing goes
 *    through `innerHTML`: note titles, rule ids, excerpts and error strings all
 *    end up on screen and every one of them originates outside this plugin.
 *  - The factory is side-effect free. Styles and registrations are mounted in
 *    `apply` through `ctx.effect` / `ctx.slots.inject`, so unloading the plugin
 *    removes them.
 *
 * Fail-open throughout: a Host that does not answer, or an Obsidian app that is
 * closed, leaves the tab explaining why instead of throwing. A tab body that
 * throws would blank the whole right Sidebar.
 */
window.__ModuleLoader__.load({
  id: 'dsh-obsidian-quote-panel',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'obsidian-quote'
    const RPC = '/dsh-obsidian-quote-panel/rpc'
    /** Tab type id — also the key the body and chip title register under. */
    const TAB_ID = 'dsh-obsidian-quote-panel:kb'
    /** Tab kind — the discriminator `openTab` names. */
    const TAB_KIND = 'dsh-obsidian-quote:kb'
    /**
     * The left-rail entry id, used twice on purpose: as the pane-list `id` and as
     * the `main` entry `key`. `layout.selectPanel` and the central dispatch both
     * compare those two strings, so they must stay identical.
     */
    const PANEL_ID = 'dsh-obsidian-quote'
    /**
     * Printed in the panel header so a screenshot answers "which build is this"
     * without anyone reading devtools. Bump it whenever the rendered shape
     * changes in a way a user would notice.
     */
    const BUILD_TAG = 'v0.7.0 · citation-desk'

    /**
     * Dictionaries live in the bundle: the Client half is one plain-JS file
     * served as-is, with no JSON loader in front of it.
     */
    const DICTS = {
      zh: {
        'tab.title': 'Obsidian 知识库',
        'guide.title': 'Obsidian 知识库',
        'guide.description': '查看本地知识库状态、按关键词检索、浏览规范条款。',
        'status.title': '服务状态',
        'status.online': '正常',
        'status.offline': '不可用',
        'status.vaults': '知识库',
        'status.docs': '笔记',
        'status.chunks': '段落',
        'status.rules': '条款',
        'status.searches': '检索次数',
        'status.citations': '引用片段',
        'mode.search': '检索',
        'mode.context': '上下文',
        'mode.rules': '条款',
        'mode.brief': '摘要',
        'field.budget': '字符预算',
        'sources.title': '引用范围',
        'sources.hint': '不勾选任何库时，检索范围是全部已启用的知识库。',
        'sources.all': '全部库',
        'sources.selected': '已选',
        'sources.pathHint': '可以写成「库名/子目录」只引用该目录，例如 Obsidian test1/Vue3。',
        'sources.apply': '应用范围',
        'sources.clear': '取消范围',
        'sources.pick': '选择目录…',
        'sources.picking': '正在选择…',
        'sources.imported': '已导入',
        'sources.picked': '已引用',
        'sources.unpicked': '已导入，未引用',
        'sources.remove': '移除这个引用范围',
        'sources.noPicker': '宿主没有提供目录选择器，请在下面的输入框里手动填写路径。',
        'sources.outsideVault': '这个目录不在任何已登记的知识库里。请先在 Obsidian 的插件面板登记该知识库，再回来选择它里面的目录。',
        'sources.pickFailed': '目录选择没有完成。',
        'sources.manual': '手动填写路径',
        'sources.manualHide': '收起手填',
        'sources.howto': '点知识库或文件夹来选中（选中高亮），再查询；「选择目录…」把某个子目录加进来，加进来但没点的就是「已导入，未引用」。',
        'context.used': '已用字符',
        'context.hint': '预算内的规范上下文，可直接交给模型。',
        'vaults.title': '知识库清单',
        'vaults.enabled': '已启用',
        'vaults.disabled': '已停用',
        'stats.title': '引用统计',
        'stats.topNotes': '被引用最多的笔记',
        'stats.recent': '最近引用',
        'state.noVaults': '还没有登记知识库：请在 Obsidian 的插件面板里添加。',
        'field.query': '关键词',
        'field.queryPlaceholder': '例如：命名规范、目录结构',
        'field.topic': '主题',
        'field.topicPlaceholder': '例如：命名、测试',
        'field.stack': '技术栈',
        'field.stackPlaceholder': '例如：typescript, react',
        'field.limit': '条数',
        'action.run': '查询',
        'action.refresh': '刷新',
        'action.clear': '清空',
        'state.loading': '加载中…',
        'state.empty': '没有结果。换个关键词试试。',
        'state.idle': '在上方输入关键词后点击查询。',
        'hit.heading': '章节',
        'hit.score': '相关度',
        'hint.noToken': '没有读到接入令牌：请在 Obsidian 的插件面板复制接入配置。',
        'hint.offline': '本地服务没有响应。请确认 Obsidian 已启动，且「Obsidian Quote」插件已启用本地服务。',
        'hint.readonly': '只读：这里不会修改你的知识库。',
        'error.needQuery': '请输入检索关键词。',
        'error.queryFailed': '查询失败。',
        'error.buildFailed': '生成失败。',
        'error.needStack': '请输入技术栈，例如 typescript, react。',
        'vaults.docs': '篇',
        'stats.citations': '次',
        'context.snippets': '段',
        'tab.eyebrow': 'MULTI-VAULT / READ-ONLY',
        'tab.overview': '概览',
        'tab.search': '检索',
        'tab.graph': '图谱',
        'tab.diag': '诊断',
        'tab.connect': '接入',
        'collections.title': '引用集',
        'collections.placeholder': '保存当前引用为…',
        'collections.save': '保存',
        'collections.empty': '还没有引用集；选好片段后保存一组。',
        'collections.saved': '已保存「{name}」',
        'collections.loaded': '已载入「{name}」',
        'collections.removed': '已删除引用集',
        'collections.defaultName': '引用集 {n}',
        'connect.kicker': 'SETUP / LOCAL BRIDGE',
        'connect.title': '连接 Obsidian',
        'connect.lead': '四步把本地知识库接到这里；所有读取都在本机完成。',
        'connect.refresh': '重新检测',
        'connect.openObsidian': '打开 Obsidian',
        'connect.check.service': '本地服务',
        'connect.check.online': '在线',
        'connect.check.offline': '离线',
        'connect.check.token': '接入令牌',
        'connect.check.ready': '已配置',
        'connect.check.missing': '未配置',
        'connect.check.unknown': '检测中',
        'connect.check.vaults': '已登记库',
        'connect.check.vaultCount': '{n} 个',
        'connect.check.index': '索引',
        'connect.check.notIndexed': '未索引',
        'connect.steps': '安装与连接',
        'connect.step1.title': '安装 Vault Quote',
        'connect.step1.body': '在 Obsidian 设置 → 第三方插件 → 浏览，搜索 Vault Quote 并安装启用。',
        'connect.step2.title': '登记知识库',
        'connect.step2.body': '打开 Vault Quote 设置，添加一个或多个本地知识库目录。',
        'connect.step3.title': '开启本地只读服务',
        'connect.step3.body': '启用本地服务；令牌会写入 ~/.obsidian-quote/config.json。',
        'connect.step4.title': '启用本面板',
        'connect.step4.body': '在 Harness 插件列表确认 dsh-obsidian-quote-panel 已启用，刷新页面。',
        'connect.copyId': '复制插件 ID',
        'connect.copyConfig': '复制配置路径',
        'connect.copyPanel': '复制面板 ID',
        'connect.copyInstall': '复制安装命令',
        'connect.openDiag': '打开诊断',
        'connect.usage': '怎么用',
        'connect.use.search': '检索即引用',
        'connect.use.searchBody': '搜索、筛选、收集片段；引用篮跨查询保留。',
        'connect.use.graph': '图谱直达',
        'connect.use.graphBody': '点节点看邻居，双击回到 Obsidian 对应笔记。',
        'connect.use.diag': '诊断排障',
        'connect.use.diagBody': '查看连接、令牌、索引和每个库的错误。',
        'connect.use.sets': '引用集',
        'connect.use.setsBody': '把选好的片段命名保存，下次一键载入或复制。',
        'connect.docs': '完整文档',
        'connect.help': '排障',
        'connect.help.offline': '面板显示离线',
        'connect.help.offlineBody': '确认 Obsidian 正在运行，且 Vault Quote 设置里已启用本地服务；再点重新检测。',
        'connect.help.token': '令牌缺失',
        'connect.help.tokenBody': '检查 ~/.obsidian-quote/config.json 的 token；写入后重启 Obsidian 与面板。',
        'connect.help.vaults': '没有知识库',
        'connect.help.vaultsBody': '在 Vault Quote 设置里添加库目录，再刷新本面板。',
        'connect.help.graph': '图谱为空',
        'connect.help.graphBody': '图谱来自笔记里的 [[双链]]；没有双链时只能看到孤立节点，可开启“未解析”查看悬空链接。',
        'connect.help.port': '端口被占用',
        'connect.help.portBody': '默认 43117；改端口后同步更新 ~/.obsidian-quote/config.json 或 OBSIDIAN_QUOTE_URL。',
        'connect.help.install': '0.7.0 安装',
        'connect.help.installBody': '0.7.0 尚未发布 tarball；上面的命令安装 0.5.1。要现在用新面板，请从仓库 harness-plugin/ 本地安装。',
        'overview.kicker': 'LOCAL FIRST / QUOTE ATLAS',
        'overview.title': '让每一段引用，都有出处',
        'overview.lead': '从多个 Obsidian 知识库检索片段、提取条款、生成项目规范摘要；选中的内容收进引用篮，随对话带走。',
        'overview.placeholder': '向知识库提问，或搜索一篇笔记…',
        'overview.search': '检索',
        'overview.try': '试试',
        'overview.activity': '近 14 天',
        'overview.activityTitle': '引用活动',
        'overview.activityLead': '按最近引用记录聚合的本地活动，不上传。',
        'overview.times': '次',
        'overview.notesTitle': '被引用最多',
        'overview.noNotes': '还没有引用记录。',
        'overview.recentTitle': '最近查询与范围',
        'overview.openSearch': '打开检索',
        'search.kicker': 'RETRIEVAL / LOCAL INDEX',
        'search.title': '检索知识库',
        'search.lead': '搜索、筛选并收集片段；只读，结果不会写回笔记。',
        'graph.kicker': 'CONSTELLATION / LOCAL GRAPH',
        'graph.title': '知识图谱',
        'graph.lead': '把笔记与双链铺成一张可拖拽的星图；点选节点，直达笔记或继续检索。',
        'graph.nodes': '节点',
        'graph.links': '连接',
        'graph.vault': '知识库',
        'graph.allVaults': '全部库',
        'graph.search': '在图中搜索…',
        'graph.unresolved': '未解析',
        'graph.relayout': '重排',
        'graph.labels': '标签',
        'graph.fit': '适应',
        'graph.details': '节点详情',
        'graph.degree': '连接数',
        'graph.open': '在 Obsidian 打开',
        'graph.neighbors': '相邻笔记',
        'graph.unresolvedShort': '未解析',
        'graph.pickHint': '点选一个节点查看详情；拖拽移动，滚轮缩放，双击直达 Obsidian。',
        'graph.loadHint': '正在准备图谱；打开本页会自动构建一次。',
        'graph.truncated': '已按连接数裁剪',
        'graph.canvasLabel': '知识图谱画布',
        'graph.empty': '没有可显示的节点。',
        'graph.hint': '拖拽 · 滚轮缩放 · 双击打开',
        'hint.keys': '⌘K 搜索 · Esc 关闭',
        'diag.kicker': 'SYSTEM / READ-ONLY',
        'diag.lead': '检查本地服务、令牌与索引状态；所有信息只读，不包含令牌明文。',
        'diag.open': '打开连接诊断',
        'mode.ledger': '台账',
        'graph.failed': '图谱构建失败，请稍后重试。',
        'scope.presets': '范围预设',
        'scope.presetSave': '存为预设',
        'scope.presetName': '预设名称',
        'scope.presetPlaceholder': '例如：前端规范',
        'scope.presetEmpty': '还没有预设：选好范围后点「存为预设」。',
        'scope.presetDelete': '删除这个预设',
        'scope.presetHint': '预设只保存在本机浏览器。',
        'recent.title': '最近查询',
        'recent.empty': '还没有查询记录。',
        'recent.clear': '清空记录',
        'search.summary': '结果',
        'search.breakdown': '来源分布',
        'sort.score': '相关度',
        'sort.updated': '更新时间',
        'hit.copy': '复制',
        'hit.wikilink': '双链',
        'hit.open': '打开',
        'hit.select': '加入引用篮',
        'hit.deselect': '移出引用篮',
        'hit.expand': '展开全文',
        'hit.collapse': '收起',
        'copied': '已复制',
        'copy.failed': '复制失败，请手动选择文本。',
        'tray.title': '引用篮',
        'tray.empty': '点卡片右上角的 + 把片段收进来；引用篮跨查询保留。',
        'tray.count': '条',
        'tray.markdown': 'Markdown',
        'tray.prompt': '提示词',
        'tray.plain': '纯文本',
        'tray.copy': '复制全部',
        'tray.clear': '清空',
        'tray.remove': '移出引用篮',
        'cite.header': '引用片段',
        'cite.promptIntro': '请参考以下本地知识库片段：',
        'cite.source': '来源',
        'ledger.title': '引用台账',
        'ledger.hint': '台账展示本机服务记录的检索与引用统计。',
        'ledger.totalQueries': '检索次数',
        'ledger.totalCitations': '引用片段',
        'ledger.recent': '最近引用',
        'ledger.notes': '笔记',
        'ledger.perQuery': '平均每查',
        'ledger.vaultDist': '知识库分布',
        'ledger.noVaults': '还没有知识库分布数据。',
        'ledger.privacy': '台账只存在本机，服务不会上传。',
        'ledger.empty': '还没有引用记录：先做一次检索。',
        'diag.title': '连接诊断',
        'diag.endpoint': '接入地址',
        'diag.hasToken': '接入令牌',
        'diag.tokenYes': '已配置',
        'diag.tokenNo': '未配置',
        'diag.tokenPath': '令牌文件',
        'diag.panelVersion': '面板版本',
        'diag.serviceVersion': '服务版本',
        'diag.indexing': '索引状态',
        'diag.indexingYes': '索引中',
        'diag.indexingNo': '空闲',
        'diag.lastBuilt': '上次索引',
        'diag.injection': '注入格式',
        'diag.vaultErrors': '知识库异常',
        'diag.noErrors': '没有异常',
        'diag.copy': '复制诊断',
        'diag.copied': '已复制诊断',
        'diag.close': '关闭',
        'diag.health': '服务健康',
        'diag.notLoaded': '未读取',
        'time.justNow': '刚刚',
        'time.minutes': '分钟前',
        'time.hours': '小时前',
        'time.days': '天前',
        'common.remove': '移除',
        'context.copy': '复制上下文',
        'brief.stack': '技术栈',
        'error.openFailed': '无法打开 Obsidian：可能没有安装，或浏览器拦截了新窗口。',
      },
      en: {
        'tab.title': 'Obsidian Knowledge Base',
        'guide.title': 'Obsidian knowledge base',
        'guide.description': 'Live status, keyword search and rule browsing for the local vault.',
        'status.title': 'Service',
        'status.online': 'online',
        'status.offline': 'offline',
        'status.vaults': 'Vaults',
        'status.docs': 'Notes',
        'status.chunks': 'Chunks',
        'status.rules': 'Rules',
        'status.searches': 'Searches',
        'status.citations': 'Cited',
        'mode.search': 'Search',
        'mode.context': 'Context',
        'mode.rules': 'Rules',
        'mode.brief': 'Brief',
        'field.budget': 'Budget',
        'sources.title': 'Scope',
        'sources.hint': 'With nothing checked, queries run across every enabled vault.',
        'sources.all': 'All vaults',
        'sources.selected': 'selected',
        'sources.pathHint': 'Use "vault/folder" to narrow to one folder, e.g. Obsidian test1/Vue3.',
        'sources.apply': 'Apply scope',
        'sources.clear': 'Clear scope',
        'sources.pick': 'Choose a folder…',
        'sources.picking': 'Choosing…',
        'sources.imported': 'imported',
        'sources.picked': 'in scope',
        'sources.unpicked': 'imported, not in scope',
        'sources.remove': 'Remove this scope',
        'sources.noPicker': 'The Host exposes no directory picker; type the path in the field below instead.',
        'sources.outsideVault': 'That folder is not inside any registered vault. Register the vault in the Obsidian plugin panel first, then pick a folder inside it.',
        'sources.pickFailed': 'The folder chooser did not finish.',
        'sources.manual': 'Type a path instead',
        'sources.manualHide': 'Hide the path field',
        'sources.howto': 'Click a vault or folder to put it in scope (highlighted = in scope), then run the query. “Choose a folder…” imports a subfolder; imported but not clicked means “imported, not in scope”.',
        'context.used': 'chars used',
        'context.hint': 'Budgeted markdown, ready to hand to the model.',
        'vaults.title': 'Vaults',
        'vaults.enabled': 'enabled',
        'vaults.disabled': 'disabled',
        'stats.title': 'Citation stats',
        'stats.topNotes': 'Most-cited notes',
        'stats.recent': 'Recent citations',
        'state.noVaults': 'No vault is registered yet: add one in the Obsidian plugin panel.',
        'field.query': 'Query',
        'field.queryPlaceholder': 'e.g. naming, folder layout',
        'field.topic': 'Topic',
        'field.topicPlaceholder': 'e.g. naming, tests',
        'field.stack': 'Stack',
        'field.stackPlaceholder': 'e.g. typescript, react',
        'field.limit': 'Limit',
        'action.run': 'Run',
        'action.refresh': 'Refresh',
        'action.clear': 'Clear',
        'state.loading': 'Loading…',
        'state.empty': 'Nothing found. Try another keyword.',
        'state.idle': 'Type a keyword above, then run the query.',
        'hit.heading': 'Section',
        'hit.score': 'Score',
        'hint.noToken': 'No access token was found: copy the connection settings from the Obsidian plugin panel.',
        'hint.offline': 'The local service did not answer. Check that Obsidian is running and that the "Obsidian Quote" plugin has its local server enabled.',
        'hint.readonly': 'Read-only: nothing here modifies your vault.',
        'error.needQuery': 'Type a keyword first.',
        'error.queryFailed': 'The query failed.',
        'error.buildFailed': 'The request failed.',
        'error.needStack': 'Name a stack, for example typescript, react.',
        'vaults.docs': 'notes',
        'stats.citations': 'uses',
        'mode.ledger': 'Ledger',
        'scope.presets': 'Presets',
        'scope.presetSave': 'Save preset',
        'scope.presetName': 'Preset name',
        'scope.presetPlaceholder': 'e.g. frontend rules',
        'scope.presetEmpty': 'No presets yet: choose a scope, then save it.',
        'scope.presetDelete': 'Delete this preset',
        'scope.presetHint': 'Presets live in this browser only.',
        'recent.title': 'Recent',
        'recent.empty': 'No queries yet.',
        'recent.clear': 'Clear history',
        'search.summary': 'Results',
        'search.breakdown': 'By source',
        'sort.score': 'Score',
        'sort.updated': 'Updated',
        'hit.copy': 'Copy',
        'hit.wikilink': 'Wikilink',
        'hit.open': 'Open',
        'hit.select': 'Add to quote tray',
        'hit.deselect': 'Remove from quote tray',
        'hit.expand': 'Show more',
        'hit.collapse': 'Show less',
        'copied': 'Copied',
        'copy.failed': 'Copy failed; select the text manually.',
        'tray.title': 'Quote tray',
        'tray.empty': 'Use + on a card to collect a snippet; the tray survives new queries.',
        'tray.count': 'items',
        'tray.markdown': 'Markdown',
        'tray.prompt': 'Prompt',
        'tray.plain': 'Plain',
        'tray.copy': 'Copy all',
        'tray.clear': 'Clear',
        'tray.remove': 'Remove from tray',
        'cite.header': 'Quoted snippets',
        'cite.promptIntro': 'Use these local knowledge-base snippets:',
        'cite.source': 'Source',
        'ledger.title': 'Citation ledger',
        'ledger.hint': 'The ledger reads the local service’s query and citation counters.',
        'ledger.totalQueries': 'Searches',
        'ledger.totalCitations': 'Citations',
        'ledger.recent': 'Recent citations',
        'ledger.notes': 'Notes',
        'ledger.perQuery': 'Per search',
        'ledger.vaultDist': 'By vault',
        'ledger.noVaults': 'No vault distribution yet.',
        'ledger.privacy': 'The ledger stays on this machine; nothing is uploaded.',
        'ledger.empty': 'No citations yet: run a search first.',
        'diag.title': 'Diagnostics',
        'diag.endpoint': 'Endpoint',
        'diag.hasToken': 'Access token',
        'diag.tokenYes': 'configured',
        'diag.tokenNo': 'missing',
        'diag.tokenPath': 'Token file',
        'diag.panelVersion': 'Panel version',
        'diag.serviceVersion': 'Service version',
        'diag.indexing': 'Indexing',
        'diag.indexingYes': 'indexing',
        'diag.indexingNo': 'idle',
        'diag.lastBuilt': 'Last indexed',
        'diag.injection': 'Injection',
        'diag.vaultErrors': 'Vault errors',
        'diag.noErrors': 'No errors',
        'diag.copy': 'Copy diagnostics',
        'diag.copied': 'Diagnostics copied',
        'diag.close': 'Close',
        'diag.health': 'Service health',
        'diag.notLoaded': 'not read',
        'time.justNow': 'just now',
        'time.minutes': 'min ago',
        'time.hours': 'h ago',
        'time.days': 'd ago',
        'common.remove': 'Remove',
        'context.copy': 'Copy context',
        'brief.stack': 'Stack',
        'error.openFailed': 'Could not open Obsidian: it may not be installed, or the browser blocked the new window.',
        'tab.eyebrow': 'MULTI-VAULT / READ-ONLY',
        'tab.overview': 'Overview',
        'tab.search': 'Search',
        'tab.graph': 'Graph',
        'tab.diag': 'Diagnostics',
        'tab.connect': 'Connect',
        'collections.title': 'Citation sets',
        'collections.placeholder': 'Save the tray as…',
        'collections.save': 'Save',
        'collections.empty': 'No saved sets yet. Pick a few snippets and save one.',
        'collections.saved': 'Saved “{name}”',
        'collections.loaded': 'Loaded “{name}”',
        'collections.removed': 'Citation set removed',
        'collections.defaultName': 'Citation set {n}',
        'connect.kicker': 'SETUP / LOCAL BRIDGE',
        'connect.title': 'Connect Obsidian',
        'connect.lead': 'Four steps to wire a local vault in; every read stays on this machine.',
        'connect.refresh': 'Check again',
        'connect.openObsidian': 'Open Obsidian',
        'connect.check.service': 'Local service',
        'connect.check.online': 'online',
        'connect.check.offline': 'offline',
        'connect.check.token': 'Token',
        'connect.check.ready': 'configured',
        'connect.check.missing': 'missing',
        'connect.check.unknown': 'checking',
        'connect.check.vaults': 'Vaults',
        'connect.check.vaultCount': '{n}',
        'connect.check.index': 'Index',
        'connect.check.notIndexed': 'not built',
        'connect.steps': 'Install and connect',
        'connect.step1.title': 'Install Vault Quote',
        'connect.step1.body': 'In Obsidian Settings → Community plugins → Browse, search for Vault Quote and enable it.',
        'connect.step2.title': 'Register vaults',
        'connect.step2.body': 'Open Vault Quote settings and add one or more local vault folders.',
        'connect.step3.title': 'Start the local service',
        'connect.step3.body': 'Enable the local service; the token is written to ~/.obsidian-quote/config.json.',
        'connect.step4.title': 'Enable this panel',
        'connect.step4.body': 'Confirm dsh-obsidian-quote-panel is enabled in Harness, then refresh the page.',
        'connect.copyId': 'Copy plugin ID',
        'connect.copyConfig': 'Copy config path',
        'connect.copyPanel': 'Copy panel ID',
        'connect.copyInstall': 'Copy install command',
        'connect.openDiag': 'Open diagnostics',
        'connect.usage': 'How to use it',
        'connect.use.search': 'Search → cite',
        'connect.use.searchBody': 'Search, filter and collect snippets; the tray survives new queries.',
        'connect.use.graph': 'Graph → note',
        'connect.use.graphBody': 'Click a node for neighbors; double-click to open the note in Obsidian.',
        'connect.use.diag': 'Diagnose',
        'connect.use.diagBody': 'See connection, token, index and per-vault errors.',
        'connect.use.sets': 'Citation sets',
        'connect.use.setsBody': 'Name a shelf of snippets, then load or copy it in one click.',
        'connect.docs': 'Full guide',
        'connect.help': 'Troubleshooting',
        'connect.help.offline': 'The panel is offline',
        'connect.help.offlineBody': 'Make sure Obsidian is running and the local service is enabled in Vault Quote; then check again.',
        'connect.help.token': 'Token missing',
        'connect.help.tokenBody': 'Inspect ~/.obsidian-quote/config.json; restart Obsidian and the panel after writing it.',
        'connect.help.vaults': 'No vaults',
        'connect.help.vaultsBody': 'Add a vault folder in Vault Quote settings, then refresh this panel.',
        'connect.help.graph': 'Graph is empty',
        'connect.help.graphBody': 'The graph comes from [[wikilinks]]; without links only isolated notes appear. Turn on “unresolved” to see dangling links.',
        'connect.help.port': 'Port already in use',
        'connect.help.portBody': 'Default 43117; if you change it, update ~/.obsidian-quote/config.json or OBSIDIAN_QUOTE_URL.',
        'connect.help.install': 'Installing 0.7.0',
        'connect.help.installBody': '0.7.0 has no tarball yet; the command installs 0.5.1. To use the new panel now, install this repository’s harness-plugin/ locally.',
        'overview.kicker': 'LOCAL FIRST / QUOTE ATLAS',
        'overview.title': 'Every quote, with its source',
        'overview.lead': 'Search several Obsidian vaults, extract rules, brief a stack, and carry cited snippets into the conversation.',
        'overview.placeholder': 'Ask the vault, or search a note…',
        'overview.search': 'Search',
        'overview.try': 'Try',
        'overview.activity': 'LAST 14 DAYS',
        'overview.activityTitle': 'Citation activity',
        'overview.activityLead': 'Local activity aggregated from recent citations; never uploaded.',
        'overview.times': 'uses',
        'overview.notesTitle': 'Most cited',
        'overview.noNotes': 'No citations recorded yet.',
        'overview.recentTitle': 'Recent queries and scopes',
        'overview.openSearch': 'Open search',
        'search.kicker': 'RETRIEVAL / LOCAL INDEX',
        'search.title': 'Search the vault',
        'search.lead': 'Search, filter and collect fragments; read-only, nothing is written back.',
        'graph.kicker': 'CONSTELLATION / LOCAL GRAPH',
        'graph.title': 'Knowledge graph',
        'graph.lead': 'A draggable constellation of notes and wikilinks; select a node to open the note or keep searching.',
        'graph.failed': 'Could not build the graph. Try again in a moment.',
        'graph.nodes': 'nodes',
        'graph.links': 'links',
        'graph.vault': 'Vault',
        'graph.allVaults': 'All vaults',
        'graph.search': 'Filter the graph…',
        'graph.unresolved': 'Unresolved',
        'graph.relayout': 'Re-layout',
        'graph.labels': 'Labels',
        'graph.fit': 'Fit',
        'graph.details': 'NODE DETAIL',
        'graph.degree': 'Degree',
        'graph.open': 'Open in Obsidian',
        'graph.neighbors': 'Neighbors',
        'graph.unresolvedShort': 'unresolved',
        'graph.pickHint': 'Select a node for details; drag to move, scroll to zoom, double-click to open in Obsidian.',
        'graph.loadHint': 'Preparing the graph; opening this tab builds it once.',
        'graph.truncated': 'pruned by degree',
        'graph.canvasLabel': 'Knowledge graph canvas',
        'graph.empty': 'No nodes to show.',
        'graph.hint': 'drag · scroll to zoom · double-click to open',
        'hint.keys': '⌘K search · Esc close',
        'diag.kicker': 'SYSTEM / READ-ONLY',
        'diag.lead': 'Inspect the local service, token state and index; read-only, and never the token itself.',
        'diag.open': 'Open connection diagnostics',
        'context.snippets': 'snippets',
      },
    }

    /**
     * The picked `sources`, shared by every mount of this bundle.
     *
     * The same panel is mounted twice — as the central `main` panel and as a
     * right-sidebar tab — and each mount has its own React state. A module-level
     * store is what makes a choice made in one surface apply to the other, which
     * is the whole point of "one scope for this conversation": pick once, then
     * query from wherever you happen to be looking.
     */
    let sharedSources = []
    const scopeListeners = new Set()

    function readSharedSources() {
      return sharedSources
    }

    function writeSharedSources(next) {
      sharedSources = Array.isArray(next) ? next.slice() : []
      for (const listener of scopeListeners) listener(sharedSources)
    }

    /**
     * Folders the user brought in through the Host's folder chooser.
     *
     * Two states, on purpose. "Imported" is the short list of directories this
     * conversation knows about; "in scope" is the subset a query is actually
     * limited to. A folder lands here imported-but-not-in-scope so that adding a
     * directory is not silently the same act as narrowing every query to it —
     * the user clicks a chip to put it in scope, and can drop it again.
     *
     * Registered vaults are not in this list: they live in the Obsidian plugin
     * registry, which this panel only reads.
     */
    let sharedImported = []
    const importedListeners = new Set()

    function readSharedImported() {
      return sharedImported
    }

    function writeSharedImported(next) {
      sharedImported = Array.isArray(next) ? next.slice() : []
      for (const listener of importedListeners) listener(sharedImported)
    }

    /**
     * The Host's `remote.directoryPicker` face, once the Client has mounted it.
     *
     * `ctx.inject` resolves after `apply` returns, and a headless Host has no
     * picker at all, so this starts as `null` and the panel degrades to the text
     * field. Readers subscribe instead of reading once, because the service can
     * arrive (or go away) long after the first render.
     */
    let pickerBridge = null
    const pickerListeners = new Set()

    function readPicker() {
      return pickerBridge
    }

    function writePicker(next) {
      pickerBridge = next
      for (const listener of pickerListeners) listener(pickerBridge)
    }

    /**
     * The active UI language, as the Host's locale service reports it.
     *
     * The panel used to read `DICTS.zh` unconditionally, which meant an English
     * operator saw Chinese chrome while `locale/en.json` was correctly exposed on
     * the plugin page — the dictionaries were registered but never consulted.
     * Resolving through the service (`bind(NS)` returns a `t(key)` that walks the
     * active language's fallback chain) keeps the panel in step with the UI
     * language, including when the operator switches it without a reload.
     *
     * `readLocale()` is the fallback for a Host without the service: it returns
     * the raw dictionary for a language id, so `t()` still works.
     */
    let localeBridge = null
    const localeListeners = new Set()

    function readLocale() {
      return localeBridge
    }

    function writeLocale(next) {
      localeBridge = next
      for (const listener of localeListeners) listener(localeBridge)
    }

    /**
     * Resolve `key` against whatever the locale service currently reports.
     *
     * Order matters: a bound translator from the service wins, because it already
     * followed the fallback chain; otherwise pick the dictionary named by the
     * active locale id; otherwise Chinese, which is this plugin's source language.
     */
    function translate(key) {
      const bridge = readLocale()
      if (bridge !== null && typeof bridge.translate === 'function') {
        const value = bridge.translate(key)
        if (typeof value === 'string' && value !== '') return value
      }
      const active = bridge !== null && typeof bridge.locale === 'string' ? bridge.locale : ''
      const dict = DICTS[active] || DICTS.zh
      const value = dict[key]
      if (typeof value === 'string') return value
      return key
    }

    /**
     * Read the chosen path out of whatever the picker resolved to.
     *
     * The Client Remote face answers `{ ok: true, value }` / `{ ok: false, error }`,
     * but a direct provider may resolve the bare string, and a cancelled dialog
     * resolves `null`. All three are treated as data here rather than branched on
     * at every call site.
     */
    function pickedPath(reply) {
      if (typeof reply === 'string') return reply
      if (reply === null || typeof reply !== 'object') return ''
      if (reply.ok === false) return ''
      const value = reply.value
      return typeof value === 'string' ? value : ''
    }

    /**
     * Turn an absolute directory path into the wire form the service parses.
     *
     * The service takes either a bare vault name or `vault/sub/folder`
     * (`plugin/src/server.ts` `asSources`), so a picked OS path has to be
     * expressed relative to the vault that owns it. Returns `null` when the
     * directory is outside every registered vault: guessing a vault there would
     * quote the wrong notes, which is worse than refusing.
     */
    function sourceForPickedPath(path, vaults) {
      const normalize = (value) => String(value || '').replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase()
      const target = normalize(path)
      if (target === '') return null
      let best = null
      for (const vault of vaults) {
        const root = normalize(vault && vault.path)
        if (root === '') continue
        if (target !== root && !target.startsWith(root + '/')) continue
        // Deepest root wins: a vault nested inside another would otherwise be
        // read through its parent's name.
        if (best === null || root.length > normalize(best.path).length) best = vault
      }
      if (best === null) return null
      const name = String(best.name || best.id || '')
      if (name === '') return null
      const root = normalize(best.path)
      const rest = String(path || '').replace(/\\/g, '/').replace(/\/+$/, '').slice(root.length)
      const tail = rest.replace(/^\/+/, '')
      return tail === '' ? name : `${name}/${tail}`
    }
    const STYLE_ID = 'dsh-oq-styles'
    const PANEL_VERSION = '0.7.0'
    const STATUS_POLL_MS = 30000
    const PRESET_KEY = 'dsh.oq.presets.v1'
    const RECENT_KEY = 'dsh.oq.recent.v1'
    const MAX_PRESETS = 6
    const MAX_RECENT = 8
    const COLLECTION_KEY = 'dsh.oq.collections.v1'
    const MAX_COLLECTIONS = 8
    const COPY_RESET_MS = 1500
    const TEMPLATES = ['markdown', 'prompt', 'plain']

    const CSS = `
.dsh-oq-root { container-type:inline-size; display:flex; flex-direction:column; gap:12px; height:100%; min-height:0; padding:12px 14px 14px; box-sizing:border-box; font-size:12px; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-0); }
.dsh-oq-main { height:100%; min-height:0; overflow:auto; background:var(--dsw-alias-bg-layer-0); }
.dsh-oq-main .dsh-oq-root { max-width:820px; margin:0 auto; height:auto; min-height:100%; }
.dsh-oq-main .dsh-oq-list { flex:0 0 auto; }
.dsh-oq-hero { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; }
.dsh-oq-hero-text { min-width:0; display:flex; flex-direction:column; gap:4px; }
.dsh-oq-title { font-size:15px; font-weight:650; letter-spacing:.01em; line-height:1.2; }
.dsh-oq-sub { display:flex; align-items:center; gap:6px; flex-wrap:wrap; color:var(--dsw-alias-label-secondary); font-size:11px; }
.dsh-oq-hero-actions { display:flex; align-items:center; gap:6px; flex:0 0 auto; }
.dsh-oq-status { display:inline-flex; align-items:center; gap:5px; padding:2px 7px; border-radius:999px; cursor:pointer; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-secondary); font-size:10px; line-height:16px; font-variant-numeric:tabular-nums; }
.dsh-oq-status.ok { color:var(--dsw-alias-state-success-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 40%, var(--dsw-alias-border-l1)); }
.dsh-oq-status.bad { color:var(--dsw-alias-state-error-primary); border-color:color-mix(in srgb, var(--dsw-alias-state-error-primary) 40%, var(--dsw-alias-border-l1)); }
.dsh-oq-status-indexing { color:var(--dsw-alias-state-warn-primary); }
.dsh-oq-dot { display:inline-block; width:6px; height:6px; border-radius:50%; background:var(--dsw-alias-label-secondary); flex:0 0 auto; }
.dsh-oq-dot.ok { background:var(--dsw-alias-state-success-primary); box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-success-primary) 22%, transparent); }
.dsh-oq-dot.bad { background:var(--dsw-alias-state-error-primary); }
.dsh-oq-build { flex:0 0 auto; padding:1px 6px; border-radius:5px; border:1px solid var(--dsw-alias-border-secondary); color:var(--dsw-alias-label-secondary); font-size:9px; font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; white-space:nowrap; }
.dsh-oq-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
.dsh-oq-cell { position:relative; background:var(--dsw-alias-bg-layer-1); border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:9px 11px 8px; min-width:0; min-height:58px; overflow:hidden; }
.dsh-oq-cell::after { content:''; position:absolute; inset:0 auto 0 0; width:2px; background:var(--dsw-alias-brand-primary); opacity:.28; }
.dsh-oq-cell.is-accent::after { opacity:.8; }
.dsh-oq-cell b { display:block; font-size:18px; font-weight:650; font-variant-numeric:tabular-nums; line-height:1.15; }
.dsh-oq-cell span { display:block; margin-top:2px; color:var(--dsw-alias-label-secondary); font-size:10px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.dsh-oq-command { display:flex; flex-direction:column; gap:9px; border:1px solid var(--dsw-alias-border-l1); border-radius:10px; padding:9px; background:linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1)); }
.dsh-oq-modes { display:flex; gap:2px; padding:3px; border-radius:8px; background:var(--dsw-alias-bg-layer-2); border:1px solid var(--dsw-alias-border-l1); }
.dsh-oq-mode { flex:1 1 0; min-width:0; padding:5px 8px; font-size:11px; border-radius:6px; cursor:pointer; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.dsh-oq-mode:hover { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-3); }
.dsh-oq-mode.on { color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-layer-0); border-color:var(--dsw-alias-border-l1); box-shadow:0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent); font-weight:600; }
.dsh-oq-recent { display:flex; align-items:center; gap:5px; flex-wrap:wrap; min-height:18px; }
.dsh-oq-mini-label { color:var(--dsw-alias-label-secondary); font-size:9px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; flex:0 0 auto; }
.dsh-oq-chiprow { display:flex; align-items:center; gap:5px; flex-wrap:wrap; }
.dsh-oq-chip { display:inline-flex; align-items:center; gap:4px; max-width:100%; padding:1px 7px; font-size:10px; line-height:17px; border-radius:999px; cursor:pointer; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); }
.dsh-oq-chip:hover { color:var(--dsw-alias-label-primary); border-color:var(--dsw-alias-border-secondary); }
.dsh-oq-chip.on { color:var(--dsw-alias-label-primary); border-color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-2)); }
.dsh-oq-chip span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-oq-preset { display:inline-flex; align-items:center; gap:0; border-radius:999px; }
.dsh-oq-preset .dsh-oq-chip { border-radius:999px 0 0 999px; border-right:none; }
.dsh-oq-preset .dsh-oq-x { width:17px; height:19px; border-radius:0 999px 999px 0; border:1px solid var(--dsw-alias-border-l1); border-left:none; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); line-height:17px; text-align:center; cursor:pointer; padding:0; }
.dsh-oq-preset .dsh-oq-x:hover { color:var(--dsw-alias-state-error-primary); }
.dsh-oq-fields { display:flex; flex-direction:column; gap:8px; }
.dsh-oq-field { display:flex; flex-direction:column; gap:4px; min-width:0; }
.dsh-oq-field label { color:var(--dsw-alias-label-secondary); font-size:10px; }
.dsh-oq-input { width:100%; box-sizing:border-box; padding:6px 8px; font-size:12px; border-radius:6px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-0); color:var(--dsw-alias-label-primary); font-family:inherit; transition:border-color .15s ease, box-shadow .15s ease; }
.dsh-oq-input::placeholder { color:var(--dsw-alias-label-secondary); opacity:.75; }
.dsh-oq-input:focus { outline:none; border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent); }
.dsh-oq-input:disabled { opacity:.55; cursor:not-allowed; }
.dsh-oq-actions { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
.dsh-oq-btn { display:inline-flex; align-items:center; justify-content:center; gap:5px; padding:5px 12px; font-size:11px; line-height:16px; border-radius:6px; cursor:pointer; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); transition:background .15s ease, border-color .15s ease, transform .08s ease; }
.dsh-oq-btn:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-3); }
.dsh-oq-btn:active:not(:disabled) { transform:translateY(1px); }
.dsh-oq-btn.primary { border-color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-2)); font-weight:600; }
.dsh-oq-btn.primary:hover:not(:disabled) { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, var(--dsw-alias-bg-layer-2)); }
.dsh-oq-btn:disabled { opacity:.5; cursor:default; }
.dsh-oq-linkbtn { padding:0; border:none; background:transparent; color:var(--dsw-alias-brand-primary); font:inherit; font-size:10px; cursor:pointer; }
.dsh-oq-linkbtn:hover { text-decoration:underline; }
.dsh-oq-hint { margin:0; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.55; }
.dsh-oq-err { margin:0; color:var(--dsw-alias-state-error-primary); font-size:11px; line-height:1.5; word-break:break-word; }
.dsh-oq-notice { margin:0; color:var(--dsw-alias-state-warn-primary); font-size:10px; line-height:1.45; }
.dsh-oq-list { flex:1 1 auto; min-height:0; overflow:auto; display:flex; flex-direction:column; gap:8px; padding-bottom:2px; }
.dsh-oq-result-head { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; color:var(--dsw-alias-label-secondary); font-size:10px; }
.dsh-oq-sorts { display:flex; gap:2px; padding:2px; border-radius:6px; background:var(--dsw-alias-bg-layer-2); }
.dsh-oq-sort { padding:1px 6px; border:none; border-radius:4px; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:9px; cursor:pointer; }
.dsh-oq-sort.on { background:var(--dsw-alias-bg-layer-0); color:var(--dsw-alias-label-primary); }
.dsh-oq-breakdown { display:flex; align-items:center; gap:4px; flex-wrap:wrap; }
.dsh-oq-warnings { display:flex; flex-direction:column; gap:2px; padding:5px 7px; border-radius:6px; border:1px dashed color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, var(--dsw-alias-border-l1)); background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 7%, transparent); }
.dsh-oq-warn { margin:0; color:var(--dsw-alias-state-warn-primary); font-size:10px; line-height:1.4; }
.dsh-oq-card { border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); padding:8px 9px; min-width:0; transition:border-color .15s ease, background .15s ease; }
.dsh-oq-card:hover { border-color:var(--dsw-alias-border-secondary); background:var(--dsw-alias-bg-layer-2); }
.dsh-oq-hit { display:flex; flex-direction:column; gap:3px; }
.dsh-oq-hit.is-selected { border-color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)); }
.dsh-oq-hit-head { display:flex; align-items:flex-start; justify-content:space-between; gap:6px; }
.dsh-oq-hit-head h4 { margin:0; font-size:12px; font-weight:600; word-break:break-word; line-height:1.35; }
.dsh-oq-select { flex:0 0 auto; width:18px; height:18px; padding:0; border-radius:50%; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:12px; line-height:16px; text-align:center; cursor:pointer; }
.dsh-oq-select:hover { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
.dsh-oq-select.on { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-brand-primary); color:var(--dsw-alias-bg-layer-0); }
.dsh-oq-meta { display:flex; align-items:center; gap:4px; flex-wrap:wrap; color:var(--dsw-alias-label-secondary); font-size:10px; margin:0; word-break:break-all; }
.dsh-oq-meta .dsh-oq-sep { opacity:.55; }
.dsh-oq-score { display:inline-flex; align-items:center; gap:4px; margin-left:auto; flex:0 0 auto; font-variant-numeric:tabular-nums; }
.dsh-oq-score b { font-weight:600; color:var(--dsw-alias-label-secondary); }
.dsh-oq-score-bar { display:inline-block; width:44px; height:4px; border-radius:999px; background:var(--dsw-alias-border-l1); overflow:hidden; }
.dsh-oq-score-bar i { display:block; height:100%; border-radius:999px; background:var(--dsw-alias-brand-primary); }
.dsh-oq-excerpt { margin:0; font-size:11px; line-height:1.55; white-space:pre-wrap; word-break:break-word; color:var(--dsw-alias-label-primary); }
.dsh-oq-excerpt.is-clamped { max-height:88px; overflow:hidden; -webkit-mask-image:linear-gradient(180deg, currentColor 72%, transparent); mask-image:linear-gradient(180deg, currentColor 72%, transparent); }
.dsh-oq-mark { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, transparent); color:inherit; border-radius:2px; padding:0 1px; }
.dsh-oq-card-actions { display:flex; align-items:center; gap:4px; flex-wrap:wrap; margin-top:2px; opacity:.55; transition:opacity .15s ease; }
.dsh-oq-card:hover .dsh-oq-card-actions, .dsh-oq-card:focus-within .dsh-oq-card-actions { opacity:1; }
.dsh-oq-mini { padding:1px 6px; border-radius:4px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font:inherit; font-size:9px; line-height:15px; cursor:pointer; }
.dsh-oq-mini:hover { color:var(--dsw-alias-label-primary); border-color:var(--dsw-alias-border-secondary); }
.dsh-oq-mini.on { color:var(--dsw-alias-label-primary); border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-bg-layer-3); }
.dsh-oq-updated { margin-left:auto; color:var(--dsw-alias-label-secondary); font-size:9px; }
.dsh-oq-pre { margin:0; padding:9px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; font-size:11px; line-height:1.55; white-space:pre-wrap; word-break:break-word; overflow-x:auto; color:var(--dsw-alias-label-primary); }
.dsh-oq-sec { margin:2px 0 0; color:var(--dsw-alias-label-secondary); font-size:10px; font-weight:600; letter-spacing:.04em; }
.dsh-oq-rows { display:flex; flex-direction:column; gap:3px; }
.dsh-oq-row { display:flex; align-items:baseline; gap:6px; min-width:0; font-size:11px; }
.dsh-oq-row-name { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-oq-row-meta { flex:0 0 auto; color:var(--dsw-alias-label-secondary); font-size:10px; font-variant-numeric:tabular-nums; }
.dsh-oq-pill { flex:0 0 auto; padding:0 5px; border-radius:4px; font-size:9px; line-height:15px; border:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-label-secondary); }
.dsh-oq-pill.on { color:var(--dsw-alias-state-success-primary); border-color:var(--dsw-alias-state-success-primary); }
.dsh-oq-scope { display:flex; flex-direction:column; gap:7px; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:8px 9px; background:var(--dsw-alias-bg-layer-1); }
.dsh-oq-scope-head { display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; }
.dsh-oq-scope-head-left { display:flex; align-items:baseline; gap:6px; min-width:0; }
.dsh-oq-scope-btn { padding:1px 6px; font-size:10px; line-height:16px; border-radius:4px; cursor:pointer; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); }
.dsh-oq-scope-btn:disabled { opacity:.5; cursor:default; }
.dsh-oq-scope-list { display:flex; flex-wrap:wrap; gap:4px; }
.dsh-oq-scope-pick { display:inline-flex; align-items:center; gap:4px; padding:1px 6px; font-size:10px; line-height:17px; border-radius:999px; cursor:pointer; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); max-width:100%; }
.dsh-oq-scope-pick.on { color:var(--dsw-alias-label-primary); border-color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-2)); }
.dsh-oq-tick { width:9px; flex:0 0 9px; text-align:center; font-size:9px; line-height:1; color:var(--dsw-alias-brand-primary); }
.dsh-oq-scope-pick.off { opacity:.55; }
.dsh-oq-scope-pick span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-oq-scope-meta { flex:0 0 auto; font-style:normal; font-size:9px; color:var(--dsw-alias-label-secondary); font-variant-numeric:tabular-nums; }
.dsh-oq-pick { display:inline-flex; align-items:center; gap:4px; padding:2px 8px; font-size:10px; line-height:16px; border-radius:5px; cursor:pointer; border:1px dashed var(--dsw-alias-border-l1); background:transparent; color:var(--dsw-alias-label-primary); }
.dsh-oq-pick:hover:not(:disabled) { border-color:var(--dsw-alias-brand-primary); }
.dsh-oq-pick:disabled { opacity:.55; cursor:default; }
.dsh-oq-scope-pick .dsh-oq-x { flex:0 0 auto; width:13px; height:13px; margin-left:2px; border:none; border-radius:50%; line-height:12px; text-align:center; font-size:10px; opacity:.65; background:transparent; color:inherit; padding:0; cursor:pointer; }
.dsh-oq-scope-pick .dsh-oq-x:hover { opacity:1; background:var(--dsw-alias-bg-layer-4); }
.dsh-oq-scope-note { margin:0; color:var(--dsw-alias-label-secondary); font-size:10px; line-height:1.45; }
.dsh-oq-badge { display:inline-block; padding:0 5px; margin-right:4px; border-radius:4px; font-size:9px; line-height:15px; border:1px solid var(--dsw-alias-border-l1); color:var(--dsw-alias-label-secondary); }
.dsh-oq-badge.must { color:var(--dsw-alias-state-error-primary); border-color:var(--dsw-alias-state-error-primary); }
.dsh-oq-badge.should { color:var(--dsw-alias-state-warn-primary); border-color:var(--dsw-alias-state-warn-primary); }
.dsh-oq-empty { display:flex; flex-direction:column; align-items:center; gap:7px; padding:14px 8px 8px; text-align:center; }
.dsh-oq-empty-title { margin:0; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.55; }
.dsh-oq-empty .dsh-oq-rows { align-items:stretch; width:100%; max-width:360px; text-align:left; }
.dsh-oq-tray { display:flex; flex-direction:column; gap:6px; border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1)); border-radius:9px; padding:7px 9px; background:var(--dsw-alias-bg-layer-1); }
.dsh-oq-tray-head { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
.dsh-oq-tray-title { font-size:11px; font-weight:600; }
.dsh-oq-tray-templates { display:flex; gap:2px; margin-left:auto; }
.dsh-oq-tray-list { display:flex; flex-direction:column; gap:2px; max-height:96px; overflow:auto; }
.dsh-oq-tray-item { display:flex; align-items:center; gap:6px; min-width:0; font-size:10px; }
.dsh-oq-tray-item span { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-oq-tray-item .dsh-oq-x { flex:0 0 auto; border:none; background:transparent; color:var(--dsw-alias-label-secondary); cursor:pointer; padding:0 3px; }
.dsh-oq-ledger { display:flex; flex-direction:column; gap:10px; }
.dsh-oq-kpis { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; }
.dsh-oq-kpi { border:1px solid var(--dsw-alias-border-l1); border-radius:7px; padding:6px 8px; background:var(--dsw-alias-bg-layer-1); min-width:0; }
.dsh-oq-kpi b { display:block; font-size:14px; font-variant-numeric:tabular-nums; }
.dsh-oq-kpi span { color:var(--dsw-alias-label-secondary); font-size:9px; }
.dsh-oq-dist { display:flex; flex-direction:column; gap:4px; }
.dsh-oq-dist-row { display:grid; grid-template-columns:minmax(0,1fr) 2fr auto; gap:6px; align-items:center; font-size:10px; }
.dsh-oq-dist-row span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-secondary); }
.dsh-oq-dist-bar { height:5px; border-radius:999px; background:var(--dsw-alias-bg-layer-2); overflow:hidden; }
.dsh-oq-dist-bar i { display:block; height:100%; border-radius:999px; background:var(--dsw-alias-brand-primary); opacity:.75; }
.dsh-oq-dist-row b { font-weight:500; color:var(--dsw-alias-label-secondary); font-variant-numeric:tabular-nums; }
.dsh-oq-recent-row { display:flex; align-items:baseline; gap:6px; min-width:0; font-size:10px; }
.dsh-oq-recent-row .dsh-oq-recent-q { flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-primary); }
.dsh-oq-recent-row .dsh-oq-recent-path { flex:0 1 auto; max-width:42%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-secondary); font-size:10px; }
.dsh-oq-recent-row .dsh-oq-recent-at { flex:0 0 auto; color:var(--dsw-alias-label-secondary); font-size:9px; }
.dsh-oq-foot { display:flex; align-items:center; justify-content:space-between; gap:8px; color:var(--dsw-alias-label-secondary); font-size:10px; flex-wrap:wrap; }
.dsh-oq-foot-warn { color:var(--dsw-alias-state-warn-primary); }
.dsh-oq-modal { position:fixed; inset:0; z-index:40; display:flex; align-items:center; justify-content:center; padding:16px; background:color-mix(in srgb, var(--dsw-alias-label-primary) 42%, transparent); backdrop-filter:blur(2px); }
.dsh-oq-sheet { width:min(420px,100%); max-height:min(76vh,560px); overflow:auto; border:1px solid var(--dsw-alias-border-secondary); border-radius:11px; background:var(--dsw-alias-bg-layer-0); box-shadow:0 18px 48px color-mix(in srgb, var(--dsw-alias-label-primary) 36%, transparent); padding:12px; display:flex; flex-direction:column; gap:8px; }
.dsh-oq-sheet-head { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.dsh-oq-sheet-head b { font-size:12px; }
.dsh-oq-sheet-close { border:none; background:transparent; color:var(--dsw-alias-label-secondary); font-size:16px; line-height:1; cursor:pointer; padding:2px 4px; }
.dsh-oq-kv { display:grid; grid-template-columns:auto minmax(0,1fr); gap:3px 10px; font-size:10px; }
.dsh-oq-kv dt { color:var(--dsw-alias-label-secondary); }
.dsh-oq-kv dd { margin:0; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-primary); font-variant-numeric:tabular-nums; }
.dsh-oq-kv dd.bad { color:var(--dsw-alias-state-error-primary); white-space:normal; }
.dsh-oq-skeleton { display:flex; flex-direction:column; gap:6px; }
.dsh-oq-skeleton i { display:block; height:34px; border-radius:7px; background:linear-gradient(90deg, var(--dsw-alias-bg-layer-1) 0%, var(--dsw-alias-bg-layer-2) 50%, var(--dsw-alias-bg-layer-1) 100%); background-size:200% 100%; animation:dsh-oq-shimmer 1.2s linear infinite; }
@keyframes dsh-oq-shimmer { from { background-position:200% 0; } to { background-position:-200% 0; } }
@media (prefers-reduced-motion: reduce) {
  .dsh-oq-skeleton i { animation:none; }
  .dsh-oq-btn, .dsh-oq-card, .dsh-oq-input { transition:none; }
}
@container (max-width: 300px) {
  .dsh-oq-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .dsh-oq-kpis { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .dsh-oq-mode { padding:5px 4px; font-size:10px; }
  .dsh-oq-build { display:none; }
}
@media (max-width: 520px) {
  .dsh-oq-root { padding:10px; gap:10px; }
  .dsh-oq-hero { flex-wrap:wrap; }
  .dsh-oq-score { margin-left:0; }
  .dsh-oq-card-actions { opacity:1; }
}
@media (hover: none) {
  .dsh-oq-card-actions { opacity:1; }
}

/* citation desk 0.7.0 */
.dsh-oq-main .dsh-oq-root { max-width:1240px; }
.dsh-oq-root { gap:10px; padding:16px 20px 18px; }
.dsh-oq-topbar { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.dsh-oq-brand { display:flex; align-items:center; gap:10px; min-width:0; }
.dsh-oq-brandmark { width:34px; height:34px; flex:0 0 auto; border-radius:10px; display:grid; place-items:center; font-family:Georgia,'Times New Roman',serif; font-size:25px; line-height:1; color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, var(--dsw-alias-bg-layer-1)); border:1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, var(--dsw-alias-border-l1)); }
.dsh-oq-brandtext { min-width:0; display:flex; flex-direction:column; gap:1px; }
.dsh-oq-eyebrow { font-size:9px; font-weight:650; letter-spacing:.18em; text-transform:uppercase; color:var(--dsw-alias-label-secondary); }
.dsh-oq-title { font-family:Georgia,'Times New Roman',serif; font-size:22px; font-weight:600; line-height:1.15; letter-spacing:-.01em; }
.dsh-oq-topactions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.dsh-oq-tabs { display:flex; gap:1px; border-bottom:1px solid var(--dsw-alias-border-l1); margin:0 0 2px; }
.dsh-oq-tab { position:relative; display:flex; align-items:baseline; gap:7px; padding:8px 11px 9px; border:0; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:12px; cursor:pointer; }
.dsh-oq-tab:hover { color:var(--dsw-alias-label-primary); }
.dsh-oq-tab.on { color:var(--dsw-alias-label-primary); font-weight:650; }
.dsh-oq-tab.on::after { content:''; position:absolute; left:7px; right:7px; bottom:-1px; height:2px; border-radius:2px; background:var(--dsw-alias-brand-primary); }
.dsh-oq-tab-index { font-size:9px; opacity:.55; font-variant-numeric:tabular-nums; }
.dsh-oq-panel { display:none; min-height:0; }
.dsh-oq-panel.is-active { display:block; }
.dsh-oq-hero-panel { position:relative; overflow:hidden; display:grid; grid-template-columns:minmax(0,1.15fr) minmax(280px,.85fr); grid-template-areas:'copy search' 'copy suggestions'; column-gap:30px; row-gap:6px; align-items:center; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; padding:20px 22px 18px; background:radial-gradient(120% 130% at 100% 0%, color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent) 0%, transparent 55%), linear-gradient(160deg, var(--dsw-alias-bg-layer-1), var(--dsw-alias-bg-layer-0)); }
.dsh-oq-kicker { margin:0; color:var(--dsw-alias-label-secondary); font-size:9px; font-weight:650; letter-spacing:.18em; text-transform:uppercase; }
.dsh-oq-display { margin:6px 0 8px; max-width:660px; font-family:Georgia,'Times New Roman',serif; font-size:30px; font-weight:600; line-height:1.18; letter-spacing:-.015em; }
.dsh-oq-lead { margin:0; max-width:720px; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:1.6; }
.dsh-oq-hero-copy { grid-area:copy; min-width:0; }
.dsh-oq-hero-search { grid-area:search; display:flex; gap:8px; max-width:none; margin-top:0; }
.dsh-oq-suggestions { grid-area:suggestions; margin-top:0; }
.dsh-oq-hero-input { flex:1; min-width:0; height:34px; padding:0 11px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-0); color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; outline:none; }
.dsh-oq-hero-input:focus { border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 60%, var(--dsw-alias-border-l1)); }
.dsh-oq-suggestions { display:flex; align-items:center; flex-wrap:wrap; gap:6px; margin-top:10px; }
.dsh-oq-overview { display:flex; flex-direction:column; gap:12px; }
.dsh-oq-grid { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:10px; }
.dsh-oq-dashboard { display:grid; grid-template-columns:1.25fr 1fr .75fr; gap:12px; align-items:stretch; }
.dsh-oq-card-panel { min-width:0; display:flex; flex-direction:column; border:1px solid var(--dsw-alias-border-l1); border-radius:11px; padding:14px 15px; background:var(--dsw-alias-bg-layer-1); }
.dsh-oq-card-panel .dsh-oq-sec, .dsh-oq-card-panel .dsh-oq-mini-label { display:none; }
.dsh-oq-card-head { display:flex; align-items:flex-start; justify-content:space-between; gap:10px; margin-bottom:10px; }
.dsh-oq-card-title { margin:2px 0 0; font-size:13px; font-weight:650; }
.dsh-oq-card-sub { margin:2px 0 0; color:var(--dsw-alias-label-secondary); font-size:10px; line-height:1.45; }
.dsh-oq-activity { display:flex; align-items:flex-end; gap:5px; height:118px; padding-top:8px; }
.dsh-oq-activity-col { flex:1; min-width:0; height:100%; display:flex; flex-direction:column; align-items:center; gap:5px; }
.dsh-oq-activity-col i { width:100%; max-width:22px; margin-top:auto; border-radius:4px 4px 2px 2px; background:linear-gradient(180deg, var(--dsw-alias-brand-primary), color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent)); }
.dsh-oq-activity-col span { color:var(--dsw-alias-label-secondary); font-size:8px; white-space:nowrap; }
.dsh-oq-divider { height:1px; margin:9px 0; background:var(--dsw-alias-border-l1); }
.dsh-oq-search-page, .dsh-oq-graph-page, .dsh-oq-diag-page { display:flex; flex-direction:column; gap:10px; }
.dsh-oq-page-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:2px 0 4px; }
.dsh-oq-page-title { margin:3px 0 2px; font-family:Georgia,'Times New Roman',serif; font-size:23px; font-weight:600; line-height:1.2; }
.dsh-oq-page-meta { display:flex; align-items:center; flex-wrap:wrap; gap:6px; }
.dsh-oq-work { display:grid; grid-template-columns:minmax(0,1fr) 300px; gap:12px; align-items:start; }
.dsh-oq-maincol { display:flex; flex-direction:column; gap:10px; min-width:0; }
.dsh-oq-side { position:sticky; top:10px; display:flex; flex-direction:column; gap:10px; min-width:0; }
.dsh-oq-graph-shell { display:grid; grid-template-columns:minmax(0,1fr) 300px; gap:12px; align-items:stretch; }
.dsh-oq-graph-card { padding:9px; display:flex; flex-direction:column; min-height:0; }
.dsh-oq-graph-toolbar .dsh-oq-btn { flex:0 0 auto; white-space:nowrap; }
.dsh-oq-graph-toolbar { display:flex; align-items:center; flex-wrap:wrap; gap:7px; margin-bottom:7px; }
.dsh-oq-graph-control { display:flex; align-items:center; gap:5px; color:var(--dsw-alias-label-secondary); font-size:10px; }
.dsh-oq-graph-search { width:160px; }
.dsh-oq-graph-select { height:26px; max-width:170px; padding:0 7px; border:1px solid var(--dsw-alias-border-l1); border-radius:7px; background:var(--dsw-alias-bg-layer-0); color:var(--dsw-alias-label-primary); font:inherit; font-size:11px; }
.dsh-oq-check { display:inline-flex; align-items:center; gap:5px; color:var(--dsw-alias-label-secondary); font-size:11px; cursor:pointer; }
.dsh-oq-check input { accent-color:var(--dsw-alias-brand-primary); }
.dsh-oq-graph-wrap { position:relative; flex:1; min-height:440px; height:min(60vh,620px); overflow:hidden; border-radius:9px; background:radial-gradient(circle at 40% 35%, color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, transparent), transparent 60%), var(--dsw-alias-bg-layer-0); }
.dsh-oq-graph-canvas { display:block; width:100%; height:100%; touch-action:none; cursor:grab; }
.dsh-oq-graph-canvas:active { cursor:grabbing; }
.dsh-oq-graph-empty { position:absolute; inset:0; margin:0; display:grid; place-items:center; color:var(--dsw-alias-label-secondary); font-size:11px; pointer-events:none; }
.dsh-oq-graph-legend { position:absolute; left:8px; right:8px; bottom:7px; display:flex; align-items:center; flex-wrap:wrap; gap:8px; padding:5px 7px; border-radius:7px; background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 86%, transparent); font-size:9px; color:var(--dsw-alias-label-secondary); }
.dsh-oq-legend-item { display:inline-flex; align-items:center; gap:4px; }
.dsh-oq-legend-item i { width:7px; height:7px; border-radius:50%; display:inline-block; }
.dsh-oq-legend-hint { margin-left:auto; opacity:.75; }
.dsh-oq-graph-side { display:flex; flex-direction:column; gap:10px; min-width:0; }
.dsh-oq-graph-detail { display:flex; flex-direction:column; gap:7px; }
.dsh-oq-graph-title { margin:2px 0 0; font-family:Georgia,'Times New Roman',serif; font-size:19px; line-height:1.25; }
.dsh-oq-neighbors { display:flex; flex-direction:column; gap:4px; }
.dsh-oq-neighbor { display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%; padding:5px 7px; border:1px solid transparent; border-radius:6px; background:var(--dsw-alias-bg-layer-0); color:var(--dsw-alias-label-primary); font:inherit; font-size:11px; text-align:left; cursor:pointer; }
.dsh-oq-neighbor:hover { border-color:var(--dsw-alias-border-l1); }
.dsh-oq-neighbor em { color:var(--dsw-alias-label-secondary); font-size:9px; font-style:normal; }
.dsh-oq-graph-loading { min-height:440px; display:grid; place-items:center; }
.dsh-oq-diag-grid { display:grid; grid-template-columns:1.25fr .75fr; gap:10px; align-items:start; }
.dsh-oq-banner { border:1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); border-radius:11px; padding:16px 18px; background:var(--dsw-alias-bg-layer-1); }
.dsh-oq-foot-keys { margin-left:auto; color:var(--dsw-alias-label-secondary); font-size:9px; opacity:.75; }
@container (max-width: 900px) {
  .dsh-oq-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .dsh-oq-dashboard { grid-template-columns:1fr 1fr; }
  .dsh-oq-hero-panel { grid-template-columns:1fr; grid-template-areas:'copy' 'search' 'suggestions'; column-gap:0; row-gap:10px; }
  .dsh-oq-hero-search { margin-top:2px; }
  .dsh-oq-dashboard > .dsh-oq-card-panel:last-child { grid-column:1 / -1; }
  .dsh-oq-work, .dsh-oq-graph-shell { grid-template-columns:minmax(0,1fr); }
  .dsh-oq-side { position:static; }
  .dsh-oq-diag-grid { grid-template-columns:1fr; }
}
@container (max-width: 560px) {
  .dsh-oq-root { padding:10px 11px 12px; }
  .dsh-oq-title { font-size:18px; }
  .dsh-oq-display { font-size:23px; }
  .dsh-oq-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .dsh-oq-dashboard { grid-template-columns:1fr; }
  .dsh-oq-dashboard > .dsh-oq-card-panel:last-child { grid-column:auto; }
  .dsh-oq-hero-search { flex-wrap:wrap; }
  .dsh-oq-hero-input { min-width:100%; }
  .dsh-oq-tab { padding:7px 8px; }
  .dsh-oq-tab-index { display:none; }
  .dsh-oq-topactions { width:100%; justify-content:flex-start; }
  .dsh-oq-graph-search { width:100%; }
  .dsh-oq-page-head { align-items:flex-start; }
}
/* connect tab + saved citation sets */
.dsh-oq-connect-page { display:flex; flex-direction:column; gap:12px; }
.dsh-oq-connect-checks { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
.dsh-oq-connect-check { display:flex; align-items:center; gap:7px; min-width:0; border:1px solid var(--dsw-alias-border-l1); border-radius:9px; padding:9px 11px; background:var(--dsw-alias-bg-layer-1); }
.dsh-oq-connect-label { color:var(--dsw-alias-label-secondary); font-size:10px; flex:1 1 auto; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.dsh-oq-connect-check b { font-weight:600; font-size:10px; color:var(--dsw-alias-label-primary); font-variant-numeric:tabular-nums; white-space:nowrap; }
.dsh-oq-connect-grid { display:grid; grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr); gap:12px; align-items:start; }
.dsh-oq-connect-side { display:flex; flex-direction:column; gap:12px; min-width:0; }
.dsh-oq-step { display:grid; grid-template-columns:34px minmax(0,1fr); gap:10px; padding:12px 0; border-top:1px solid var(--dsw-alias-border-l1); }
.dsh-oq-step:first-of-type { border-top:0; padding-top:2px; }
.dsh-oq-step-no { font-family:Georgia,'Times New Roman',serif; font-size:20px; line-height:1; color:var(--dsw-alias-brand-primary); opacity:.8; padding-top:1px; }
.dsh-oq-step-body { min-width:0; }
.dsh-oq-step-body h3 { margin:0 0 3px; font-size:13px; font-weight:650; }
.dsh-oq-step-body p { margin:0 0 8px; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:1.55; }
.dsh-oq-usage-list { display:flex; flex-direction:column; gap:6px; }
.dsh-oq-usage-card { display:flex; flex-direction:column; gap:2px; width:100%; text-align:left; padding:9px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-0); color:var(--dsw-alias-label-primary); font:inherit; cursor:pointer; transition:border-color .15s ease, background .15s ease; }
.dsh-oq-usage-card:hover { border-color:color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--dsw-alias-border-l1)); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, var(--dsw-alias-bg-layer-0)); }
.dsh-oq-usage-card b { font-size:11px; font-weight:650; }
.dsh-oq-usage-card span { color:var(--dsw-alias-label-secondary); font-size:10px; line-height:1.5; }
.dsh-oq-help-item { border-top:1px solid var(--dsw-alias-border-l1); padding:7px 0; }
.dsh-oq-help-item:first-of-type { border-top:0; }
.dsh-oq-help-item summary { cursor:pointer; font-size:11px; color:var(--dsw-alias-label-primary); }
.dsh-oq-help-item summary:hover { color:var(--dsw-alias-brand-primary); }
.dsh-oq-help-item p { margin:5px 0 0 14px; color:var(--dsw-alias-label-secondary); font-size:10px; line-height:1.55; }
.dsh-oq-collections { display:flex; flex-direction:column; gap:5px; border-top:1px solid var(--dsw-alias-border-l1); margin-top:2px; padding-top:6px; }
.dsh-oq-collections-head { display:flex; align-items:center; gap:6px; }
.dsh-oq-collections-save { display:flex; align-items:center; gap:4px; }
.dsh-oq-collections-save .dsh-oq-input { flex:1 1 auto; min-width:0; padding:4px 7px; font-size:10px; }
.dsh-oq-collections-save .dsh-oq-btn { flex:0 0 auto; padding:4px 9px; font-size:10px; }
.dsh-oq-collections-list { display:flex; flex-wrap:wrap; gap:4px; }
.dsh-oq-collection { display:inline-flex; align-items:center; border-radius:999px; border:1px solid var(--dsw-alias-border-l1); background:var(--dsw-alias-bg-layer-2); overflow:hidden; max-width:100%; }
.dsh-oq-collection .dsh-oq-collection-load { border:0; border-radius:0; background:transparent; max-width:150px; }
.dsh-oq-collection .dsh-oq-x { border:0; border-left:1px solid var(--dsw-alias-border-l1); background:transparent; color:var(--dsw-alias-label-secondary); cursor:pointer; padding:0 4px; line-height:17px; }
.dsh-oq-collection .dsh-oq-x:hover { color:var(--dsw-alias-brand-primary); }
.dsh-oq-tray-templates { flex-wrap:wrap; margin-left:0; }
@container (max-width: 900px) {
  .dsh-oq-connect-checks { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .dsh-oq-connect-grid { grid-template-columns:1fr; }
}
@container (max-width: 520px) {
  .dsh-oq-connect-checks { grid-template-columns:1fr; }
  .dsh-oq-step { grid-template-columns:26px minmax(0,1fr); gap:7px; }
}

`

    /** Mount the style sheet once; returns the disposer. */
    function insertStyles() {
      if (typeof document === 'undefined') return () => {}
      if (document.getElementById(STYLE_ID)) return () => {}
      const element = document.createElement('style')
      element.id = STYLE_ID
      element.textContent = CSS
      document.head.appendChild(element)
      return () => {
        element.remove()
      }
    }

    /**
     * One request to the Host.
     *
     * @returns the parsed reply, or `{ ok:false, offline:true }` when the route
     *   itself is unreachable (the Host may still be starting).
     */
    function callHost(method, args) {
      return fetch(RPC, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ method, args: args || {} }),
      })
        .then((response) => (response.ok ? response.json() : { ok: false, reason: `HTTP ${response.status}` }))
        .catch(() => ({ ok: false, offline: true, reason: 'Host 没有响应。' }))
    }

    /* ------------------------------------------------ persisted local stores */

    function readStoredArray(key) {
      try {
        if (typeof localStorage === 'undefined' || localStorage === null) return []
        const raw = localStorage.getItem(key)
        if (typeof raw !== 'string' || raw === '') return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
      } catch (error) {
        return []
      }
    }

    function writeStoredArray(key, value) {
      try {
        if (typeof localStorage === 'undefined' || localStorage === null) return
        localStorage.setItem(key, JSON.stringify(value))
      } catch (error) {
        // Storage may be full or disabled; the in-memory copy still works.
      }
    }

    function sanitizePreset(value) {
      if (value === null || typeof value !== 'object') return null
      const name = typeof value.name === 'string' ? value.name.trim().slice(0, 40) : ''
      if (name === '') return null
      const sources = Array.isArray(value.sources)
        ? value.sources.filter((item) => typeof item === 'string' && item !== '').slice(0, 30)
        : []
      const id = typeof value.id === 'string' && value.id !== '' ? value.id : `p-${name}`
      return { id, name, sources, at: typeof value.at === 'string' ? value.at : '' }
    }

    function sanitizeRecent(value) {
      if (value === null || typeof value !== 'object') return null
      const q = typeof value.q === 'string' ? value.q.trim().slice(0, 120) : ''
      if (q === '') return null
      const mode = ['search', 'context', 'rules', 'brief'].indexOf(value.mode) === -1 ? 'search' : value.mode
      return { q, mode, at: typeof value.at === 'string' ? value.at : '' }
    }

    let sharedPresets = readStoredArray(PRESET_KEY).map(sanitizePreset).filter((item) => item !== null).slice(0, MAX_PRESETS)
    const presetListeners = new Set()

    function readSharedPresets() {
      return sharedPresets
    }

    function writeSharedPresets(next) {
      sharedPresets = Array.isArray(next) ? next.slice(0, MAX_PRESETS) : []
      writeStoredArray(PRESET_KEY, sharedPresets)
      for (const listener of presetListeners) listener(sharedPresets)
    }

    let sharedRecent = readStoredArray(RECENT_KEY).map(sanitizeRecent).filter((item) => item !== null).slice(0, MAX_RECENT)
    const recentListeners = new Set()

    function readSharedRecent() {
      return sharedRecent
    }

    function writeSharedRecent(next) {
      sharedRecent = Array.isArray(next) ? next.slice(0, MAX_RECENT) : []
      writeStoredArray(RECENT_KEY, sharedRecent)
      for (const listener of recentListeners) listener(sharedRecent)
    }

    /**
     * A named shelf of cited snippets, kept beside the query history.
     *
     * Only the wire fields the tray prints are persisted; note bodies are never
     * copied into localStorage, so a saved shelf cannot become a second, silent
     * index of the vault.
     */
    function sanitizeCollection(value) {
      if (value === null || typeof value !== 'object') return null
      const name = typeof value.name === 'string' ? value.name.trim().slice(0, 60) : ''
      if (name === '') return null
      const items = Array.isArray(value.items)
        ? value.items
            .filter((item) => item !== null && typeof item === 'object')
            .slice(0, 40)
            .map((item) => ({
              vault: typeof item.vault === 'string' ? item.vault : '',
              vaultId: typeof item.vaultId === 'string' ? item.vaultId : '',
              path: typeof item.path === 'string' ? item.path : '',
              title: typeof item.title === 'string' ? item.title : '',
              heading: typeof item.heading === 'string' ? item.heading : '',
              score: typeof item.score === 'number' && Number.isFinite(item.score) ? item.score : 0,
              excerpt: typeof item.excerpt === 'string' ? item.excerpt.slice(0, 4000) : '',
            }))
        : []
      if (items.length === 0) return null
      const id = typeof value.id === 'string' && value.id !== '' ? value.id : 'c-' + name
      return { id, name, items, at: typeof value.at === 'string' ? value.at : '' }
    }

    let sharedCollections = readStoredArray(COLLECTION_KEY).map(sanitizeCollection).filter((item) => item !== null).slice(0, MAX_COLLECTIONS)
    const collectionListeners = new Set()

    function readSharedCollections() {
      return sharedCollections
    }

    function writeSharedCollections(next) {
      sharedCollections = Array.isArray(next) ? next.slice(0, MAX_COLLECTIONS) : []
      writeStoredArray(COLLECTION_KEY, sharedCollections)
      for (const listener of collectionListeners) listener(sharedCollections)
    }

    /* --------------------------------------------------------------- helpers */

    function hitKey(hit) {
      const value = hit === null || typeof hit !== 'object' ? {} : hit
      return [value.vaultId, value.vault, value.path, value.heading, value.title]
        .filter((part) => typeof part === 'string' && part !== '')
        .join('\u0001')
    }

    function hitTitle(hit) {
      const value = hit === null || typeof hit !== 'object' ? {} : hit
      if (typeof value.title === 'string' && value.title !== '') return value.title
      if (typeof value.path === 'string' && value.path !== '') return value.path
      return '—'
    }

    function hitWhere(hit) {
      const value = hit === null || typeof hit !== 'object' ? {} : hit
      return [value.vault, value.path].filter((part) => typeof part === 'string' && part !== '').join(' · ')
    }

    function stripExtension(path) {
      return String(path || '').replace(/\.md$/i, '')
    }

    function escapeRegExp(value) {
      return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    function highlightParts(text, query) {
      const source = String(text === null || text === undefined ? '' : text)
      const terms = String(query || '')
        .trim()
        .split(/\s+/)
        .map((item) => item.trim())
        .filter((item) => item.length >= 2)
        .sort((a, b) => b.length - a.length)
        .slice(0, 8)
      if (source === '' || terms.length === 0) return [source]
      let pattern = null
      try {
        pattern = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi')
      } catch (error) {
        return [source]
      }
      return source.split(pattern).map((part, index) => (index % 2 === 1 ? { mark: part } : part))
    }

    function wikiLink(hit) {
      const value = hit === null || typeof hit !== 'object' ? {} : hit
      const target = stripExtension(value.path || value.title)
      const label = hitTitle(value)
      const heading = typeof value.heading === 'string' ? value.heading.trim() : ''
      const clean = (part) => String(part || '').replace(/\|/g, '\\|').replace(/\]/g, '\\]').replace(/\r?\n/g, ' ')
      if (target === '') return label
      const anchor = heading === '' ? '' : `#${clean(heading)}`
      const alias = label !== '' && label !== target ? `|${clean(label)}` : ''
      return `[[${clean(target)}${anchor}${alias}]]`
    }

    function obsidianUri(hit) {
      const value = hit === null || typeof hit !== 'object' ? {} : hit
      const params = []
      if (typeof value.vault === 'string' && value.vault !== '') params.push(`vault=${encodeURIComponent(value.vault)}`)
      if (typeof value.path === 'string' && value.path !== '') params.push(`file=${encodeURIComponent(stripExtension(value.path))}`)
      return `obsidian://open?${params.join('&')}`
    }

    function citationText(hit, template, t) {
      const value = hit === null || typeof hit !== 'object' ? {} : hit
      const title = hitTitle(value)
      const heading = typeof value.heading === 'string' ? value.heading.trim() : ''
      const where = hitWhere(value) || title
      const label = heading === '' ? title : `${title} · ${heading}`
      const excerpt = typeof value.excerpt === 'string' ? value.excerpt.trim() : ''
      const body = excerpt === '' ? title : excerpt
      if (template === 'prompt') {
        return `${label}\n   ${t('cite.source')}: ${where}\n   ${body.split(/\r?\n/).join('\n   ')}`
      }
      if (template === 'plain') {
        return `${label}\n${t('cite.source')}: ${where}\n${body}`
      }
      const quoted = body.split(/\r?\n/).map((line) => `> ${line}`).join('\n')
      return `> [!quote] ${label}\n${quoted}\n>\n> — ${where}`
    }

    function trayText(hits, template, t) {
      const list = hits.map((hit, index) =>
        template === 'prompt' ? `${index + 1}. ${citationText(hit, 'prompt', t)}` : citationText(hit, template, t),
      )
      const header = `${t('cite.header')} (${hits.length})`
      if (template === 'prompt') return `${t('cite.promptIntro')}\n\n${list.join('\n\n')}`
      return `${header}\n\n${list.join(template === 'markdown' ? '\n\n---\n\n' : '\n\n')}`
    }

    function timeAgo(value, t) {
      const ms = typeof value === 'number' ? value : Date.parse(String(value || ''))
      if (!isFinite(ms)) return ''
      const diff = Math.max(0, Date.now() - ms)
      const minute = 60000
      if (diff < minute) return t('time.justNow')
      if (diff < 60 * minute) return `${Math.floor(diff / minute)} ${t('time.minutes')}`
      if (diff < 24 * 60 * minute) return `${Math.floor(diff / (60 * minute))} ${t('time.hours')}`
      return `${Math.floor(diff / (24 * 60 * minute))} ${t('time.days')}`
    }

    function fallbackCopy(value) {
      try {
        if (typeof document === 'undefined' || !document.body) return false
        const area = document.createElement('textarea')
        area.value = value
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        if (typeof area.select === 'function') area.select()
        const ok = typeof document.execCommand === 'function' && document.execCommand('copy') === true
        if (typeof area.remove === 'function') area.remove()
        return ok
      } catch (error) {
        return false
      }
    }

    function copyText(value) {
      const text = String(value === null || value === undefined ? '' : value)
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          return navigator.clipboard.writeText(text).then(
            () => true,
            () => fallbackCopy(text),
          )
        }
      } catch (error) {
        return Promise.resolve(fallbackCopy(text))
      }
      return Promise.resolve(fallbackCopy(text))
    }

    function openExternal(uri) {
      try {
        if (typeof window === 'undefined' || typeof window.open !== 'function') return false
        const opened = window.open(uri, '_blank', 'noopener,noreferrer')
        return opened !== null && opened !== undefined
      } catch (error) {
        return false
      }
    }

    /* ------------------------------------------------------------- fragments */

    const Cell = (props) =>
      h(
        'div',
        { className: `dsh-oq-cell${props.accent ? ' is-accent' : ''}` },
        h('b', null, props.value),
        h('span', null, props.label),
      )

    const Field = (props) =>
      h(
        'div',
        { className: 'dsh-oq-field' },
        h('label', { htmlFor: props.id }, props.label),
        h('input', {
          ref: props.inputRef,
          id: props.id,
          className: 'dsh-oq-input',
          type: 'text',
          value: props.value,
          placeholder: props.placeholder,
          spellCheck: false,
          autoComplete: 'off',
          disabled: props.disabled === true,
          onChange: (event) => props.onChange(String(event.target.value || '')),
          onKeyDown: (event) => {
            if (event.key === 'Enter') props.onSubmit()
          },
        }),
      )

    const Button = (props) =>
      h(
        'button',
        {
          type: 'button',
          className: `dsh-oq-btn${props.primary ? ' primary' : ''}`,
          disabled: props.disabled === true,
          onClick: props.onClick,
          title: props.title,
        },
        props.children,
      )

    const Highlight = (props) => {
      const parts = highlightParts(props.text, props.query)
      return h(
        'span',
        null,
        ...parts.map((part, index) =>
          typeof part === 'string' ? part : h('mark', { key: `mark-${index}`, className: 'dsh-oq-mark' }, part.mark),
        ),
      )
    }

    /** One search hit, rendered from the service's own field names. */
    const HitCard = (props) => {
      const hit = props.hit === null || typeof props.hit !== 'object' ? {} : props.hit
      const title = hitTitle(hit)
      const heading = typeof hit.heading === 'string' ? hit.heading.trim() : ''
      const where = hitWhere(hit)
      const excerpt = typeof hit.excerpt === 'string' ? hit.excerpt : ''
      const score = typeof hit.score === 'number' && isFinite(hit.score) ? hit.score.toFixed(2) : '—'
      const long = excerpt.length > 240 || excerpt.split(/\r?\n/).length > 6
      const copied = props.copiedKey === `hit:${props.cardKey}`
      const copyKey = `wiki:${props.cardKey}`
      const wikilinkCopied = props.copiedKey === copyKey
      return h(
        'div',
        { className: `dsh-oq-card dsh-oq-hit${props.selected ? ' is-selected' : ''}` },
        h(
          'div',
          { className: 'dsh-oq-hit-head' },
          h('h4', null, h(Highlight, { text: title, query: props.query })),
          h(
            'button',
            {
              type: 'button',
              className: `dsh-oq-select${props.selected ? ' on' : ''}`,
              'aria-pressed': props.selected ? 'true' : 'false',
              'aria-label': props.selected ? props.t('hit.deselect') : props.t('hit.select'),
              title: props.selected ? props.t('hit.deselect') : props.t('hit.select'),
              onClick: () => props.onSelect(hit),
            },
            props.selected ? '✓' : '+',
          ),
        ),
        h(
          'p',
          { className: 'dsh-oq-meta' },
          where !== '' ? h('span', null, where) : null,
          heading !== '' ? h('span', { className: 'dsh-oq-sep' }, '·') : null,
          heading !== '' ? h('span', null, heading) : null,
          h(
            'span',
            { className: 'dsh-oq-score' },
            h('span', { className: 'dsh-oq-score-bar' }, h('i', { style: { width: props.scoreWidth } })),
            h('b', null, score),
          ),
        ),
        excerpt !== '' ? h('p', { className: `dsh-oq-excerpt${long && !props.expanded ? ' is-clamped' : ''}` }, h(Highlight, { text: excerpt, query: props.query })) : null,
        long
          ? h(
              'button',
              { type: 'button', className: 'dsh-oq-linkbtn', onClick: () => props.onExpand(props.cardKey) },
              props.expanded ? props.t('hit.collapse') : props.t('hit.expand'),
            )
          : null,
        h(
          'div',
          { className: 'dsh-oq-card-actions' },
          h('button', { type: 'button', className: 'dsh-oq-mini', onClick: () => props.onCopy(hit) }, copied ? props.t('copied') : props.t('hit.copy')),
          h('button', { type: 'button', className: 'dsh-oq-mini', onClick: () => props.onWikilink(hit) }, wikilinkCopied ? props.t('copied') : props.t('hit.wikilink')),
          h('button', { type: 'button', className: 'dsh-oq-mini', onClick: () => props.onOpen(hit) }, props.t('hit.open')),
          typeof hit.updated === 'string' && hit.updated !== '' ? h('span', { className: 'dsh-oq-updated' }, timeAgo(hit.updated, props.t)) : null,
        ),
      )
    }

    /** One extracted rule, with its priority badge. */
    const RuleCard = (props) => {
      const rule = props.rule === null || typeof props.rule !== 'object' ? {} : props.rule
      const priority = typeof rule.priority === 'string' ? rule.priority : ''
      return h(
        'div',
        { className: 'dsh-oq-card' },
        h(
          'p',
          { className: 'dsh-oq-meta' },
          priority !== '' ? h('span', { className: `dsh-oq-badge ${priority}` }, priority) : null,
          typeof rule.id === 'string' ? rule.id : '',
        ),
        h('p', { className: 'dsh-oq-excerpt' }, typeof rule.text === 'string' ? rule.text : ''),
        typeof rule.path === 'string' && rule.path !== ''
          ? h('p', { className: 'dsh-oq-meta' }, [rule.vault, rule.path].filter((part) => typeof part === 'string' && part !== '').join(' · '))
          : null,
      )
    }

    const GRAPH_PALETTE = ['#8b6fef', '#4ea1d9', '#e0a458', '#58b38a', '#d9779a', '#7f8ea8']

    /**
     * The note constellation.
     *
     * A deliberately small canvas force layout: the graph is metadata, not a
     * map to navigate forever, so it warms up for a bounded 70 ms and then
     * settles. Drag, pan, wheel zoom and double-click-to-open are enough to make
     * it feel alive without a physics dependency. The fake DOM used by the
     * probe has no canvas context; in that case the component renders the
     * legend and does nothing, which keeps the probe honest.
     */
    const GraphView = (props) => {
      const canvasRef = React.useRef(null)
      const wrapRef = React.useRef(null)
      const simRef = React.useRef(null)
      const viewRef = React.useRef({ x: 0, y: 0, k: 1 })
      const dragRef = React.useRef(null)
      const drawRef = React.useRef(null)
      const fitRef = React.useRef(null)
      const hoverRef = React.useRef('')
      const selectedIdRef = React.useRef(props.selectedId || '')
      const selectedRef = React.useRef(props.selectedId || '')
      const queryRef = React.useRef(props.query || '')
      const showLabelsRef = React.useRef(props.showLabels !== false)
      const graph = props.graph && Array.isArray(props.graph.nodes) ? props.graph : { nodes: [], links: [], vaults: [] }
      const t = props.t

      React.useEffect(() => {
        selectedRef.current = props.selectedId || ''
        if (drawRef.current) drawRef.current()
      }, [props.selectedId])

      React.useEffect(() => {
        queryRef.current = props.query || ''
        if (drawRef.current) drawRef.current()
      }, [props.query])

      React.useEffect(() => {
        showLabelsRef.current = props.showLabels !== false
        if (drawRef.current) drawRef.current()
      }, [props.showLabels])

      React.useEffect(() => {
        if (typeof props.fitSignal === 'number' && props.fitSignal > 0 && fitRef.current) fitRef.current()
      }, [props.fitSignal])

      React.useEffect(() => {
        const canvas = canvasRef.current
        const wrap = wrapRef.current
        if (!canvas || typeof canvas.getContext !== 'function') return () => {}
        const ctx = canvas.getContext('2d')
        if (!ctx) return () => {}
        const width = Math.max(280, wrap && wrap.clientWidth ? wrap.clientWidth : 720)
        const height = Math.max(320, wrap && wrap.clientHeight ? wrap.clientHeight : 520)
        const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1)
        canvas.width = Math.floor(width * dpr)
        canvas.height = Math.floor(height * dpr)
        canvas.style.width = `${width}px`
        canvas.style.height = `${height}px`
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

        const vaultIndex = new Map()
        const vaults = Array.isArray(props.graph && props.graph.vaults) ? props.graph.vaults : []
        vaults.forEach((vault, index) => vaultIndex.set(String(vault.id || ''), index))
        const nodes = graph.nodes.map((node, index) => {
          const angle = index * 2.399963229728653
          const radius = 18 + Math.sqrt((index + 1) / Math.max(1, graph.nodes.length)) * Math.min(width, height) * 0.42
          return {
            ...node,
            x: width / 2 + Math.cos(angle) * radius,
            y: height / 2 + Math.sin(angle) * radius,
            vx: 0,
            vy: 0,
            r: 3.6 + Math.sqrt(Math.max(0, Number(node.degree) || 0)) * 1.15,
            color: node.unresolved ? '#7d6b8f' : GRAPH_PALETTE[(vaultIndex.get(String(node.vaultId || '')) || 0) % GRAPH_PALETTE.length],
          }
        })
        const indexById = new Map(nodes.map((node, index) => [node.id, index]))
        const links = graph.links
          .map((link) => ({ s: indexById.get(link.source), t: indexById.get(link.target), kind: link.kind }))
          .filter((link) => link.s !== undefined && link.t !== undefined)
        simRef.current = { nodes, links, width, height }
        viewRef.current = { x: 0, y: 0, k: 1 }

        const step = () => {
          const count = nodes.length
          for (const node of nodes) {
            node.fx = 0
            node.fy = 0
          }
          for (let i = 0; i < count; i += 1) {
            const a = nodes[i]
            for (let j = i + 1; j < count; j += 1) {
              const b = nodes[j]
              let dx = a.x - b.x
              let dy = a.y - b.y
              if (dx === 0) dx = 0.01
              if (dy === 0) dy = 0.01
              const distance2 = dx * dx + dy * dy
              if (distance2 > 90000) continue
              const force = 900 / Math.max(120, distance2)
              const ux = dx / Math.sqrt(distance2)
              const uy = dy / Math.sqrt(distance2)
              a.fx += ux * force
              a.fy += uy * force
              b.fx -= ux * force
              b.fy -= uy * force
            }
          }
          for (const link of links) {
            const a = nodes[link.s]
            const b = nodes[link.t]
            const dx = b.x - a.x
            const dy = b.y - a.y
            const distance = Math.max(1, Math.sqrt(dx * dx + dy * dy))
            const force = (distance - 112) * 0.011
            const ux = dx / distance
            const uy = dy / distance
            a.fx += ux * force
            a.fy += uy * force
            b.fx -= ux * force
            b.fy -= uy * force
          }
          for (const node of nodes) {
            node.fx += (width / 2 - node.x) * 0.0016
            node.fy += (height / 2 - node.y) * 0.0016
            node.vx = (node.vx + node.fx) * 0.82
            node.vy = (node.vy + node.fy) * 0.82
            const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy)
            if (speed > 14) {
              node.vx = (node.vx / speed) * 14
              node.vy = (node.vy / speed) * 14
            }
            node.x += node.vx
            node.y += node.vy
          }
        }

        const layout = (budget) => {
          const start = Date.now()
          let guard = 0
          while (Date.now() - start < budget && guard < 260) {
            step()
            guard += 1
          }
        }
        layout(70)

        const draw = () => {
          const sim = simRef.current
          if (!sim) return
          const view = viewRef.current
          ctx.clearRect(0, 0, width, height)
          ctx.save()
          ctx.translate(view.x, view.y)
          ctx.scale(view.k, view.k)
          const labelColor = (() => {
            try {
              return getComputedStyle(canvas).color || 'rgba(226,226,238,0.9)'
            } catch (error) {
              return 'rgba(226,226,238,0.9)'
            }
          })()
          ctx.lineWidth = 0.7 / view.k
          for (const link of sim.links) {
            const a = sim.nodes[link.s]
            const b = sim.nodes[link.t]
            const touched = selectedRef.current === a.id || selectedRef.current === b.id
            ctx.strokeStyle = touched ? 'rgba(224,164,88,0.62)' : 'rgba(142,132,176,0.22)'
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
          const query = String(queryRef.current || '').trim().toLowerCase()
          const matches = (node) =>
            query === '' ||
            String(node.label || '').toLowerCase().includes(query) ||
            String(node.path || '').toLowerCase().includes(query) ||
            (Array.isArray(node.tags) && node.tags.some((tag) => String(tag).toLowerCase().includes(query)))
          for (const node of sim.nodes) {
            const selected = selectedRef.current === node.id
            const hovered = hoverRef.current === node.id
            const matched = matches(node)
            ctx.globalAlpha = query !== '' && !matched ? 0.16 : 1
            ctx.beginPath()
            ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2)
            if (node.unresolved) {
              ctx.fillStyle = 'rgba(125,107,143,0.18)'
              ctx.fill()
              ctx.setLineDash([2, 2])
              ctx.strokeStyle = '#9b8bb0'
              ctx.stroke()
              ctx.setLineDash([])
            } else {
              ctx.fillStyle = node.color
              ctx.fill()
            }
            if (selected || hovered) {
              ctx.strokeStyle = selected ? '#f0b35e' : 'rgba(255,255,255,0.8)'
              ctx.lineWidth = selected ? 2 : 1.2
              ctx.stroke()
              ctx.lineWidth = 0.7 / view.k
            }
          }
          ctx.globalAlpha = 1
          const ranked = sim.nodes
            .slice()
            .sort((a, b) => (Number(b.degree) || 0) - (Number(a.degree) || 0))
            .slice(0, query === '' ? 26 : 70)
          ctx.font = `${Math.max(9, 10 / view.k)}px ui-sans-serif, system-ui, sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'top'
          ctx.fillStyle = labelColor
          const placed = []
          for (const node of ranked) {
            if (!matches(node)) continue
            const forced = selectedRef.current === node.id || hoverRef.current === node.id || query !== ''
            if (!forced && !showLabelsRef.current) continue
            if (!(forced || view.k >= 1.55 || (Number(node.degree) || 0) >= 14)) continue
            const label = String(node.label || '').slice(0, 38)
            const textWidth = ctx.measureText(label).width
            const box = { x: node.x - textWidth / 2 - 2, y: node.y + node.r + 3, w: textWidth + 4, h: 13 }
            if (!forced && placed.some((other) => box.x < other.x + other.w && box.x + box.w > other.x && box.y < other.y + other.h && box.y + box.h > other.y)) continue
            placed.push(box)
            ctx.globalAlpha = selectedRef.current === node.id ? 1 : 0.72
            ctx.fillText(label, node.x, node.y + node.r + 4)
          }
          ctx.restore()
          ctx.globalAlpha = 1
        }
        drawRef.current = draw
        draw()

        fitRef.current = () => {
          if (nodes.length === 0) return
          let minX = Infinity
          let minY = Infinity
          let maxX = -Infinity
          let maxY = -Infinity
          for (const node of nodes) {
            minX = Math.min(minX, node.x - node.r)
            minY = Math.min(minY, node.y - node.r)
            maxX = Math.max(maxX, node.x + node.r)
            maxY = Math.max(maxY, node.y + node.r)
          }
          const spanX = Math.max(1, maxX - minX)
          const spanY = Math.max(1, maxY - minY)
          const scale = Math.max(0.25, Math.min(2.2, Math.min((width - 80) / spanX, (height - 80) / spanY)))
          viewRef.current = {
            x: width / 2 - ((minX + maxX) / 2) * scale,
            y: height / 2 - ((minY + maxY) / 2) * scale,
            k: scale,
          }
          draw()
        }
        fitRef.current()
        return () => {
          drawRef.current = null
          fitRef.current = null
          simRef.current = null
        }
      }, [props.graph, props.epoch])

      React.useEffect(() => {
        selectedIdRef.current = props.selectedId || ''
      }, [props.selectedId])

      const pick = (event) => {
        const canvas = canvasRef.current
        const sim = simRef.current
        if (!canvas || !sim || typeof canvas.getBoundingClientRect !== 'function') return null
        const rect = canvas.getBoundingClientRect()
        const view = viewRef.current
        const x = ((event.clientX - rect.left) - view.x) / view.k
        const y = ((event.clientY - rect.top) - view.y) / view.k
        let best = null
        let bestDistance = Infinity
        for (const node of sim.nodes) {
          const distance = Math.sqrt((node.x - x) ** 2 + (node.y - y) ** 2)
          if (distance <= node.r + 8 / view.k && distance < bestDistance) {
            best = node
            bestDistance = distance
          }
        }
        return best
      }

      const onPointerDown = (event) => {
        const node = pick(event)
        const canvas = canvasRef.current
        if (node) {
          selectedIdRef.current = node.id
          dragRef.current = { kind: 'node', id: node.id, px: event.clientX, py: event.clientY }
          props.onSelect(node.id)
        } else {
          const view = viewRef.current
          dragRef.current = { kind: 'pan', px: event.clientX, py: event.clientY, ox: view.x, oy: view.y }
        }
        if (canvas && typeof canvas.setPointerCapture === 'function' && typeof event.pointerId === 'number') {
          try {
            canvas.setPointerCapture(event.pointerId)
          } catch (error) {
            /* older engines: dragging still works without capture */
          }
        }
      }

      const onPointerMove = (event) => {
        const sim = simRef.current
        if (!sim) return
        const drag = dragRef.current
        if (!drag) {
          const node = pick(event)
          const next = node ? node.id : ''
          if (next !== hoverRef.current) {
            hoverRef.current = next
            if (drawRef.current) drawRef.current()
          }
          return
        }
        const view = viewRef.current
        if (drag.kind === 'pan') {
          view.x = drag.ox + (event.clientX - drag.px)
          view.y = drag.oy + (event.clientY - drag.py)
        } else {
          const node = sim.nodes.find((item) => item.id === drag.id)
          if (node) {
            node.x += (event.clientX - drag.px) / view.k
            node.y += (event.clientY - drag.py) / view.k
            drag.px = event.clientX
            drag.py = event.clientY
          }
        }
        if (drawRef.current) drawRef.current()
      }

      const onPointerUp = () => {
        dragRef.current = null
      }

      const onWheel = (event) => {
        const sim = simRef.current
        const canvas = canvasRef.current
        if (!sim || !canvas || typeof canvas.getBoundingClientRect !== 'function') return
        if (typeof event.preventDefault === 'function') event.preventDefault()
        const rect = canvas.getBoundingClientRect()
        const view = viewRef.current
        const mx = event.clientX - rect.left
        const my = event.clientY - rect.top
        const next = Math.max(0.3, Math.min(3, view.k * (event.deltaY < 0 ? 1.12 : 0.89)))
        view.x = mx - ((mx - view.x) / view.k) * next
        view.y = my - ((my - view.y) / view.k) * next
        view.k = next
        if (drawRef.current) drawRef.current()
      }

      const onDoubleClick = (event) => {
        const nodes = props.graph && Array.isArray(props.graph.nodes) ? props.graph.nodes : []
        const node = pick(event) || nodes.find((item) => item && item.id === selectedIdRef.current) || null
        if (node && typeof props.onOpen === 'function') props.onOpen(node)
      }

      return h(
        'div',
        { className: 'dsh-oq-graph-wrap', ref: wrapRef },
        h('canvas', {
          ref: canvasRef,
          className: 'dsh-oq-graph-canvas',
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerLeave: onPointerUp,
          onWheel,
          onDoubleClick,
          role: 'img',
          'aria-label': t('graph.canvasLabel'),
        }),
        graph.nodes.length === 0
          ? h('p', { className: 'dsh-oq-graph-empty' }, t('graph.empty'))
          : null,
        h(
          'div',
          { className: 'dsh-oq-graph-legend' },
          ...(Array.isArray(graph.vaults) ? graph.vaults : []).map((vault, index) =>
            h(
              'span',
              { key: `legend-${index}`, className: 'dsh-oq-legend-item', title: vault.name },
              h('i', { style: { background: GRAPH_PALETTE[index % GRAPH_PALETTE.length] } }),
              String(vault.name || ''),
            ),
          ),
          h('span', { className: 'dsh-oq-legend-hint' }, t('graph.hint')),
        ),
      )
    }

    /**
     * The tab body.
     *
     * Self-contained on purpose: it owns its own state and its own polling, and
     * needs nothing from the tab machinery beyond being mounted. That keeps the
     * `sidebar.right.pane.tab` registration free of an `inject` face — one fewer
     * contract to keep in step with the Host.
     */
    function KnowledgePanel(props) {
      // Re-render on a language switch: the translator reads the module-level
      // bridge, so without a subscription a mounted panel would keep the strings
      // it rendered with until something else happened to repaint it.
      const [, setLocaleRevision] = React.useState(0)
      const t = translate
      React.useEffect(() => {
        const listener = () => setLocaleRevision((value) => value + 1)
        localeListeners.add(listener)
        return () => {
          localeListeners.delete(listener)
        }
      }, [])

      const [tab, setTab] = React.useState('overview')
      const [heroQuery, setHeroQuery] = React.useState('')
      const [mode, setMode] = React.useState('search')
      const [query, setQuery] = React.useState('')
      const [topic, setTopic] = React.useState('')
      const [stack, setStack] = React.useState('typescript, react')
      const [limit, setLimit] = React.useState('8')
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')
      const [status, setStatus] = React.useState(null)
      const [hits, setHits] = React.useState(null)
      const [context, setContext] = React.useState(null)
      const [budget, setBudget] = React.useState('4000')
      const [rules, setRules] = React.useState(null)
      const [brief, setBrief] = React.useState(null)
      const [config, setConfig] = React.useState(null)
      const [searchInfo, setSearchInfo] = React.useState(null)
      const [rulesInfo, setRulesInfo] = React.useState(null)
      const [notice, setNotice] = React.useState('')
      const [selected, setSelected] = React.useState([])
      const [template, setTemplate] = React.useState('markdown')
      const [copiedKey, setCopiedKey] = React.useState('')
      const [expanded, setExpanded] = React.useState({})
      const [sort, setSort] = React.useState('score')
      const [diagOpen, setDiagOpen] = React.useState(false)
      const [graph, setGraph] = React.useState(null)
      const [graphBusy, setGraphBusy] = React.useState(false)
      const [graphError, setGraphError] = React.useState('')
      const [graphVault, setGraphVault] = React.useState('')
      const [graphQuery, setGraphQuery] = React.useState('')
      const [graphUnresolved, setGraphUnresolved] = React.useState(false)
      const [graphLabels, setGraphLabels] = React.useState(true)
      const [graphSelectedId, setGraphSelectedId] = React.useState('')
      const [graphEpoch, setGraphEpoch] = React.useState(0)
      const [graphFit, setGraphFit] = React.useState(0)
      const [presets, setPresets] = React.useState(readSharedPresets())
      const [recent, setRecent] = React.useState(readSharedRecent())
      const [collections, setCollections] = React.useState(readSharedCollections())
      const [collectionName, setCollectionName] = React.useState('')
      const [presetName, setPresetName] = React.useState('')
      const [presetSaving, setPresetSaving] = React.useState(false)
      /**
       * Which vaults (or `vault/folder` folders) the next query is limited to.
       *
       * The service has always accepted `sources` on search/context/rules/brief —
       * and the Host half forwards it — but the first cut of this panel never
       * exposed it, so a machine with several registered vaults could only ever
       * query all of them at once. The value lives in the module-level store so
       * the central panel and the sidebar tab agree on one scope.
       */
      const [sources, setSourcesState] = React.useState(readSharedSources())
      const [imported, setImportedState] = React.useState(readSharedImported())
      const [picker, setPickerState] = React.useState(readPicker())
      const [picking, setPicking] = React.useState(false)
      const [pickNote, setPickNote] = React.useState('')
      const [scopeText, setScopeText] = React.useState('')
      /**
       * The typed-path field is the escape hatch, not the front door.
       *
       * It stayed open in the first cut and made the whole scope area read as
       * "type a path here" — which is exactly the shape the picker was added to
       * replace. Collapsed by default, and it opens on its own when the Host has
       * no chooser to offer.
       */
      const [manualOpen, setManualOpen] = React.useState(false)
      const setSources = (next) => {
        setSourcesState(next)
        writeSharedSources(next)
      }
      /**
       * Import a folder: remember it, but leave the scope alone.
       *
       * This is the "已导入但未引用" state the picker exists for. Adding several
       * directories and then choosing which ones a query actually reads is the
       * whole workflow; making import imply scoping would force the user to undo
       * it every time.
       */
      const importSource = (source) => {
        const next = imported.slice()
        if (next.indexOf(source) === -1) next.push(source)
        setImportedState(next)
        writeSharedImported(next)
        return next
      }
      const forgetSource = (source) => {
        const nextImported = imported.filter((item) => item !== source)
        setImportedState(nextImported)
        writeSharedImported(nextImported)
        if (sources.indexOf(source) !== -1) setSources(sources.filter((item) => item !== source))
      }
      const toggleSource = (source) => {
        const at = sources.indexOf(source)
        if (at === -1) setSources(sources.concat([source]))
        else setSources(sources.filter((item) => item !== source))
      }
      React.useEffect(() => {
        const listener = (value) => setSourcesState(value)
        scopeListeners.add(listener)
        return () => {
          scopeListeners.delete(listener)
        }
      }, [])
      React.useEffect(() => {
        const listener = (value) => setImportedState(value)
        importedListeners.add(listener)
        return () => {
          importedListeners.delete(listener)
        }
      }, [])
      React.useEffect(() => {
        const listener = (value) => setPickerState(value)
        pickerListeners.add(listener)
        return () => {
          pickerListeners.delete(listener)
        }
      }, [])
      React.useEffect(() => {
        const listener = (value) => setPresets(value)
        presetListeners.add(listener)
        return () => {
          presetListeners.delete(listener)
        }
      }, [])
      React.useEffect(() => {
        const listener = (value) => setRecent(value)
        recentListeners.add(listener)
        return () => {
          recentListeners.delete(listener)
        }
      }, [])
      React.useEffect(() => {
        const listener = (value) => setCollections(value)
        collectionListeners.add(listener)
        return () => {
          collectionListeners.delete(listener)
        }
      }, [])
      const alive = React.useRef(true)
      const queryInputRef = React.useRef(null)
      const heroInputRef = React.useRef(null)
      const runSeq = React.useRef(0)
      const statusSeq = React.useRef(0)
      const busyRef = React.useRef('')
      const configAsked = React.useRef(false)
      const copyTimer = React.useRef(null)
      const graphLoading = React.useRef(false)
      const graphAsked = React.useRef(false)

      React.useEffect(() => {
        alive.current = true
        return () => {
          alive.current = false
        }
      }, [])

      React.useEffect(
        () => () => {
          if (copyTimer.current !== null) {
            clearTimeout(copyTimer.current)
            copyTimer.current = null
          }
        },
        [],
      )

      const setBusyState = (value) => {
        busyRef.current = value
        setBusy(value)
      }

      const refresh = React.useCallback(() => {
        const seq = ++statusSeq.current
        const marking = busyRef.current === ''
        if (marking) setBusyState('status')
        return callHost('status', {}).then((reply) => {
          if (!alive.current || seq !== statusSeq.current) return
          setStatus(reply !== null && typeof reply === 'object' ? reply : { ok: false, reason: 'Host 没有响应。' })
          const result = reply !== null && typeof reply === 'object' ? reply.result : null
          // The live Host returns the connection in a separate config call; the
          // probe (and older Host builds) can attach it to the status reply. Read
          // both shapes so diagnostics never silently loses the endpoint.
          const embedded = reply !== null && typeof reply === 'object' && reply.config !== null && typeof reply.config === 'object' ? reply.config : null
          const sources = [embedded, result]
          const next = {}
          for (const source of sources) {
            if (source === null || typeof source !== 'object') continue
            if (typeof source.url === 'string') next.url = source.url
            if (typeof source.hasToken === 'boolean') next.hasToken = source.hasToken
            if (typeof source.tokenPath === 'string') next.tokenPath = source.tokenPath
          }
          if (Object.keys(next).length > 0) {
            setConfig((current) => Object.assign({}, current || {}, next))
          }
          if (!configAsked.current) {
            configAsked.current = true
            callHost('config', {}).then((configReply) => {
              if (!alive.current) return
              if (configReply && configReply.ok === true && configReply.result && typeof configReply.result === 'object') {
                setConfig(configReply.result)
              }
            })
          }
          if (marking) setBusyState('')
        })
      }, [])

      React.useEffect(() => {
        refresh()
        // The service is a local app that can start or stop at any moment; a slow
        // poll keeps the badge honest without asking the user to press anything.
        const timer = setInterval(() => {
          if (!alive.current) return
          if (typeof document !== 'undefined' && document.hidden === true) return
          refresh()
        }, STATUS_POLL_MS)
        return () => clearInterval(timer)
      }, [refresh])

      const loadGraph = (force, vaultOverride, unresolvedOverride) => {
        if (graphLoading.current) return
        graphLoading.current = true
        setGraphBusy(true)
        setGraphError('')
        const vault = typeof vaultOverride === 'string' ? vaultOverride : graphVault
        const unresolved = typeof unresolvedOverride === 'boolean' ? unresolvedOverride : graphUnresolved
        callHost('graph', {
          limit: 900,
          includeUnresolved: unresolved,
          ...(vault === '' ? {} : { vault }),
          ...(force === true ? { force: true } : {}),
        }).then((reply) => {
          if (!alive.current) return
          if (reply && reply.ok === true) {
            setGraph(reply)
            if (graphSelectedId !== '') {
              const exists = Array.isArray(reply.nodes) && reply.nodes.some((node) => node.id === graphSelectedId)
              if (!exists) setGraphSelectedId('')
            }
          } else {
            setGraphError((reply && reply.reason) || t('graph.failed'))
          }
        }).then(() => {
          graphLoading.current = false
          if (alive.current) setGraphBusy(false)
        })
      }

      React.useEffect(() => {
        if (tab !== 'graph') return
        if (graphAsked.current) return
        if (!status || status.ok !== true) return
        graphAsked.current = true
        loadGraph(false)
      }, [tab, status, graph])

      const rememberQuery = (modeValue, queryValue) => {
        const text = String(queryValue || '').trim()
        if (text === '' || modeValue === 'ledger') return
        const entry = { q: text.slice(0, 120), mode: modeValue, at: new Date().toISOString() }
        const next = [entry]
          .concat(sharedRecent.filter((item) => !(item.q === entry.q && item.mode === entry.mode)))
          .slice(0, MAX_RECENT)
        writeSharedRecent(next)
        setRecent(next)
      }

      const flashCopied = (key) => {
        setCopiedKey(key)
        if (copyTimer.current !== null) clearTimeout(copyTimer.current)
        copyTimer.current = setTimeout(() => {
          copyTimer.current = null
          if (alive.current) setCopiedKey('')
        }, COPY_RESET_MS)
      }

      const copyTo = (key, text) => {
        copyText(text).then((ok) => {
          if (!alive.current) return
          if (!ok) {
            setNotice(t('copy.failed'))
            return
          }
          setNotice('')
          flashCopied(key)
        })
      }

      const copyHit = (hit) => copyTo(`hit:${hitKey(hit)}`, citationText(hit, 'markdown', t))
      const copyWikilink = (hit) => copyTo(`wiki:${hitKey(hit)}`, wikiLink(hit))
      const openHit = (hit) => {
        if (openExternal(obsidianUri(hit))) setNotice('')
        else setNotice(t('error.openFailed'))
      }
      const toggleExpanded = (key) => {
        setExpanded((current) => {
          const next = Object.assign({}, current)
          if (next[key]) delete next[key]
          else next[key] = true
          return next
        })
      }
      const toggleSelect = (hit) => {
        const key = hitKey(hit)
        setSelected((current) => {
          const at = current.findIndex((item) => hitKey(item) === key)
          if (at === -1) return current.concat([hit])
          return current.slice(0, at).concat(current.slice(at + 1))
        })
      }
      const removeSelected = (hit) => {
        const key = hitKey(hit)
        setSelected((current) => current.filter((item) => hitKey(item) !== key))
      }
      const clearSelection = () => setSelected([])
      const copyTray = () => {
        if (selected.length === 0) return
        copyTo('tray', trayText(selected, template, t))
      }

      const saveCollection = () => {
        if (selected.length === 0) return
        const fallback = t('collections.defaultName').replace('{n}', String(collections.length + 1))
        const name = (collectionName.trim() || fallback).slice(0, 60)
        const next = [
          { id: 'c-' + Date.now().toString(36), name, items: selected.slice(), at: new Date().toISOString() },
        ].concat(collections.filter((item) => item.name !== name)).slice(0, MAX_COLLECTIONS)
        writeSharedCollections(next)
        setCollectionName('')
        setNotice(t('collections.saved').replace('{name}', name))
      }
      const loadCollection = (collection) => {
        if (!collection || !Array.isArray(collection.items)) return
        setSelected(collection.items)
        setTab('search')
        setNotice(t('collections.loaded').replace('{name}', collection.name))
      }
      const removeCollection = (id) => {
        writeSharedCollections(collections.filter((item) => item.id !== id))
        setNotice(t('collections.removed'))
      }
      const copyCollection = (collection) => {
        if (!collection || !Array.isArray(collection.items)) return
        copyTo('collection:' + collection.id, trayText(collection.items, template, t))
      }
      const clearResults = () => {
        runSeq.current += 1
        setBusyState('')
        setHits(null)
        setRules(null)
        setContext(null)
        setBrief(null)
        setSearchInfo(null)
        setRulesInfo(null)
        setError('')
      }

      const run = (overrides) => {
        const activeMode = overrides && typeof overrides.mode === 'string' ? overrides.mode : mode
        const activeQuery = overrides && typeof overrides.query === 'string' ? overrides.query : query
        const activeStack = overrides && typeof overrides.stack === 'string' ? overrides.stack : stack
        const numericLimit = Math.max(1, Math.min(50, Number.parseInt(limit, 10) || 8))
        // `undefined` (not `[]`) when nothing is picked: the Host treats an empty
        // list as "no filter" anyway, but sending nothing keeps the request shape
        // identical to what the MCP tools send for an unscoped query.
        const scope = sources.length > 0 ? sources : undefined
        setError('')
        setNotice('')
        if (activeMode === 'ledger') return
        if ((activeMode === 'search' || activeMode === 'context') && activeQuery.trim() === '') {
          setError(t('error.needQuery'))
          return
        }
        const stackList = activeStack
          .split(',')
          .map((item) => item.trim())
          .filter((item) => item !== '')
        if (activeMode === 'brief' && stackList.length === 0) {
          setError(t('error.needStack'))
          return
        }
        const seq = ++runSeq.current
        const stale = () => !alive.current || seq !== runSeq.current
        setBusyState('run')
        if (activeMode === 'search') {
          callHost('search', { query: activeQuery, limit: numericLimit, sources: scope }).then((reply) => {
            if (stale()) return
            setBusyState('')
            if (!reply || reply.ok !== true) {
              setError(String((reply && reply.reason) || t('error.queryFailed')))
              return
            }
            const result = reply.result !== null && typeof reply.result === 'object' ? reply.result : {}
            const nextHits = Array.isArray(result.hits) ? result.hits : []
            setHits(nextHits)
            setSearchInfo({
              total: typeof result.total === 'number' ? result.total : nextHits.length,
              tookMs: typeof result.tookMs === 'number' ? result.tookMs : null,
              warnings: Array.isArray(result.warnings) ? result.warnings : [],
            })
            setRules(null)
            setRulesInfo(null)
            setContext(null)
            setBrief(null)
            rememberQuery('search', activeQuery)
          })
          return
        }
        if (activeMode === 'context') {
          callHost('context', {
            query: activeQuery,
            limit: numericLimit,
            budget: Math.max(200, Math.min(20000, Number.parseInt(budget, 10) || 4000)),
            sources: scope,
          }).then((reply) => {
            if (stale()) return
            setBusyState('')
            if (!reply || reply.ok !== true) {
              setError(String((reply && reply.reason) || t('error.buildFailed')))
              return
            }
            setContext(reply.result)
            setHits(null)
            setSearchInfo(null)
            setRules(null)
            setRulesInfo(null)
            setBrief(null)
            rememberQuery('context', activeQuery)
          })
          return
        }
        if (activeMode === 'rules') {
          callHost('rules', { query: activeQuery, topic, limit: numericLimit * 4, sources: scope }).then((reply) => {
            if (stale()) return
            setBusyState('')
            if (!reply || reply.ok !== true) {
              setError(String((reply && reply.reason) || t('error.queryFailed')))
              return
            }
            const result = reply.result !== null && typeof reply.result === 'object' ? reply.result : {}
            setRules(Array.isArray(result.rules) ? result.rules : [])
            setRulesInfo({
              total: typeof result.total === 'number' ? result.total : 0,
              tookMs: typeof result.tookMs === 'number' ? result.tookMs : null,
              warnings: Array.isArray(result.warnings) ? result.warnings : [],
            })
            setHits(null)
            setSearchInfo(null)
            setContext(null)
            setBrief(null)
            rememberQuery('rules', activeQuery)
          })
          return
        }
        callHost('brief', { stack: stackList, budget: 4000, limit: 24, sources: scope }).then((reply) => {
          if (stale()) return
          setBusyState('')
          if (!reply || reply.ok !== true) {
            setError(String((reply && reply.reason) || t('error.buildFailed')))
            return
          }
          setBrief(reply.result)
          setHits(null)
          setSearchInfo(null)
          setRules(null)
          setRulesInfo(null)
          setContext(null)
          rememberQuery('brief', activeStack)
        })
      }

      const applyPreset = (preset) => {
        const nextImported = imported.slice()
        const nextSources = sources.slice()
        for (const source of preset.sources) {
          if (nextImported.indexOf(source) === -1) nextImported.push(source)
          if (nextSources.indexOf(source) === -1) nextSources.push(source)
        }
        setImportedState(nextImported)
        writeSharedImported(nextImported)
        setSources(nextSources)
        setPickNote('')
      }
      const savePreset = () => {
        const name = presetName.trim()
        if (name === '') {
          setPresetSaving(true)
          return
        }
        const entry = {
          id: `p-${Date.now().toString(36)}`,
          name: name.slice(0, 40),
          sources: sources.slice(),
          at: new Date().toISOString(),
        }
        const next = [entry].concat(presets.filter((item) => item.name !== entry.name)).slice(0, MAX_PRESETS)
        writeSharedPresets(next)
        setPresets(next)
        setPresetName('')
        setPresetSaving(false)
      }
      const removePreset = (id) => {
        const next = presets.filter((item) => item.id !== id)
        writeSharedPresets(next)
        setPresets(next)
      }
      const clearRecent = () => {
        writeSharedRecent([])
        setRecent([])
      }
      const runRecent = (entry) => {
        setMode(entry.mode)
        if (entry.mode === 'brief') {
          setStack(entry.q)
          run({ mode: 'brief', stack: entry.q })
          return
        }
        setQuery(entry.q)
        run({ mode: entry.mode, query: entry.q })
      }
      const runNote = (note) => {
        const q = String((note && (note.title || note.path)) || '').trim()
        if (q === '') return
        setMode('search')
        setQuery(q)
        run({ mode: 'search', query: q })
      }

      const onKeyDown = (event) => {
        if (!event || typeof event.key !== 'string') return
        const mod = event.metaKey === true || event.ctrlKey === true
        if (mod && (event.key === 'k' || event.key === 'K')) {
          if (typeof event.preventDefault === 'function') event.preventDefault()
          if (mode === 'ledger') {
            setMode('search')
            setTimeout(() => {
              if (queryInputRef.current && typeof queryInputRef.current.focus === 'function') queryInputRef.current.focus()
            }, 0)
          } else if (queryInputRef.current && typeof queryInputRef.current.focus === 'function') {
            queryInputRef.current.focus()
          }
          return
        }
        if (event.key === 'Escape') {
          if (diagOpen) {
            setDiagOpen(false)
            return
          }
          if (query !== '') {
            setQuery('')
            return
          }
          if (event.currentTarget && typeof event.currentTarget.blur === 'function') event.currentTarget.blur()
        }
      }

      const online = status !== null && status.ok === true
      const health = online ? status.health || {} : {}
      const stats = online ? status.stats || {} : {}
      const vaultList = online && status.vaults && Array.isArray(status.vaults.vaults) ? status.vaults.vaults : []
      const topNotes = online && Array.isArray(stats.topNotes) ? stats.topNotes : []
      const recentCitations = online && Array.isArray(stats.recent) ? stats.recent : []
      const number = (value) => (typeof value === 'number' ? String(value) : '—')
      const indexing = online && (health.indexing === true || (status.vaults && status.vaults.indexing === true))
      const tokenMissing = config !== null && config.hasToken === false
      const serviceVersion = String(health.version || '')
      const panelVersion = PANEL_VERSION

      const header = h(
        'div',
        { className: 'dsh-oq-topbar' },
        h(
          'div',
          { className: 'dsh-oq-brand' },
          h('span', { className: 'dsh-oq-brandmark', 'aria-hidden': 'true' }, '“'),
          h(
            'div',
            { className: 'dsh-oq-brandtext' },
            h('span', { className: 'dsh-oq-eyebrow' }, t('tab.eyebrow')),
            h('div', { className: 'dsh-oq-title' }, t('tab.title')),
          ),
        ),
        h(
          'div',
          { className: 'dsh-oq-topactions' },
          h(
            'button',
            {
              type: 'button',
              className: `dsh-oq-status ${online ? 'ok' : 'bad'}`,
              title: t('diag.title'),
              onClick: () => setDiagOpen(true),
            },
            h('span', { className: `dsh-oq-dot ${online ? 'ok' : 'bad'}` }),
            h('span', null, online ? t('status.online') : t('status.offline')),
            online && serviceVersion !== '' ? h('span', { className: 'dsh-oq-status-version' }, ` · ${serviceVersion}`) : null,
            indexing ? h('span', { className: 'dsh-oq-status-indexing' }, ` · ${t('diag.indexingYes')}`) : null,
          ),
          h('span', { className: 'dsh-oq-build' }, BUILD_TAG),
          h(Button, { onClick: refresh, disabled: busy !== '' }, busy === 'status' ? t('state.loading') : t('action.refresh')),
        ),
      )

      const tabs = h(
        'div',
        { className: 'dsh-oq-tabs', role: 'tablist' },
        ...[
          ['overview', t('tab.overview')],
          ['search', t('tab.search')],
          ['graph', t('tab.graph')],
          ['connect', t('tab.connect')],
          ['diag', t('tab.diag')],
        ].map(([value, label], index) =>
          h(
            'button',
            {
              key: value,
              type: 'button',
              role: 'tab',
              className: `dsh-oq-tab${tab === value ? ' on' : ''}`,
              'aria-selected': tab === value ? 'true' : 'false',
              onClick: () => {
                setTab(value)
                if (value === 'graph' && !graphAsked.current && online) {
                  graphAsked.current = true
                  loadGraph(false)
                }
              },
            },
            h('span', { className: 'dsh-oq-tab-index' }, `0${index + 1}`),
            h('span', null, label),
          ),
        ),
      )

      const grid = h(
        'div',
        { className: 'dsh-oq-grid' },
        h(Cell, { label: t('status.docs'), value: number(health.docs) }),
        h(Cell, { label: t('status.chunks'), value: number(health.chunks) }),
        h(Cell, { label: t('status.rules'), value: number(health.rules) }),
        h(Cell, { label: t('status.vaults'), value: number(health.vaults) }),
        // Field names mirror `StatsResponse` in ../plugin/src/types.ts — the
        // service's own spelling, not a paraphrase that would silently render "—".
        h(Cell, { label: t('status.searches'), value: number(stats.totalQueries) }),
        h(Cell, { label: t('status.citations'), value: number(stats.totalCitations), accent: true }),
      )

      /**
       * Which vaults and folders this panel's queries are limited to.
       *
       * `sources` is exactly the wire shape the service parses (`server.ts`
       * `asSources`): a bare `vault` or a `vault/folder` prefix, split on the
       * first `/`. The chips are the registered vaults; the text field is the
       * escape hatch for a folder inside a vault, which the Host cannot
       * enumerate without walking the whole tree.
       *
       * Nothing picked means "all enabled vaults", which is also what the MCP
       * tools do when called without `sources` — same default, one mental model.
       */
      const scopeChips = vaultList.map((vault, index) => {
        const name = String(vault.name || vault.id || '')
        const on = name !== '' && sources.indexOf(name) !== -1
        const enabled = vault.enabled !== false
        return h(
          'button',
          {
            key: `scope-${index}`,
            type: 'button',
            className: `dsh-oq-scope-pick${on ? ' on' : ''}${enabled ? '' : ' off'}`,
            title: `${String(vault.path || name)}\n${on ? t('sources.picked') : t('sources.unpicked')}`,
            'aria-pressed': on ? 'true' : 'false',
            onClick: () => toggleSource(name),
          },
          h('span', { className: 'dsh-oq-tick', 'aria-hidden': 'true' }, on ? '✓' : ''),
          h('span', null, name === '' ? '—' : name),
          h(
            'em',
            { className: 'dsh-oq-scope-meta' },
            enabled ? `${number(vault.docs)} ${t('vaults.docs')}` : t('vaults.disabled'),
          ),
        )
      })

      const vaultNames = vaultList.map((vault) => String(vault.name || vault.id || ''))

      /**
       * Ask the Host for its OS folder chooser, then translate the picked
       * absolute path into the `vault/sub/folder` form the service parses.
       *
       * Picking imports; it does not scope. See `importSource`.
       */
      const pickFolder = () => {
        if (!picker || typeof picker.pick !== 'function') {
          setPickNote(t('sources.noPicker'))
          // No chooser to offer: the typed field is the only way through, so
          // unfold it rather than leaving the user with a message and no door.
          setManualOpen(true)
          return
        }
        setPicking(true)
        setPickNote('')
        Promise.resolve()
          .then(() => picker.pick())
          .then((reply) => {
            if (!alive.current) return
            setPicking(false)
            const path = pickedPath(reply)
            if (path === '') return
            const source = sourceForPickedPath(path, vaultList)
            if (source === null) {
              setPickNote(t('sources.outsideVault'))
              return
            }
            importSource(source)
          })
          .catch(() => {
            if (!alive.current) return
            setPicking(false)
            setPickNote(t('sources.pickFailed'))
          })
      }

      // Imported folders are the ones the picker (or the field) brought in. Each
      // chip toggles scope; the `×` on it forgets the folder altogether.
      const folderChips = imported
        .filter((source) => source !== '' && vaultNames.indexOf(source) === -1)
        .map((source, index) => {
          const on = sources.indexOf(source) !== -1
          return h(
            'button',
            {
              key: `scope-extra-${index}`,
              type: 'button',
              className: `dsh-oq-scope-pick${on ? ' on' : ' off'}`,
              title: on ? t('sources.picked') : t('sources.unpicked'),
              'aria-pressed': on ? 'true' : 'false',
              onClick: () => toggleSource(source),
            },
            h('span', { className: 'dsh-oq-tick', 'aria-hidden': 'true' }, on ? '✓' : ''),
            h('span', null, source),
            h(
              'span',
              {
                className: 'dsh-oq-x',
                role: 'button',
                'aria-label': t('sources.remove'),
                title: t('sources.remove'),
                onClick: (event) => {
                  // The chip toggles scope; the cross forgets the folder. Those
                  // are different promises, so the cross must not bubble.
                  if (event && typeof event.stopPropagation === 'function') event.stopPropagation()
                  forgetSource(source)
                },
              },
              '×',
            ),
          )
        })

      const presetActive = (preset) =>
        preset.sources.length === sources.length && preset.sources.every((source) => sources.indexOf(source) !== -1)

      const presetBlock = h(
        'div',
        { className: 'dsh-oq-chiprow' },
        h('span', { className: 'dsh-oq-mini-label' }, t('scope.presets')),
        presets.length === 0 ? h('span', { className: 'dsh-oq-scope-note' }, t('scope.presetEmpty')) : null,
        ...presets.map((preset, index) =>
          h(
            'span',
            { key: `preset-${index}`, className: 'dsh-oq-preset' },
            h(
              'button',
              {
                type: 'button',
                className: `dsh-oq-chip${presetActive(preset) ? ' on' : ''}`,
                title: preset.sources.join(', ') || t('sources.all'),
                onClick: () => applyPreset(preset),
              },
              h('span', null, preset.name),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dsh-oq-x',
                title: t('scope.presetDelete'),
                'aria-label': t('scope.presetDelete'),
                onClick: () => removePreset(preset.id),
              },
              '×',
            ),
          ),
        ),
        presetSaving
          ? null
          : h(
              'button',
              {
                type: 'button',
                className: 'dsh-oq-scope-btn',
                disabled: sources.length === 0,
                onClick: () => setPresetSaving(true),
              },
              t('scope.presetSave'),
            ),
      )

      const presetEditor = presetSaving
        ? h(
            'div',
            { className: 'dsh-oq-fields' },
            h(Field, {
              id: 'dsh-oq-preset-name',
              label: t('scope.presetName'),
              placeholder: t('scope.presetPlaceholder'),
              value: presetName,
              onChange: setPresetName,
              onSubmit: savePreset,
            }),
            h(
              'div',
              { className: 'dsh-oq-actions' },
              h(Button, { primary: true, onClick: savePreset }, t('scope.presetSave')),
              h(
                Button,
                {
                  onClick: () => {
                    setPresetSaving(false)
                    setPresetName('')
                  },
                },
                t('action.clear'),
              ),
            ),
            h('p', { className: 'dsh-oq-scope-note' }, t('scope.presetHint')),
          )
        : null

      const recentBlock = h(
        'div',
        { className: 'dsh-oq-recent' },
        h('span', { className: 'dsh-oq-mini-label' }, t('recent.title')),
        recent.length === 0 ? h('span', { className: 'dsh-oq-scope-note' }, t('recent.empty')) : null,
        ...recent.map((entry, index) =>
          h(
            'button',
            {
              key: `recent-${index}`,
              type: 'button',
              className: 'dsh-oq-chip',
              title: `${entry.mode} · ${entry.q}`,
              onClick: () => runRecent(entry),
            },
            h('span', null, `${t(`mode.${entry.mode}`)} · ${entry.q}`),
          ),
        ),
        recent.length > 0
          ? h('button', { type: 'button', className: 'dsh-oq-linkbtn', onClick: clearRecent }, t('recent.clear'))
          : null,
      )

      const scopeBlock = h(
        'div',
        { className: 'dsh-oq-scope' },
        h(
          'div',
          { className: 'dsh-oq-scope-head' },
          h(
            'div',
            { className: 'dsh-oq-scope-head-left' },
            h('p', { className: 'dsh-oq-sec', style: { margin: 0 } }, t('sources.title')),
            h(
              'span',
              { className: 'dsh-oq-row-meta' },
              sources.length === 0 ? t('sources.all') : `${t('sources.selected')} ${sources.length}`,
            ),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-oq-scope-btn',
              disabled: sources.length === 0,
              onClick: () => {
                setSources([])
                setScopeText('')
              },
            },
            t('sources.clear'),
          ),
        ),
        // The picker is the primary way in; the field below stays as the escape
        // hatch for paths the Host cannot reach (and for headless Hosts), so it
        // is folded away until asked for.
        h(
          'div',
          { className: 'dsh-oq-actions' },
          h(
            'button',
            { type: 'button', className: 'dsh-oq-pick', disabled: picking, onClick: pickFolder },
            picking ? t('sources.picking') : t('sources.pick'),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dsh-oq-scope-btn',
              'aria-expanded': manualOpen ? 'true' : 'false',
              onClick: () => setManualOpen(!manualOpen),
            },
            manualOpen ? t('sources.manualHide') : t('sources.manual'),
          ),
        ),
        pickNote === '' ? null : h('p', { className: 'dsh-oq-scope-note' }, pickNote),
        h('p', { className: 'dsh-oq-scope-note' }, t('sources.howto')),
        vaultList.length === 0 && folderChips.length === 0
          ? h('p', { className: 'dsh-oq-hint' }, t('state.noVaults'))
          : h('div', { className: 'dsh-oq-scope-list' }, ...scopeChips, ...folderChips),
        manualOpen
          ? h(Field, {
              id: 'dsh-oq-scope',
              label: t('sources.pathHint'),
              placeholder: 'Obsidian test1/Vue3',
              value: scopeText,
              onChange: setScopeText,
              onSubmit: () => {
                const extra = scopeText
                  .split(/[,\n;]/)
                  .map((item) => item.trim())
                  .filter((item) => item !== '')
                if (extra.length === 0) return
                // Typing a path is an explicit request to use it, so unlike
                // picking a folder it lands in scope as well as in the imports.
                for (const item of extra) importSource(item)
                setSources(sources.concat(extra.filter((item) => sources.indexOf(item) === -1)))
                setScopeText('')
              },
            })
          : null,
        presetBlock,
        presetEditor,
      )

      const topNotesBlock =
        topNotes.length === 0
          ? null
          : h(
              'div',
              { className: 'dsh-oq-rows' },
              h('p', { className: 'dsh-oq-sec' }, t('stats.topNotes')),
              topNotes.slice(0, 5).map((note, index) =>
                h(
                  'div',
                  { key: `note-${index}`, className: 'dsh-oq-row' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dsh-oq-row-name dsh-oq-linkbtn',
                      title: t('mode.search'),
                      onClick: () => runNote(note),
                    },
                    String(note.title || note.path || '—'),
                  ),
                  // `/stats` spells this `count`; `citations` guards a later rename.
                  h('span', { className: 'dsh-oq-row-meta' }, `${number(note.count ?? note.citations)} ${t('stats.citations')}`),
                ),
              ),
            )

      const modes = h(
        'div',
        { className: 'dsh-oq-modes' },
        ...[
          ['search', t('mode.search')],
          ['context', t('mode.context')],
          ['rules', t('mode.rules')],
          ['brief', t('mode.brief')],
          ['ledger', t('mode.ledger')],
        ].map(([value, label]) =>
          h(
            'button',
            {
              key: value,
              type: 'button',
              className: `dsh-oq-mode${mode === value ? ' on' : ''}`,
              'aria-current': mode === value ? 'true' : 'false',
              onClick: () => {
                setMode(value)
                setError('')
                setNotice('')
              },
            },
            label,
          ),
        ),
      )

      const fields = h(
        'div',
        { className: 'dsh-oq-fields' },
        mode === 'ledger'
          ? h('p', { className: 'dsh-oq-scope-note' }, t('ledger.hint'))
          : mode === 'brief'
            ? h(Field, {
                id: 'dsh-oq-stack',
                label: t('field.stack'),
                placeholder: t('field.stackPlaceholder'),
                value: stack,
                onChange: setStack,
                onSubmit: run,
                inputRef: queryInputRef,
                disabled: !online,
              })
            : h(Field, {
                id: 'dsh-oq-query',
                label: t('field.query'),
                placeholder: t('field.queryPlaceholder'),
                value: query,
                onChange: setQuery,
                onSubmit: run,
                inputRef: queryInputRef,
                disabled: !online,
              }),
        mode === 'rules'
          ? h(Field, {
              id: 'dsh-oq-topic',
              label: t('field.topic'),
              placeholder: t('field.topicPlaceholder'),
              value: topic,
              onChange: setTopic,
              onSubmit: run,
              disabled: !online,
            })
          : null,
        mode === 'context'
          ? h(Field, {
              id: 'dsh-oq-budget',
              label: t('field.budget'),
              placeholder: '4000',
              value: budget,
              onChange: setBudget,
              onSubmit: run,
              disabled: !online,
            })
          : null,
        mode !== 'brief' && mode !== 'ledger'
          ? h(Field, {
              id: 'dsh-oq-limit',
              label: t('field.limit'),
              placeholder: '8',
              value: limit,
              onChange: setLimit,
              onSubmit: run,
              disabled: !online,
            })
          : null,
      )

      const actions =
        mode === 'ledger'
          ? null
          : h(
              'div',
              { className: 'dsh-oq-actions' },
              h(
                Button,
                { primary: true, onClick: run, disabled: busy !== '' || !online },
                busy === 'run' ? t('state.loading') : t('action.run'),
              ),
              h(Button, { onClick: clearResults, disabled: busy === 'run' }, t('action.clear')),
            )

      const commandDeck = h(
        'div',
        { className: 'dsh-oq-command' },
        modes,
        recentBlock,
        fields,
        actions,
      )

      const warningList = (warnings) =>
        Array.isArray(warnings) && warnings.length > 0
          ? h(
              'div',
              { className: 'dsh-oq-warnings' },
              warnings.map((warning, index) => h('p', { key: `warning-${index}`, className: 'dsh-oq-warn' }, String(warning))),
            )
          : null

      const selectedKeys = {}
      for (const item of selected) selectedKeys[hitKey(item)] = true

      const sortedHits = Array.isArray(hits)
        ? hits.slice().sort((a, b) => {
            if (sort === 'updated') {
              const at = Date.parse(String((a && a.updated) || '')) || 0
              const bt = Date.parse(String((b && b.updated) || '')) || 0
              return bt - at
            }
            const as = a && typeof a.score === 'number' ? a.score : 0
            const bs = b && typeof b.score === 'number' ? b.score : 0
            return bs - as
          })
        : []
      const maxScore = sortedHits.reduce((max, hit) => {
        const score = hit && typeof hit.score === 'number' ? hit.score : 0
        return score > max ? score : max
      }, 0)

      const breakdown = (() => {
        const counts = {}
        for (const hit of sortedHits) {
          const key = String((hit && (hit.vault || hit.vaultId)) || '—')
          counts[key] = (counts[key] || 0) + 1
        }
        return Object.keys(counts).map((key) => ({ key, count: counts[key] }))
      })()

      let body = null
      if (mode === 'ledger') {
        const totalQueries = typeof stats.totalQueries === 'number' ? stats.totalQueries : 0
        const totalCitations = typeof stats.totalCitations === 'number' ? stats.totalCitations : 0
        const average = totalQueries > 0 ? (totalCitations / totalQueries).toFixed(1) : '—'
        const distTotal = vaultList.reduce((sum, vault) => sum + (typeof vault.docs === 'number' ? vault.docs : 0), 0)
        body = h(
          'div',
          { className: 'dsh-oq-ledger' },
          h(
            'div',
            { className: 'dsh-oq-kpis' },
            h('div', { className: 'dsh-oq-kpi' }, h('b', null, number(stats.totalQueries)), h('span', null, t('ledger.totalQueries'))),
            h('div', { className: 'dsh-oq-kpi' }, h('b', null, number(stats.totalCitations)), h('span', null, t('ledger.totalCitations'))),
            h('div', { className: 'dsh-oq-kpi' }, h('b', null, number(topNotes.length)), h('span', null, t('ledger.notes'))),
            h('div', { className: 'dsh-oq-kpi' }, h('b', null, average), h('span', null, t('ledger.perQuery'))),
          ),
          h(
            'div',
            { className: 'dsh-oq-dist' },
            h('p', { className: 'dsh-oq-sec' }, t('ledger.vaultDist')),
            vaultList.length === 0
              ? h('p', { className: 'dsh-oq-hint' }, t('ledger.noVaults'))
              : vaultList.map((vault, index) => {
                  const docs = typeof vault.docs === 'number' ? vault.docs : 0
                  const width = distTotal > 0 ? `${Math.max(2, Math.round((docs / distTotal) * 100))}%` : '0%'
                  return h(
                    'div',
                    { key: `dist-${index}`, className: 'dsh-oq-dist-row' },
                    h('span', null, String(vault.name || vault.id || '—')),
                    h('span', { className: 'dsh-oq-dist-bar' }, h('i', { style: { width } })),
                    h('b', null, String(docs)),
                  )
                }),
          ),
          topNotesBlock,
          h(
            'div',
            { className: 'dsh-oq-rows' },
            h('p', { className: 'dsh-oq-sec' }, t('ledger.recent')),
            recentCitations.length === 0
              ? h('p', { className: 'dsh-oq-hint' }, t('ledger.empty'))
              : recentCitations.slice(0, 8).map((record, index) => {
                  const top = record && Array.isArray(record.top) && record.top.length > 0 ? record.top[0] : null
                  const label = top ? String(top.title || top.path || '') : String((record && record.query) || '')
                  return h(
                    'div',
                    { key: `recent-citation-${index}`, className: 'dsh-oq-recent-row' },
                    h('span', { className: 'dsh-oq-recent-q' }, label === '' ? '—' : label),
                    top && top.path
                      ? h('span', { className: 'dsh-oq-recent-path', title: String(top.path) }, String(top.path))
                      : null,
                    h('span', { className: 'dsh-oq-recent-at' }, timeAgo(record && record.at, t)),
                  )
                }),
          ),
          h('p', { className: 'dsh-oq-hint' }, t('ledger.privacy')),
        )
      } else if (busy === 'run' && hits === null && context === null && rules === null && brief === null) {
        body = h('div', { className: 'dsh-oq-skeleton' }, h('i'), h('i'), h('i'))
      } else if (hits !== null) {
        body =
          hits.length === 0
            ? h('p', { className: 'dsh-oq-hint' }, t('state.empty'))
            : [
                h(
                  'div',
                  { key: 'result-head', className: 'dsh-oq-result-head' },
                  h(
                    'span',
                    null,
                    `${t('search.summary')} ${searchInfo && typeof searchInfo.total === 'number' ? searchInfo.total : hits.length}` +
                      (searchInfo && typeof searchInfo.tookMs === 'number' ? ` · ${searchInfo.tookMs} ms` : ''),
                  ),
                  h(
                    'div',
                    { className: 'dsh-oq-sorts' },
                    h(
                      'button',
                      { type: 'button', className: `dsh-oq-sort${sort === 'score' ? ' on' : ''}`, onClick: () => setSort('score') },
                      t('sort.score'),
                    ),
                    h(
                      'button',
                      { type: 'button', className: `dsh-oq-sort${sort === 'updated' ? ' on' : ''}`, onClick: () => setSort('updated') },
                      t('sort.updated'),
                    ),
                  ),
                ),
                breakdown.length > 0
                  ? h(
                      'div',
                      { key: 'breakdown', className: 'dsh-oq-breakdown' },
                      h('span', { className: 'dsh-oq-mini-label' }, t('search.breakdown')),
                      ...breakdown.map((item, index) =>
                        h('span', { key: `breakdown-${index}`, className: 'dsh-oq-pill' }, `${item.key} ${item.count}`),
                      ),
                    )
                  : null,
                warningList(searchInfo && searchInfo.warnings),
                ...sortedHits.map((hit, index) => {
                  const key = hitKey(hit)
                  const score = hit && typeof hit.score === 'number' ? hit.score : 0
                  const width = maxScore > 0 ? `${Math.max(6, Math.round((score / maxScore) * 100))}%` : '0%'
                  return h(HitCard, {
                    key: `hit-${index}`,
                    cardKey: key,
                    hit,
                    t,
                    query,
                    selected: selectedKeys[key] === true,
                    expanded: expanded[key] === true,
                    copiedKey,
                    scoreWidth: width,
                    onSelect: toggleSelect,
                    onExpand: toggleExpanded,
                    onCopy: copyHit,
                    onWikilink: copyWikilink,
                    onOpen: openHit,
                  })
                }),
              ]
      } else if (rules !== null) {
        body = [
          h(
            'p',
            { key: 'rules-meta', className: 'dsh-oq-result-head' },
            h(
              'span',
              null,
              `${t('mode.rules')} ${rulesInfo && typeof rulesInfo.total === 'number' ? rulesInfo.total : rules.length}` +
                (rulesInfo && typeof rulesInfo.tookMs === 'number' ? ` · ${rulesInfo.tookMs} ms` : ''),
            ),
          ),
          warningList(rulesInfo && rulesInfo.warnings),
          rules.length === 0
            ? h('p', { key: 'rules-empty', className: 'dsh-oq-hint' }, t('state.empty'))
            : rules.map((rule, index) => h(RuleCard, { key: `rule-${index}`, rule })),
        ]
      } else if (context !== null) {
        // `/context` is the only endpoint that returns *ready-to-use* markdown
        // rather than a hit list, and it is the one the model itself consumes
        // through the MCP `kb_context` tool. Rendering it verbatim — no
        // re-wrapping, no truncation — is the point: what the human reads is
        // byte-for-byte what the model would receive.
        const markdown = typeof context.markdown === 'string' ? context.markdown : ''
        const used = typeof context.used === 'number' ? context.used : 0
        const contextHits = Array.isArray(context.hits) ? context.hits : []
        body =
          markdown === ''
            ? h('p', { className: 'dsh-oq-hint' }, t('state.empty'))
            : [
                h(
                  'div',
                  { key: 'ctx-actions', className: 'dsh-oq-actions' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dsh-oq-mini',
                      onClick: () => copyTo('ctx', markdown),
                    },
                    copiedKey === 'ctx' ? t('copied') : t('context.copy'),
                  ),
                ),
                h(
                  'p',
                  { key: 'ctx-meta', className: 'dsh-oq-meta' },
                  `${t('context.used')} ${used} · ${contextHits.length} ${t('context.snippets')} · ${t('context.hint')}`,
                ),
                warningList(context.warnings),
                h('pre', { key: 'ctx-md', className: 'dsh-oq-pre' }, markdown),
              ]
      } else if (brief !== null) {
        const briefRules = Array.isArray(brief.rules) ? brief.rules : []
        const stackLabel = Array.isArray(brief.stack) ? brief.stack.join(', ') : ''
        // `BriefResponse` (../plugin/src/types.ts) reports an unhonoured request
        // through `error`/`warnings`, not a `message` field.
        const briefNote =
          typeof brief.error === 'string' && brief.error !== ''
            ? brief.error
            : Array.isArray(brief.warnings) && brief.warnings.length > 0
              ? brief.warnings.join(' · ')
              : t('state.empty')
        body =
          briefRules.length === 0
            ? h('p', { className: 'dsh-oq-hint' }, briefNote)
            : [h('p', { key: 'brief-head', className: 'dsh-oq-meta' }, `${t('brief.stack')}: ${stackLabel}`)].concat(
                briefRules.map((rule, index) => h(RuleCard, { key: `brief-rule-${index}`, rule })),
              )
      } else {
        body = h(
          'div',
          { className: 'dsh-oq-empty' },
          h('p', { className: 'dsh-oq-empty-title' }, online ? (busy === 'status' ? t('state.loading') : t('state.idle')) : t('hint.offline')),
          online ? topNotesBlock : null,
          !online && status && typeof status.reason === 'string' && status.reason !== ''
            ? h('p', { key: 'offline-reason', className: 'dsh-oq-hint' }, status.reason)
            : null,
          tokenMissing ? h('p', { className: 'dsh-oq-scope-note' }, t('hint.noToken')) : null,
        )
      }

      const collectionsBlock =
        online && (selected.length > 0 || collections.length > 0)
          ? h(
              'div',
              { className: 'dsh-oq-collections' },
              h(
                'div',
                { className: 'dsh-oq-collections-head' },
                h('span', { className: 'dsh-oq-tray-title' }, t('collections.title')),
                h('span', { className: 'dsh-oq-pill' }, String(collections.length)),
              ),
              selected.length > 0
                ? h(
                    'div',
                    { className: 'dsh-oq-collections-save' },
                    h('input', {
                      id: 'dsh-oq-collection-name',
                      className: 'dsh-oq-input',
                      type: 'text',
                      value: collectionName,
                      placeholder: t('collections.placeholder'),
                      'aria-label': t('collections.placeholder'),
                      onChange: (event) => setCollectionName(event.target.value),
                      onKeyDown: (event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          saveCollection()
                        }
                      },
                    }),
                    h(Button, { primary: true, disabled: selected.length === 0, onClick: saveCollection }, t('collections.save')),
                  )
                : null,
              collections.length === 0
                ? h('p', { className: 'dsh-oq-scope-note' }, t('collections.empty'))
                : h(
                    'div',
                    { className: 'dsh-oq-collections-list' },
                    ...collections.map((collection) =>
                      h(
                        'span',
                        { key: 'collection-' + collection.id, className: 'dsh-oq-collection' },
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'dsh-oq-chip dsh-oq-collection-load',
                            title: collection.name,
                            onClick: () => loadCollection(collection),
                          },
                          collection.name,
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'dsh-oq-x',
                            title: t('tray.copy'),
                            'aria-label': t('tray.copy'),
                            onClick: () => copyCollection(collection),
                          },
                          '⧉',
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'dsh-oq-x',
                            title: t('collections.removed'),
                            'aria-label': t('collections.removed'),
                            onClick: () => removeCollection(collection.id),
                          },
                          '×',
                        ),
                      ),
                    ),
                  ),
            )
          : null

      const tray =
        online && mode !== 'ledger'
          ? h(
              'div',
              { className: 'dsh-oq-tray' },
              h(
                'div',
                { className: 'dsh-oq-tray-head' },
                h(
                  'div',
                  { className: 'dsh-oq-tray-top' },
                  h('span', { className: 'dsh-oq-tray-title' }, t('tray.title')),
                  h('span', { className: 'dsh-oq-pill' }, `${selected.length} ${t('tray.count')}`),
                ),
                h(
                  'div',
                  { className: 'dsh-oq-tray-templates' },
                  ...TEMPLATES.map((value) =>
                    h(
                      'button',
                      {
                        key: `template-${value}`,
                        type: 'button',
                        className: `dsh-oq-mini${template === value ? ' on' : ''}`,
                        onClick: () => setTemplate(value),
                      },
                      t(`tray.${value}`),
                    ),
                  ),
                ),
                h(
                  'div',
                  { className: 'dsh-oq-tray-actions' },
                  h(
                    Button,
                    { primary: true, disabled: selected.length === 0, onClick: copyTray },
                    copiedKey === 'tray' ? t('copied') : t('tray.copy'),
                  ),
                  selected.length > 0 ? h(Button, { onClick: clearSelection }, t('tray.clear')) : null,
                ),
              ),
              collectionsBlock,
              selected.length === 0
                ? h('p', { className: 'dsh-oq-scope-note' }, t('tray.empty'))
                : h(
                    'div',
                    { className: 'dsh-oq-tray-list' },
                    ...selected.map((hit, index) =>
                      h(
                        'div',
                        { key: `tray-${index}`, className: 'dsh-oq-tray-item' },
                        h('span', null, hitTitle(hit)),
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'dsh-oq-x',
                            title: t('tray.remove'),
                            'aria-label': t('tray.remove'),
                            onClick: () => removeSelected(hit),
                          },
                          '×',
                        ),
                      ),
                    ),
                  ),
            )
          : null

      const diagnosticRows = []
      diagnosticRows.push([t('diag.endpoint'), String((config && config.url) || '—')])
      diagnosticRows.push([t('diag.hasToken'), config === null ? t('diag.notLoaded') : config.hasToken === false ? t('diag.tokenNo') : t('diag.tokenYes')])
      if (config && typeof config.tokenPath === 'string' && config.tokenPath !== '') {
        diagnosticRows.push([t('diag.tokenPath'), config.tokenPath])
      }
      diagnosticRows.push([t('diag.serviceVersion'), online ? String(health.version || '—') : t('status.offline')])
      diagnosticRows.push([t('diag.panelVersion'), panelVersion])
      diagnosticRows.push([t('diag.health'), online ? t('status.online') : t('status.offline')])
      diagnosticRows.push([t('diag.indexing'), online ? (indexing ? t('diag.indexingYes') : t('diag.indexingNo')) : '—'])
      diagnosticRows.push([t('diag.lastBuilt'), online ? (timeAgo(health.lastBuiltAt, t) || String(health.lastBuiltAt || '—')) : '—'])
      const injection = health.injection && typeof health.injection === 'object' ? health.injection : null
      diagnosticRows.push([
        t('diag.injection'),
        injection ? `${String(injection.format || '—')} · ${String(injection.timing || '—')}` : '—',
      ])
      const vaultErrors = vaultList.filter((vault) => vault && typeof vault.error === 'string' && vault.error !== '')

      const diagnosticsText = () => {
        const lines = [
          `dsh-obsidian-quote-panel ${panelVersion}`,
          `service: ${online ? 'online' : 'offline'}`,
          `endpoint: ${String((config && config.url) || '—')}`,
          `token: ${config === null ? 'unknown' : config.hasToken === false ? 'missing' : 'configured'}`,
          `serviceVersion: ${online ? String(health.version || '—') : '—'}`,
          `indexing: ${online ? (indexing ? 'yes' : 'no') : '—'}`,
          `lastBuiltAt: ${online ? (timeAgo(health.lastBuiltAt, t) || String(health.lastBuiltAt || '—')) : '—'}`,
          `injection: ${injection ? `${String(injection.format || '—')}/${String(injection.timing || '—')}` : '—'}`,
        ]
        for (const vault of vaultList) {
          lines.push(`vault: ${String(vault.name || vault.id || '—')}${vault.error ? ` · error: ${vault.error}` : ''}`)
        }
        return lines.join('\n')
      }

      const diagnostics = diagOpen
        ? h(
            'div',
            {
              className: 'dsh-oq-modal',
              role: 'dialog',
              'aria-modal': 'true',
              onClick: (event) => {
                if (event && event.target === event.currentTarget) setDiagOpen(false)
              },
            },
            h(
              'div',
              { className: 'dsh-oq-sheet', onClick: (event) => event && typeof event.stopPropagation === 'function' && event.stopPropagation() },
              h(
                'div',
                { className: 'dsh-oq-sheet-head' },
                h('b', null, t('diag.title')),
                h(
                  'button',
                  { type: 'button', className: 'dsh-oq-sheet-close', 'aria-label': t('diag.close'), onClick: () => setDiagOpen(false) },
                  '×',
                ),
              ),
              h(
                'dl',
                { className: 'dsh-oq-kv' },
                ...diagnosticRows.map(([label, value], index) => [
                  h('dt', { key: `dt-${index}` }, label),
                  h('dd', { key: `dd-${index}` }, value),
                ]),
              ),
              h(
                'div',
                null,
                h('p', { className: 'dsh-oq-sec' }, t('diag.vaultErrors')),
                vaultErrors.length === 0
                  ? h('p', { className: 'dsh-oq-hint' }, t('diag.noErrors'))
                  : vaultErrors.map((vault, index) =>
                      h('p', { key: `vault-error-${index}`, className: 'dsh-oq-err' }, `${String(vault.name || vault.id || '—')}: ${vault.error}`),
                    ),
              ),
              h(
                'div',
                { className: 'dsh-oq-actions' },
                h(Button, { primary: true, onClick: () => copyTo('diag', diagnosticsText()) }, copiedKey === 'diag' ? t('diag.copied') : t('diag.copy')),
                h(Button, { onClick: () => setDiagOpen(false) }, t('diag.close')),
              ),
            ),
          )
        : null

      const dayKey = (date) =>
        `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      const activity = (() => {
        const counts = {}
        for (const record of recentCitations) {
          const raw = record ? record.at : null
          const date = typeof raw === 'number' ? new Date(raw) : typeof raw === 'string' && raw !== '' ? new Date(raw) : null
          if (!date || Number.isNaN(date.getTime())) continue
          const key = dayKey(date)
          counts[key] = (counts[key] || 0) + 1
        }
        const days = []
        for (let offset = 13; offset >= 0; offset -= 1) {
          const date = new Date()
          date.setHours(12, 0, 0, 0)
          date.setDate(date.getDate() - offset)
          const key = dayKey(date)
          days.push({ key, label: `${date.getMonth() + 1}/${date.getDate()}`, count: counts[key] || 0 })
        }
        return days
      })()
      const activityTotal = activity.reduce((sum, day) => sum + day.count, 0)
      const activityMax = activity.reduce((max, day) => (day.count > max ? day.count : max), 0)
      const activityBlock = h(
        'div',
        { className: 'dsh-oq-activity' },
        ...activity.map((day) =>
          h(
            'div',
            { key: day.key, className: 'dsh-oq-activity-col', title: `${day.label} · ${day.count}` },
            h('i', { style: { height: `${activityMax === 0 ? 3 : Math.max(6, Math.round((day.count / activityMax) * 100))}%` } }),
            h('span', null, day.label),
          ),
        ),
      )

      const runHero = () => {
        const text = heroQuery.trim()
        setTab('search')
        if (text === '') {
          if (heroInputRef.current && typeof heroInputRef.current.focus === 'function') heroInputRef.current.focus()
          return
        }
        setMode('search')
        setQuery(text)
        run({ mode: 'search', query: text })
      }
      const runSuggestion = (text) => {
        setHeroQuery(text)
        setTab('search')
        setMode('search')
        setQuery(text)
        run({ mode: 'search', query: text })
      }

      const overviewView = h(
        'div',
        { className: 'dsh-oq-overview' },
        online
          ? h(
              'section',
              { className: 'dsh-oq-hero-panel' },
              h(
                'div',
                { className: 'dsh-oq-hero-copy' },
                h('p', { className: 'dsh-oq-kicker' }, t('overview.kicker')),
                h('h2', { className: 'dsh-oq-display' }, t('overview.title')),
                h('p', { className: 'dsh-oq-lead' }, t('overview.lead')),
              ),
              h(
                'div',
                { className: 'dsh-oq-hero-search' },
                h('input', {
                  className: 'dsh-oq-hero-input',
                  value: heroQuery,
                  placeholder: t('overview.placeholder'),
                  'aria-label': t('overview.placeholder'),
                  ref: heroInputRef,
                  onChange: (event) => setHeroQuery(event.target.value),
                  onKeyDown: (event) => {
                    if (event && event.key === 'Enter') {
                      event.preventDefault()
                      runHero()
                    }
                  },
                }),
                h(Button, { primary: true, onClick: runHero }, t('overview.search')),
              ),
              h(
                'div',
                { className: 'dsh-oq-suggestions' },
                h('span', { className: 'dsh-oq-mini-label' }, t('overview.try')),
                ...['命名规范', '项目架构', '组件设计', '规则'].map((text) =>
                  h('button', { key: `suggest-${text}`, type: 'button', className: 'dsh-oq-chip', onClick: () => runSuggestion(text) }, text),
                ),
              ),
            )
          : h(
              'section',
              { className: 'dsh-oq-banner' },
              h('p', { className: 'dsh-oq-kicker' }, t('status.offline')),
              h('h2', { className: 'dsh-oq-page-title' }, t('overview.title')),
              h('p', { className: 'dsh-oq-lead' }, status && typeof status.reason === 'string' && status.reason !== '' ? status.reason : t('hint.offline')),
              tokenMissing ? h('p', { className: 'dsh-oq-scope-note' }, t('hint.noToken')) : null,
            ),
        online ? grid : null,
        online
          ? h(
              'div',
              { className: 'dsh-oq-dashboard' },
              h(
                'section',
                { className: 'dsh-oq-card-panel' },
                h(
                  'div',
                  { className: 'dsh-oq-card-head' },
                  h(
                    'div',
                    null,
                    h('p', { className: 'dsh-oq-kicker' }, t('overview.activity')),
                    h('h3', { className: 'dsh-oq-card-title' }, t('overview.activityTitle')),
                    h('p', { className: 'dsh-oq-card-sub' }, t('overview.activityLead')),
                  ),
                  h('span', { className: 'dsh-oq-pill' }, `${activityTotal} ${t('overview.times')}`),
                ),
                activityBlock,
              ),
              h(
                'section',
                { className: 'dsh-oq-card-panel' },
                h(
                  'div',
                  { className: 'dsh-oq-card-head' },
                  h(
                    'div',
                    null,
                    h('p', { className: 'dsh-oq-kicker' }, t('stats.topNotes')),
                    h('h3', { className: 'dsh-oq-card-title' }, t('overview.notesTitle')),
                  ),
                  h('span', { className: 'dsh-oq-pill' }, `${topNotes.length}`),
                ),
                topNotesBlock || h('p', { className: 'dsh-oq-hint' }, t('overview.noNotes')),
              ),
              h(
                'section',
                { className: 'dsh-oq-card-panel' },
                h(
                  'div',
                  { className: 'dsh-oq-card-head' },
                  h(
                    'div',
                    null,
                    h('p', { className: 'dsh-oq-kicker' }, t('recent.title')),
                    h('h3', { className: 'dsh-oq-card-title' }, t('overview.recentTitle')),
                  ),
                  h('button', { type: 'button', className: 'dsh-oq-linkbtn', onClick: () => setTab('search') }, t('overview.openSearch')),
                ),
                recentBlock,
                h('div', { className: 'dsh-oq-divider' }),
                h('p', { className: 'dsh-oq-hint' }, t('scope.presetHint')),
              ),
            )
          : null,
      )

      const searchView = h(
        'div',
        { className: 'dsh-oq-search-page' },
        h(
          'div',
          { className: 'dsh-oq-page-head' },
          h(
            'div',
            null,
            h('p', { className: 'dsh-oq-kicker' }, t('search.kicker')),
            h('h2', { className: 'dsh-oq-page-title' }, t('search.title')),
            h('p', { className: 'dsh-oq-lead' }, t('search.lead')),
          ),
          h(
            'div',
            { className: 'dsh-oq-page-meta' },
            h('span', { className: 'dsh-oq-pill' }, t(`mode.${mode}`)),
            h('span', { className: 'dsh-oq-pill' }, sources.length === 0 ? t('sources.all') : `${sources.length} ${t('sources.selected')}`),
          ),
        ),
        h(
          'div',
          { className: 'dsh-oq-work' },
          h(
            'div',
            { className: 'dsh-oq-maincol' },
            online ? scopeBlock : null,
            commandDeck,
            error !== '' ? h('p', { className: 'dsh-oq-err' }, error) : null,
            notice !== '' ? h('p', { className: 'dsh-oq-notice' }, notice) : null,
            h('div', { className: 'dsh-oq-list' }, body),
          ),
          online ? tray : null,
        ),
      )

      const graphNode =
        graph && Array.isArray(graph.nodes) ? graph.nodes.find((node) => node && node.id === graphSelectedId) || null : null
      const graphNeighbors =
        graphNode && graph && Array.isArray(graph.links)
          ? graph.links
              .filter((link) => link && (link.source === graphNode.id || link.target === graphNode.id))
              .map((link) => {
                const id = link.source === graphNode.id ? link.target : link.source
                const node = graph.nodes.find((item) => item && item.id === id) || null
                return node ? { node, kind: link.kind || 'link' } : null
              })
              .filter(Boolean)
              .slice(0, 12)
          : []
      const graphVaultChoices = graph && Array.isArray(graph.vaults) && graph.vaults.length > 0 ? graph.vaults : vaultList
      const openGraphNode = (node) => {
        if (!node || node.unresolved) return
        if (openExternal(obsidianUri({ vault: node.vault, path: node.path, title: node.label }))) setNotice('')
        else setNotice(t('error.openFailed'))
      }

      const graphView = h(
        'div',
        { className: 'dsh-oq-graph-page' },
        h(
          'div',
          { className: 'dsh-oq-page-head' },
          h(
            'div',
            null,
            h('p', { className: 'dsh-oq-kicker' }, t('graph.kicker')),
            h('h2', { className: 'dsh-oq-page-title' }, t('graph.title')),
            h('p', { className: 'dsh-oq-lead' }, t('graph.lead')),
          ),
          h(
            'div',
            { className: 'dsh-oq-page-meta' },
            h('span', { className: 'dsh-oq-pill' }, `${graph ? graph.totalNodes : '—'} ${t('graph.nodes')}`),
            h('span', { className: 'dsh-oq-pill' }, `${graph ? graph.totalLinks : '—'} ${t('graph.links')}`),
          ),
        ),
        online
          ? h(
              'div',
              { className: 'dsh-oq-graph-shell' },
              h(
                'section',
                { className: 'dsh-oq-card-panel dsh-oq-graph-card' },
                h(
                  'div',
                  { className: 'dsh-oq-graph-toolbar' },
                  h(
                    'label',
                    { className: 'dsh-oq-graph-control' },
                    h('span', null, t('graph.vault')),
                    h(
                      'select',
                      {
                        className: 'dsh-oq-graph-select',
                        value: graphVault,
                        onChange: (event) => {
                          const value = event && event.target ? event.target.value : ''
                          setGraphVault(value)
                          graphAsked.current = true
                          loadGraph(true, value)
                        },
                      },
                      h('option', { value: '' }, t('graph.allVaults')),
                      ...graphVaultChoices.map((vault) =>
                        h('option', { key: `graph-vault-${String(vault.id || vault.name)}`, value: String(vault.name || vault.id || '') }, String(vault.name || vault.id || '')),
                      ),
                    ),
                  ),
                  h('input', {
                    className: 'dsh-oq-input dsh-oq-graph-search',
                    value: graphQuery,
                    placeholder: t('graph.search'),
                    'aria-label': t('graph.search'),
                    onChange: (event) => setGraphQuery(event.target.value),
                  }),
                  h(
                    'label',
                    { className: 'dsh-oq-check' },
                    h('input', {
                      type: 'checkbox',
                      checked: graphUnresolved,
                      onChange: (event) => {
                        const value = !!(event && event.target && event.target.checked)
                        setGraphUnresolved(value)
                        graphAsked.current = true
                        loadGraph(true, graphVault, value)
                      },
                    }),
                    t('graph.unresolved'),
                  ),
                  h(
                    Button,
                    {
                      onClick: () => {
                        setGraphLabels((value) => !value)
                        graphAsked.current = true
                      },
                    },
                    `${t('graph.labels')}${graphLabels ? ' ✓' : ''}`,
                  ),
                  h(Button, { onClick: () => setGraphEpoch((value) => value + 1) }, t('graph.relayout')),
                  h(Button, { onClick: () => setGraphFit((value) => value + 1) }, t('graph.fit')),
                ),
                graphError !== '' ? h('p', { className: 'dsh-oq-err' }, graphError) : null,
                graphBusy && !graph
                  ? h('div', { className: 'dsh-oq-graph-loading' }, h('p', { className: 'dsh-oq-hint' }, t('state.loading')))
                  : h(GraphView, {
                      graph,
                      selectedId: graphSelectedId,
                      query: graphQuery,
                      showLabels: graphLabels,
                      fitSignal: graphFit,
                      epoch: graphEpoch,
                      t,
                      onSelect: setGraphSelectedId,
                      onOpen: openGraphNode,
                    }),
              ),
              h(
                'aside',
                { className: 'dsh-oq-graph-side' },
                h(
                  'div',
                  { className: 'dsh-oq-card-panel' },
                  h('p', { className: 'dsh-oq-kicker' }, t('graph.details')),
                  graphNode
                    ? h(
                        'div',
                        { className: 'dsh-oq-graph-detail' },
                        h('h3', { className: 'dsh-oq-graph-title' }, graphNode.label || '—'),
                        h('p', { className: 'dsh-oq-meta' }, `${String(graphNode.vault || '—')}${graphNode.path ? ` · ${String(graphNode.path)}` : ''}`),
                        Array.isArray(graphNode.tags) && graphNode.tags.length > 0
                          ? h(
                              'div',
                              { className: 'dsh-oq-chiprow' },
                              ...graphNode.tags.slice(0, 8).map((tag) => h('span', { key: `node-tag-${tag}`, className: 'dsh-oq-chip' }, `#${tag}`)),
                            )
                          : null,
                        h('p', { className: 'dsh-oq-card-sub' }, `${t('graph.degree')} ${String(graphNode.degree || 0)}`),
                        h(
                          'div',
                          { className: 'dsh-oq-actions' },
                          h(Button, { primary: true, onClick: () => openGraphNode(graphNode) }, t('graph.open')),
                          h(Button, { onClick: () => copyTo('graph:wiki', wikiLink({ path: graphNode.path, title: graphNode.label })) }, copiedKey === 'graph:wiki' ? t('copied') : t('hit.wikilink')),
                          h(Button, { onClick: () => runSuggestion(graphNode.label) }, t('mode.search')),
                        ),
                        graphNeighbors.length > 0
                          ? h(
                              'div',
                              { className: 'dsh-oq-neighbors' },
                              h('p', { className: 'dsh-oq-sec' }, t('graph.neighbors')),
                              ...graphNeighbors.map(({ node, kind }) =>
                                h(
                                  'button',
                                  {
                                    key: `neighbor-${node.id}`,
                                    type: 'button',
                                    className: 'dsh-oq-neighbor',
                                    onClick: () => setGraphSelectedId(node.id),
                                  },
                                  h('span', null, node.label || '—'),
                                  h('em', null, kind === 'unresolved' ? t('graph.unresolvedShort') : ''),
                                ),
                              ),
                            )
                          : null,
                      )
                    : h(
                        'div',
                        null,
                        h('p', { className: 'dsh-oq-hint' }, graph ? t('graph.pickHint') : t('graph.loadHint')),
                        graph
                          ? h(
                              'p',
                              { className: 'dsh-oq-card-sub' },
                              `${String(graph.totalNodes)} ${t('graph.nodes')} · ${String(graph.totalLinks)} ${t('graph.links')}${graph.truncated ? ` · ${t('graph.truncated')}` : ''}`,
                            )
                          : null,
                      ),
                ),
              ),
            )
          : h('p', { className: 'dsh-oq-hint' }, t('hint.offline')),
      )

      const diagnosticsView = h(
        'div',
        { className: 'dsh-oq-diag-page' },
        h(
          'div',
          { className: 'dsh-oq-page-head' },
          h(
            'div',
            null,
            h('p', { className: 'dsh-oq-kicker' }, t('diag.kicker')),
            h('h2', { className: 'dsh-oq-page-title' }, t('diag.title')),
            h('p', { className: 'dsh-oq-lead' }, t('diag.lead')),
          ),
          h(Button, { onClick: () => copyTo('diag', diagnosticsText()) }, copiedKey === 'diag' ? t('diag.copied') : t('diag.copy')),
        ),
        h(
          'div',
          { className: 'dsh-oq-diag-grid' },
          h(
            'section',
            { className: 'dsh-oq-card-panel' },
            h('p', { className: 'dsh-oq-sec' }, t('diag.health')),
            h(
              'dl',
              { className: 'dsh-oq-kv' },
              ...diagnosticRows.map(([label, value], index) => [
                h('dt', { key: `dt-${index}` }, label),
                h('dd', { key: `dd-${index}` }, value),
              ]),
            ),
          ),
          h(
            'section',
            { className: 'dsh-oq-card-panel' },
            h('p', { className: 'dsh-oq-sec' }, t('diag.vaultErrors')),
            vaultErrors.length === 0
              ? h('p', { className: 'dsh-oq-hint' }, t('diag.noErrors'))
              : vaultErrors.map((vault, index) =>
                  h('p', { key: `vault-error-${index}`, className: 'dsh-oq-err' }, `${String(vault.name || vault.id || '—')}: ${vault.error}`),
                ),
            h(
              'div',
              { className: 'dsh-oq-actions' },
              h(Button, { onClick: () => setDiagOpen(true) }, t('diag.open')),
            ),
          ),
        ),
      )

      const openObsidian = () => {
        if (!openExternal('obsidian://open')) setNotice(t('error.openFailed'))
      }
      const connectChecks = [
        { ok: online, label: t('connect.check.service'), value: online ? t('connect.check.online') : t('connect.check.offline') },
        { ok: !tokenMissing, label: t('connect.check.token'), value: tokenMissing ? t('connect.check.missing') : config && config.hasToken ? t('connect.check.ready') : t('connect.check.unknown') },
        { ok: vaultList.length > 0, label: t('connect.check.vaults'), value: t('connect.check.vaultCount').replace('{n}', String(vaultList.length)) },
        { ok: Boolean(health.lastBuiltAt), label: t('connect.check.index'), value: health.lastBuiltAt ? timeAgo(health.lastBuiltAt, t) : t('connect.check.notIndexed') },
      ]
      const copyConnect = (key, text, label) =>
        h(Button, { onClick: () => copyTo(key, text) }, copiedKey === key ? t('copied') : label)
      const setupStep = (number, title, body, actions) =>
        h(
          'div',
          { className: 'dsh-oq-step' },
          h('span', { className: 'dsh-oq-step-no' }, number),
          h('div', { className: 'dsh-oq-step-body' }, h('h3', null, title), h('p', null, body), h('div', { className: 'dsh-oq-actions' }, ...actions)),
        )
      const usageCard = (title, body, onClick) =>
        h(
          'button',
          { type: 'button', className: 'dsh-oq-usage-card', onClick },
          h('b', null, title),
          h('span', null, body),
        )
      const helpItem = (title, body) => h('details', { className: 'dsh-oq-help-item' }, h('summary', null, title), h('p', null, body))
      const installCommand = ['dsh', 'plugin', '--profile', 'web', 'add', 'https://' + 'github.com/kleinklein0824/dsh-obsidian-quote/releases/download/v0.2.7/dsh-obsidian-quote-panel-0.5.1.tgz'].join(' ')
      const connectView = h(
        'div',
        { className: 'dsh-oq-connect-page' },
        h(
          'div',
          { className: 'dsh-oq-page-head' },
          h(
            'div',
            null,
            h('p', { className: 'dsh-oq-kicker' }, t('connect.kicker')),
            h('h2', { className: 'dsh-oq-page-title' }, t('connect.title')),
            h('p', { className: 'dsh-oq-lead' }, t('connect.lead')),
          ),
          h(
            'div',
            { className: 'dsh-oq-actions' },
            h(Button, { onClick: () => refresh() }, t('connect.refresh')),
            h(Button, { primary: true, onClick: openObsidian }, t('connect.openObsidian')),
            h(Button, { onClick: () => openExternal('https://' + 'github.com/kleinklein0824/dsh-obsidian-quote#readme') }, t('connect.docs')),
          ),
        ),
        h(
          'div',
          { className: 'dsh-oq-connect-checks' },
          ...connectChecks.map((check, index) =>
            h(
              'div',
              { key: 'connect-check-' + index, className: 'dsh-oq-connect-check' },
              h('span', { className: `dsh-oq-dot ${check.ok ? 'ok' : 'bad'}` }),
              h('span', { className: 'dsh-oq-connect-label' }, check.label),
              h('b', null, check.value),
            ),
          ),
        ),
        h(
          'div',
          { className: 'dsh-oq-connect-grid' },
          h(
            'section',
            { className: 'dsh-oq-card-panel' },
            h('p', { className: 'dsh-oq-sec' }, t('connect.steps')),
            setupStep('01', t('connect.step1.title'), t('connect.step1.body'), [
              copyConnect('connect:id', 'vault-quote', t('connect.copyId')),
              h(Button, { onClick: openObsidian }, t('connect.openObsidian')),
            ]),
            setupStep('02', t('connect.step2.title'), t('connect.step2.body'), [
              copyConnect('connect:config', (config && config.tokenPath) || '~/.obsidian-quote/config.json', t('connect.copyConfig')),
              h(Button, { onClick: openObsidian }, t('connect.openObsidian')),
            ]),
            setupStep('03', t('connect.step3.title'), t('connect.step3.body'), [
              h(Button, { onClick: () => setTab('diag') }, t('connect.openDiag')),
            ]),
            setupStep('04', t('connect.step4.title'), t('connect.step4.body'), [
              copyConnect('connect:panel', 'dsh-obsidian-quote-panel', t('connect.copyPanel')),
              copyConnect('connect:install', installCommand, t('connect.copyInstall')),
            ]),
          ),
          h(
            'div',
            { className: 'dsh-oq-connect-side' },
            h(
              'section',
              { className: 'dsh-oq-card-panel' },
              h('p', { className: 'dsh-oq-sec' }, t('connect.usage')),
              h(
                'div',
                { className: 'dsh-oq-usage-list' },
                usageCard(t('connect.use.search'), t('connect.use.searchBody'), () => setTab('search')),
                usageCard(t('connect.use.graph'), t('connect.use.graphBody'), () => {
                  setTab('graph')
                  if (!graphAsked.current && online) {
                    graphAsked.current = true
                    loadGraph(false)
                  }
                }),
                usageCard(t('connect.use.diag'), t('connect.use.diagBody'), () => setTab('diag')),
                usageCard(t('connect.use.sets'), t('connect.use.setsBody'), () => setTab('search')),
              ),
            ),
            h(
              'section',
              { className: 'dsh-oq-card-panel' },
              h('p', { className: 'dsh-oq-sec' }, t('connect.help')),
              helpItem(t('connect.help.offline'), t('connect.help.offlineBody')),
              helpItem(t('connect.help.token'), t('connect.help.tokenBody')),
              helpItem(t('connect.help.vaults'), t('connect.help.vaultsBody')),
              helpItem(t('connect.help.graph'), t('connect.help.graphBody')),
              helpItem(t('connect.help.port'), t('connect.help.portBody')),
              helpItem(t('connect.help.install'), t('connect.help.installBody')),
            ),
          ),
        ),
      )

      return h(
        'div',
        { className: 'dsh-oq-root', onKeyDown },
        header,
        tabs,
        h('section', { className: `dsh-oq-panel${tab === 'overview' ? ' is-active' : ''}`, role: 'tabpanel' }, overviewView),
        h('section', { className: `dsh-oq-panel${tab === 'search' ? ' is-active' : ''}`, role: 'tabpanel' }, searchView),
        h('section', { className: `dsh-oq-panel${tab === 'graph' ? ' is-active' : ''}`, role: 'tabpanel' }, graphView),
        h('section', { className: `dsh-oq-panel${tab === 'connect' ? ' is-active' : ''}`, role: 'tabpanel' }, connectView),
        h('section', { className: `dsh-oq-panel${tab === 'diag' ? ' is-active' : ''}`, role: 'tabpanel' }, diagnosticsView),
        h(
          'div',
          { className: 'dsh-oq-foot' },
          h('span', null, t('hint.readonly')),
          tokenMissing ? h('span', { className: 'dsh-oq-foot-warn' }, t('hint.noToken')) : null,
          h('span', { className: 'dsh-oq-foot-keys' }, t('hint.keys')),
          h('button', { type: 'button', className: 'dsh-oq-linkbtn', onClick: () => setDiagOpen(true) }, t('diag.title')),
        ),
        diagnostics,
      )
    }

    /** The tab chip. Small: it is drawn in a narrow rail. */
    function KnowledgeTabTitle() {
      return h('span', { title: translate('guide.title') }, `◈ ${translate('tab.title')}`)
    }

    /**
     * The left-rail glyph.
     *
     * `sidebar.panellist` draws its occupant inside a 16–18px span with no text,
     * so the occupant must be a bare glyph: a `<span>` here would be laid out as
     * an inline box and shift the icon off-centre in the rail.
     */
    function KnowledgeGlyph(props) {
      const size = typeof props.size === 'number' ? props.size : 18
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('path', { d: 'M4 5.5A1.5 1.5 0 0 1 5.5 4H10l1.6 2H19a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5.5A1.5 1.5 0 0 1 4 16.5Z' }),
        h('path', { d: 'M8 11h8' }),
        h('path', { d: 'M8 14.5h5' }),
      )
    }

    /**
     * Wrapper for the central `main` seat.
     *
     * The central column is much wider than the sidebar rail, so the body is
     * width-capped and centred; without the cap every card stretches across a
     * full window and the excerpt lines become unreadably long.
     */
    function KnowledgeMainPanel(props) {
      return h('div', { className: 'dsh-oq-main' }, h(KnowledgePanel, props))
    }

    /* ----------------------------------------------------------------- apply */

    /**
     * Register the tab type, then its body and chip-title slots.
     *
     * The order and the rollback matter: the slot registration can fail after
     * the type registration succeeded, and the Host refuses a second
     * registration of the same id — so a leaked type would permanently make this
     * kind render the Host's "nothing can view this" face. The type is therefore
     * released if a slot registration throws.
     *
     * Waiting on `ctx.inject(['sidebarRightTabs'])` (a SERVICE) rather than on the
     * slot declaration is deliberate: the native seat declares
     * `sidebar.right.pane.tab` BEFORE it provides `sidebarRightTabs`, so a
     * declaration-triggered registration would read the registry as missing and,
     * because the declaration never collapses, register nothing — permanently.
     */
    function registerTab(ctx) {
      const seat = ctx.inject(['sidebarRightTabs'], (injected) => {
        const tabs = typeof injected.get === 'function' ? injected.get('sidebarRightTabs') : undefined
        if (!tabs || typeof tabs.register !== 'function') return

        let disposeType = null
        try {
          disposeType = tabs.register({
            id: TAB_ID,
            kind: TAB_KIND,
            keepMounted: true,
            priority: 'extension',
            // A page type: no `patterns`, so it is opened by kind and claims no
            // address. Omitting `guide` would hide it from the Sidebar's guide
            // page, which is the only place a user discovers a tab they have
            // never opened.
            title: () => translate('tab.title'),
            guide: [
              {
                id: TAB_ID,
                order: 40,
                title: () => translate('guide.title'),
                description: () => translate('guide.description'),
              },
            ],
          })
        } catch (error) {
          // Another plugin owns this id/kind: stay quiet rather than breaking
          // the Sidebar. The failure is visible as a missing guide entry.
          void error
          return
        }

        const disposers = []
        try {
          disposers.push(
            ctx.slots.inject('sidebar.right.pane.tab', () =>
              ctx.slots.register({ name: 'sidebar.right.pane.tab', key: TAB_ID }, KnowledgePanel),
            ),
          )
          disposers.push(
            ctx.slots.inject('sidebar.right.pane.tab.title', () =>
              ctx.slots.register({ name: 'sidebar.right.pane.tab.title', key: TAB_ID }, KnowledgeTabTitle),
            ),
          )
        } catch (error) {
          for (const dispose of disposers.reverse()) {
            try {
              dispose()
            } catch {
              /* keep releasing the rest */
            }
          }
          try {
            if (disposeType) disposeType()
          } catch {
            /* nothing else to do */
          }
          void error
          return
        }

        return () => {
          for (const dispose of disposers.reverse()) {
            try {
              dispose()
            } catch {
              /* keep releasing the rest */
            }
          }
          try {
            if (disposeType) disposeType()
          } catch {
            /* nothing else to do */
          }
        }
      })
      return () => {
        try {
          if (typeof seat === 'function') seat()
        } catch {
          /* nothing else to do */
        }
      }
    }

    /**
     * Register the LEFT-rail entry: an icon in `sidebar.panellist` paired with the
     * central panel in `main`.
     *
     * Why a pair and not one slot: the Sidebar resolves a pane-list row by id and
     * `layout.selectPanel(id)` **throws** unless `main` has an entry with that
     * exact key (`hasMainPanel` scans `ctx.slots.entries('main')`). A lone
     * `sidebar.panellist` registration therefore produces a button that throws on
     * click, and a lone `main` registration produces a panel nothing can open.
     *
     * The two ids are the same string on purpose: the rail's `active` flag, the
     * pin menu and the central dispatch all compare the pane-list `id` against the
     * `main` entry `key`.
     */
    function registerPanel(ctx) {
      const disposers = []
      try {
        disposers.push(
          ctx.slots.inject('sidebar.panellist', () =>
            ctx.slots.register(
              {
                name: 'sidebar.panellist',
                id: PANEL_ID,
                order: 30,
                // The Sidebar renders this as the row's tooltip and (wide mode)
                // its caption; `resolveSlotLabel` accepts a thunk.
                label: () => translate('tab.title'),
              },
              KnowledgeGlyph,
            ),
          ),
        )
        disposers.push(
          ctx.slots.inject('main', () =>
            ctx.slots.register({ name: 'main', key: PANEL_ID }, KnowledgeMainPanel),
          ),
        )
      } catch (error) {
        for (const dispose of disposers.reverse()) {
          try {
            dispose()
          } catch {
            /* keep releasing the rest */
          }
        }
        void error
        return () => {}
      }
      return () => {
        for (const dispose of disposers.reverse()) {
          try {
            dispose()
          } catch {
            /* keep releasing the rest */
          }
        }
      }
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => insertStyles(), 'dsh-obsidian-quote-panel: styles')

        // Follow the UI language. `bind(NS)` hands back a `t(key)` that walks the
        // active language's fallback chain, and `subscribe` fires on a language
        // switch *and* on every dictionary registration — which is why the panel
        // repaints instead of keeping whatever it first rendered. The bridge keeps
        // both the translator and the raw active-locale id, so a Host that has the
        // service but not this namespace still resolves through DICTS.
        const locale = typeof ctx.get === 'function' ? ctx.get('locale') : undefined
        if (locale && typeof locale.register === 'function') {
          for (const [lang, dict] of Object.entries(DICTS)) {
            ctx.effect(() => {
              try {
                return locale.register(NS, lang, dict)
              } catch {
                return null
              }
            }, `dsh-obsidian-quote-panel: locale ${lang}`)
          }
          const publish = () => {
            let translateBound
            try {
              translateBound = typeof locale.bind === 'function' ? locale.bind(NS) : undefined
            } catch {
              translateBound = undefined
            }
            let active = ''
            try {
              const snapshot = typeof locale.getSnapshot === 'function' ? locale.getSnapshot() : undefined
              if (snapshot && typeof snapshot.active === 'string') active = snapshot.active
            } catch {
              active = ''
            }
            writeLocale({
              translate: typeof translateBound === 'function' ? translateBound : undefined,
              locale: active,
            })
          }
          ctx.effect(() => {
            publish()
            if (typeof locale.subscribe !== 'function') return null
            return locale.subscribe(publish)
          }, 'dsh-obsidian-quote-panel: locale bridge')
        }

        ctx.effect(() => registerPanel(ctx), 'dsh-obsidian-quote-panel: sidebar panel')
        ctx.effect(() => registerTab(ctx), 'dsh-obsidian-quote-panel: sidebar tab')

        // The OS folder chooser lives on the Client's Remote face
        // (`remote.directoryPicker.pick()`), which the remotes plugin mounts
        // *after* apply returns — so it is injected, not read once. Both the
        // namespace and the nested member are listed: cordis resolves dotted
        // services through their parent, and shipped plugins inject both
        // (`dsh-context` does `inject(['remote','remote.session'])`). A Host
        // without a picker leaves this null and the panel keeps the text field.
        ctx.inject(['remote', 'remote.directoryPicker'], (injected) => {
          const remote = injected && injected.remote ? injected.remote : undefined
          const candidate = remote && remote.directoryPicker ? remote.directoryPicker : undefined
          writePicker(candidate && typeof candidate.pick === 'function' ? candidate : null)
          return () => writePicker(null)
        })
      },
    }
  },
})
