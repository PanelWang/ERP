import { createI18n } from 'vue-i18n'

export const messages = {
  'zh-CN': {
    app: { name: '智造 ERP', subtitle: '工业运营管理平台', demo: '演示环境', demoNotice: '模拟数据仅供演示，修改将在刷新后重置。' },
    nav: { workspace: '工作空间', overview: '工作台', records: '示例数据', menu: '打开菜单', logout: '退出系统' },
    menu: { overview: '系统概览', dashboard: '我的仪表盘', workbench: '我的工作台', management: '系统管理', menus: '菜单管理', departments: '部门管理', roles: '角色管理', users: '人员管理', systemSettings: '系统设置' },
    layout: {
      system: '系统', workspace: '工作台', account: '个人中心', myProfile: '我的信息', profileDescription: '查看当前登录人员的基础信息。', profileAccount: '当前登录账号', editProfile: '编辑资料', nickname: '账号昵称', role: '账号角色', environment: '运行环境',
      moduleDescription: '已接入统一后台布局，具体业务功能将在后续模块中逐步实现。', modulePending: '该模块正在建设中',
      openMenu: '打开菜单', collapseMenu: '折叠菜单栏', expandMenu: '展开菜单栏', openPages: '已打开页面', closeTab: '关闭{name}', pinTab: '固定标签页', unpinTab: '取消固定', maximizeTab: '最大化', restorePage: '还原页面', reloadTab: '重新加载', closeOtherTabs: '关闭其他标签', closeAllTabs: '关闭全部标签', switchLanguage: '切换语言', switchTheme: '切换主题', enterFullscreen: '进入全屏', exitFullscreen: '退出全屏', notifications: '通知消息', unread: '{value} 条未读', read: '已读',
      copyright: '智造 ERP v1.0.0 · © {year} 工业运营管理平台',
    },
    notifications: { production: '一号产线完成了本日生产计划', inventory: '两项物料库存低于安全阈值', system: '系统已完成本日数据同步', minutes: '{value} 分钟前', hour: '1 小时前' },
    settings: { language: '语言', theme: '主题', blue: '钢铁蓝', graphite: '深空石墨', teal: '智能青' },
    login: {
      eyebrow: '一体化制造运营平台', heroTitle: '让制造更有序，', heroHighlight: '让决策更智慧。', heroDescription: '连接采购、生产与库存，让每一次协作都更高效。', heroTag: '为现代工业而生', featurePlanning: '生产协同', featureInventory: '库存管理', featureInsights: '运营洞察', heroFooter: '从车间到决策，一切尽在掌握',
      title: '欢迎回来', subtitle: '登录您的账号，开启高效工作', username: '登录账号', usernamePlaceholder: '请输入登录账号', password: '登录密码', passwordPlaceholder: '请输入登录密码', submit: '登 录', hint: '演示账号', admin: '管理员：admin / admin123', user: '普通用户：user / user123', required: '请输入账号和密码', captchaRequired: '请先完成拼图验证。', remember: '记住我', forgot: '忘记密码？', socialDivider: '其他登录方式', wechat: '微信登录', alipay: '支付宝登录',
      wechatProvider: '微信', alipayProvider: '支付宝', socialTitle: '模拟{provider}授权', socialDescription: '这只是本地演示，不会连接{provider}或获取任何第三方账户信息。继续后将以普通演示用户身份登录。', socialConfirm: '模拟授权并登录', cancel: '取消',
      forgotTitle: '模拟找回密码', forgotDescription: '输入演示账号，查看模拟找回说明。', forgotSubmit: '查看说明', forgotRequired: '请输入演示账号。', forgotUnknown: '请输入 admin 或 user 演示账号。', forgotResult: '模拟流程已结束：未发送邮件或短信，密码也未更改。请使用页面上的演示账号登录。',
    },
    captcha: { title: '图形验证', close: '关闭验证', button: '点击完成图形验证', verifiedButton: '验证通过，点击重新验证', image: '工业场景拼图，请将左侧拼块移动到缺口', refresh: '换一张', slider: '拖动滑块完成拼图', keyboard: '也可用方向键移动，按回车确认。', success: '验证通过', failed: '位置不匹配，请重新尝试。' },
    dashboard: {
      kpi: { revenue: '营业收入', margin: '毛利率', profit: '净利润', cashFlow: '经营性现金流', cashDays: '现金可覆盖天数', risk: '综合风险指数' },
      yoy: '同比', budget: '预算', cutoff: '统计截止 {time}', updatedAt: '更新于 {time}', daily: '趋势日更', hourly: '预警小时级刷新', month: '月', management: '管理口径', statutory: '法定口径', managementNote: '管理口径：按业务链路确认结果，反映经营过程。', statutoryNote: '法定口径：按会计准则确认时点，含跨期与税会调整。', unit: '单位：百万元',
      unitLabels: { hundredMillion: ' 亿', percent: '%', tenThousand: ' 万', days: ' 天', risk: ' / 100' },
      trend: { title: '12 个月经营趋势', revenue: '营业收入', margin: '毛利率', profit: '净利' },
      alerts: { title: '异常预警', action: '关键行动' },
      funnel: { title: '营收链路漏斗', business: '业务口径', contract: '合同', shipment: '发货', receipt: '签收', invoice: '开票', recognized: '收入确认', collection: '回款' },
      reconcile: { contract: '合同估计差额', tax: '税会时点差', timing: '跨期调整' },
      bridge: { title: '利润与现金瀑布', profit: '利润瀑布', cash: '现金瀑布', profitBasis: '管理利润', cashBasis: '经营现金', revenue: '收入', cost: '成本', expense: '费用', finalProfit: '净利润', opening: '期初', operating: '经营', investment: '投资', financing: '筹资', closing: '期末' },
      admin: '管理员', user: '普通用户',
    },
    workbench: {
      updated: '最后同步 {time} · 异常实时推送', completed: '处理完成', handle: '处理', owner: '负责人', due: '截止', resultsHint: '需要查看经营结果时，可切换到只读仪表盘。', openResults: '查看经营结果',
      todos: { title: '今日待办', empty: '今日待办已全部完成' }, priority: { urgent: '紧急', high: '高优', normal: '普通' },
      projects: { title: '项目进度' },
      communication: { title: '通讯异常', events: '个异常', records: '条记录', offline: '掉线', timeout: '超时' },
      approvals: { title: '待审批单据', pending: '笔待处理', purchase: '采购申请', payment: '付款单', expense: '费用报销', open: '进入审批流' },
      milestones: { title: '本周节点' },
    },
    records: { title: '示例数据', subtitle: '管理演示物料记录；数据仅在当前页面中保留。', add: '新建记录', edit: '编辑记录', code: '物料编码', name: '物料名称', quantity: '数量', actions: '操作', delete: '删除', cancel: '取消', save: '保存', deleteTitle: '删除记录', deleteConfirm: '确定删除“{name}”吗？此操作无法撤销。', saved: '保存成功', deleted: '删除成功', validation: '请填写编码、名称和非负整数数量。', empty: '暂无数据' },
    errors: { invalidCredentials: '用户名或密码不正确。', unauthorized: '登录状态已失效，请重新登录。', forbidden: '没有权限执行此操作。', invalidInput: '提交的数据无效。', notFound: '请求的资源不存在。', unknown: '操作失败，请重试。' },
    result: { forbidden: '无权访问', forbiddenDescription: '当前角色没有访问此页面的权限。', notFound: '页面不存在', notFoundDescription: '请检查地址或返回工作台。', back: '返回工作台' },
  },
  'en-US': {
    app: { name: 'Manufacturing ERP', subtitle: 'Industrial operations platform', demo: 'Demo environment', demoNotice: 'Demo data only. Changes reset on refresh.' },
    nav: { workspace: 'Workspace', overview: 'Overview', records: 'Sample data', menu: 'Open menu', logout: 'Sign out' },
    menu: { overview: 'Overview', dashboard: 'My dashboard', workbench: 'My workbench', management: 'System management', menus: 'Menu management', departments: 'Departments', roles: 'Roles', users: 'Users', systemSettings: 'System settings' },
    layout: {
      system: 'System', workspace: 'Workspace', account: 'Account', myProfile: 'My profile', profileDescription: 'View the basic information for your signed-in account.', profileAccount: 'Current account', editProfile: 'Edit profile', nickname: 'Display name', role: 'Role', environment: 'Environment',
      moduleDescription: 'This module is connected to the shared application shell. Business features will be added in later steps.', modulePending: 'This module is under construction',
      openMenu: 'Open menu', collapseMenu: 'Collapse menu', expandMenu: 'Expand menu', openPages: 'Open pages', closeTab: 'Close {name}', pinTab: 'Pin tab', unpinTab: 'Unpin tab', maximizeTab: 'Maximize', restorePage: 'Restore page', reloadTab: 'Reload', closeOtherTabs: 'Close other tabs', closeAllTabs: 'Close all tabs', switchLanguage: 'Switch language', switchTheme: 'Switch theme', enterFullscreen: 'Enter fullscreen', exitFullscreen: 'Exit fullscreen', notifications: 'Notifications', unread: '{value} unread', read: 'Read',
      copyright: 'Manufacturing ERP v1.0.0 · © {year} Industrial operations platform',
    },
    notifications: { production: 'Production line one completed today’s plan', inventory: 'Two materials are below their safety stock', system: 'Today’s data synchronization is complete', minutes: '{value} minutes ago', hour: '1 hour ago' },
    settings: { language: 'Language', theme: 'Theme', blue: 'Steel blue', graphite: 'Deep graphite', teal: 'Smart teal' },
    login: {
      eyebrow: 'INTEGRATED MANUFACTURING PLATFORM', heroTitle: 'Make operations clearer.', heroHighlight: 'Make decisions smarter.', heroDescription: 'Connect purchasing, production, and inventory to work better together.', heroTag: 'BUILT FOR MODERN INDUSTRY', featurePlanning: 'Production', featureInventory: 'Inventory', featureInsights: 'Insights', heroFooter: 'From the shop floor to the boardroom',
      title: 'Welcome back', subtitle: 'Sign in to your workspace', username: 'Account', usernamePlaceholder: 'Enter your account', password: 'Password', passwordPlaceholder: 'Enter your password', submit: 'Sign in', hint: 'Demo accounts', admin: 'Administrator: admin / admin123', user: 'Standard user: user / user123', required: 'Enter your account and password.', captchaRequired: 'Complete the puzzle verification first.', remember: 'Remember me', forgot: 'Forgot password?', socialDivider: 'Other sign-in options', wechat: 'WeChat', alipay: 'Alipay',
      wechatProvider: 'WeChat', alipayProvider: 'Alipay', socialTitle: 'Simulated {provider} authorization', socialDescription: 'This is a local demonstration. It will not connect to {provider} or access third-party account information. Continuing signs you in as the standard demo user.', socialConfirm: 'Simulate authorization and sign in', cancel: 'Cancel',
      forgotTitle: 'Simulated password recovery', forgotDescription: 'Enter a demo account to see recovery information.', forgotSubmit: 'Show information', forgotRequired: 'Enter a demo account.', forgotUnknown: 'Enter the admin or user demo account.', forgotResult: 'The simulation is complete: no email or SMS was sent, and your password was not changed. Sign in with a demo account shown on the page.',
    },
    captcha: { title: 'Verification', close: 'Close verification', button: 'Click to verify', verifiedButton: 'Verified, click to retry', image: 'Industrial scene puzzle; move the piece on the left into the gap', refresh: 'New puzzle', slider: 'Slide to complete the puzzle', keyboard: 'You can also use arrow keys and press Enter.', success: 'Verified', failed: 'Not quite aligned. Try again.' },
    dashboard: {
      kpi: { revenue: 'Revenue', margin: 'Gross margin', profit: 'Net profit', cashFlow: 'Operating cash flow', cashDays: 'Cash coverage', risk: 'Composite risk' },
      yoy: 'YoY', budget: 'Budget', cutoff: 'As of {time}', updatedAt: 'Updated {time}', daily: 'Daily update', hourly: 'Hourly alerts', month: '', management: 'Management', statutory: 'Statutory', managementNote: 'Management view follows business-chain confirmation.', statutoryNote: 'Statutory view follows accounting recognition, including timing and tax adjustments.', unit: 'Unit: million RMB',
      unitLabels: { hundredMillion: ' ×100M', percent: '%', tenThousand: ' ×10K', days: ' days', risk: ' / 100' },
      trend: { title: '12-month operating trend', revenue: 'Revenue', margin: 'Gross margin', profit: 'Net profit' },
      alerts: { title: 'Exceptions', action: 'Priority actions' },
      funnel: { title: 'Revenue conversion funnel', business: 'Business view', contract: 'Contract', shipment: 'Shipment', receipt: 'Receipt', invoice: 'Invoice', recognized: 'Recognized', collection: 'Collected' },
      reconcile: { contract: 'Contract estimate variance', tax: 'Tax timing variance', timing: 'Period adjustment' },
      bridge: { title: 'Profit and cash bridges', profit: 'Profit bridge', cash: 'Cash bridge', profitBasis: 'Management profit', cashBasis: 'Operating cash', revenue: 'Revenue', cost: 'Cost', expense: 'Expense', finalProfit: 'Net profit', opening: 'Opening', operating: 'Operating', investment: 'Investing', financing: 'Financing', closing: 'Closing' },
      admin: 'Administrator', user: 'Standard user',
    },
    workbench: {
      updated: 'Synced {time} · exceptions pushed live', completed: 'Completed', handle: 'Handle', owner: 'Owner', due: 'Due', resultsHint: 'Open the read-only dashboard when operating results are needed.', openResults: 'Open operating results',
      todos: { title: 'Today’s tasks', empty: 'All tasks for today are complete' }, priority: { urgent: 'Urgent', high: 'High', normal: 'Normal' },
      projects: { title: 'Project progress' },
      communication: { title: 'Communication exceptions', events: 'exceptions', records: 'records', offline: 'offline', timeout: 'timeout' },
      approvals: { title: 'Pending approvals', pending: 'documents pending', purchase: 'Purchase requests', payment: 'Payments', expense: 'Expenses', open: 'Open approval flow' },
      milestones: { title: 'This week’s milestones' },
    },
    records: { title: 'Sample data', subtitle: 'Manage demo material records; changes last only until refresh.', add: 'New record', edit: 'Edit record', code: 'Material code', name: 'Material name', quantity: 'Quantity', actions: 'Actions', delete: 'Delete', cancel: 'Cancel', save: 'Save', deleteTitle: 'Delete record', deleteConfirm: 'Delete “{name}”? This cannot be undone.', saved: 'Saved successfully', deleted: 'Deleted successfully', validation: 'Enter a code, name, and a non-negative integer quantity.', empty: 'No records' },
    errors: { invalidCredentials: 'Incorrect username or password.', unauthorized: 'Your session has expired. Please sign in again.', forbidden: 'You do not have permission for this action.', invalidInput: 'The submitted data is invalid.', notFound: 'The requested resource was not found.', unknown: 'Something went wrong. Please try again.' },
    result: { forbidden: 'Access denied', forbiddenDescription: 'Your role does not have access to this page.', notFound: 'Page not found', notFoundDescription: 'Check the address or return to the overview.', back: 'Back to overview' },
  },
} as const

export type AppLocale = keyof typeof messages
export const LOCALE_KEY = 'erp-locale'
const storedLocale = localStorage.getItem(LOCALE_KEY)
const locale: AppLocale = storedLocale === 'en-US' ? 'en-US' : 'zh-CN'

export const i18n = createI18n({
  legacy: false,
  locale,
  fallbackLocale: 'zh-CN',
  messages,
})

export function errorMessage(code: string): string {
  const keys = ['invalidCredentials', 'unauthorized', 'forbidden', 'invalidInput', 'notFound'] as const
  const key = keys.find((item) => item === code) ?? 'unknown'
  return i18n.global.t(`errors.${key}`)
}
