# Process Notes

## /prd

- 完成了用户画像（游戏行业从业者，初学者，关注 AI 编程工程化方法论）
- 完成了 PRD 评审（消费指南 AI 爱好消费顾问）

## /spec

### 技术决策

1. **React + Vite + Tailwind CSS** — 用户无偏好，接受推荐，初学者友好，快速上手
2. **localStorage 存储** — 无服务器，数据本地持久化，换设备会丢但 hackathon 可接受
3. **AI API 用户自配置** — 用户自己配 URL 和 Key，灵活切换 provider
4. **结构化 JSON 指令** — AI 返回 `{ action: "add_to_wishlist", ... }`，前端解析执行
5. **AI 联网搜索** — AI 自带搜索能力，不额外接搜索 API
6. **localhost 访问** — 不做部署，本地跑通截图提交

### 栈选择理由

- React + Vite：最快出原型，热更新适合开发
- Tailwind CSS：手机端适配快，不需要写大量 CSS
- localStorage：hackathon 最简数据层，不需要后端服务

### 深化轮次

**第一轮深化：**
- AI 判断后直接操作数据（加/删心愿单），不需要用户确认 → **同意**
- 图片由 AI 返回 → **同意**
- System Prompt 由开发者写 → **同意**
- API 挂了显示"网络有点问题" → **同意**
- Onboarding 状态存 localStorage → **同意**

### 用户信心

- 技术栈：完全信任 agent 推荐，无特殊偏好
- 数据结构：完全交给 agent 设计
- 架构：听完直接说"可以可以，就这样吧"

### 有待优化的点

- System Prompt 需要实际跑起来看效果再调
- 产品图片 URL 可靠性未验证（需要占位图兜底）
- 省钱汇报的 AI 上下文设计还需要确认

## /checklist

### 排序决策

1. 脚手架和 localStorage 先行（所有功能的地基）
2. App 外壳 + 导航搭骨架（UI 基础）
3. Onboarding → 聊天 UI → AI 接入（核心对话链路）
4. 心愿单 → 资产列表（数据展示）
5. 设置页收尾（API 配置 + 省钱汇报）
6. Devpost 提交

### 构建偏好

- **模式：** 逐步构建（初学者，推荐逐步）
- **理解检查：** 开启
- **验证：** 每步验证
- **Git：** 每步 commit
- **讨论程度：** 多讨论

### 深化轮次

**第一轮深化（5 个问题）：**
- AI 接真 API 边跑边调，用户有 Minimax key → **同意**
- Onboarding 和聊天共用 MessageBubble，对话历史延续 → **同意**，用户特别提出要让体验更整体
- 心愿单/资产列表注入 system prompt：每次全量塞（简单方案）vs 多层加载 → **选简单方案**
- 截图用真实演示数据，用户自己扮演 → **同意**
- AI API + 指令解析拆成两步 → **同意**

**第二轮深化（5 个问题）：**
- 产品图片占位：用户提出用 AI 生成 shader/风格化图标 → 折中为 emoji 占位，风格化绘制留到以后
- Onboarding 数据采集：纯对话驱动 vs 加表单 → **坚持纯对话**，"提取不全是功能问题，不是体验问题"
- 省钱汇报上下文：用户提出增量摘要方案——每次省钱事件 AI 自动存摘要 → **采纳**，加入 save_saving_event 指令
- 资产手动添加：弹窗 vs 新页面 → **弹窗**
- Onboarding 阶段底部导航 → **隐藏**

### 用户信心

- 排序逻辑：快速接受，没有质疑
- 技术决策：信任 agent 建议，但增量摘要方案是用户主动提出的（较高级的设计思路）
- 纯对话体验：有强烈偏好，不愿为此加表单

## /build

### Step 1: 项目脚手架搭建

- 用 Vite 创建了 React 项目，安装了 Tailwind CSS v4（通过 @tailwindcss/vite 插件集成）
- 建立了 spec 定义的目录结构：components/、lib/、hooks/
- 清理了 Vite 默认模板代码，App.jsx 改为空白起点
- 安装了 Node.js 20（通过 nvm，环境原本没有 Node）
- 学习者验证：页面正常加载，标题显示，无控制台报错
- 理解检查：答对——Tailwind 通过 vite.config.js 插件集成

### Step 2: localStorage 工具层

- 实现了 `useLocalStorage.js` Hook，支持任意 key 的读写，JSON 序列化/反序列化，错误兜底
- 在 App.jsx 中添加了临时测试 UI（四个 key 的写入/清除按钮）
- 学习者验证：发现 assets key 初始写入时没出现（agent 漏写了 setAssets 调用），修复后确认正常
- 理解检查：选了"多个组件不同 key 会串数据"，实际正确答案是"永远不会出 bug，key 不会变"——解释了每个 Hook 实例有独立闭包，且 key 是字符串字面量不会变
- 学习者在验证时主动发现 bug，观察力不错

### Step 5: 聊天界面（纯 UI）

- 重写 Chat.jsx：加入固定输入栏、发送按钮、加载动画（三点跳动）、假回复循环
- 更新 App.jsx：把 setConversations 传给 Chat 组件
- 设计要点：calc(100vh - 4rem) 适配导航栏高度、useRef 存回复索引避免无意义渲染、空状态引导文案
- 学习者验证：确认气泡方向正确、spinner 显示、刷新后历史保留、自动滚动正常
- 理解检查：答对——useRef 不触发 re-render

### 清单概况

- 共 11 个步骤，每步 15-25 分钟
- 关键风险点：第 6 步（AI API 接入）、第 7 步（指令解析）
- 提交核心截图：AI 对话分析过程、心愿单卡片、省钱汇报
- Tagline："你的爱好消费助手，帮你规避消费陷阱，协助维持健康持久的个人爱好"

### Step 3: App 外壳 + 底部导航

- 创建了 Navigation 组件（4 个 tab：聊天/心愿单/资产/设置，emoji 图标 + 文字）
- 创建了 Chat、Wishlist、Assets、Settings 四个占位页面
- 重写 App.jsx：useState('chat') 管理 activeTab，switch 驱动内容区切换，移除了 step 2 的测试 UI
- 设计要点：max-w-md 限制手机宽度居中、pb-16 避免内容被固定导航遮挡
- Node 版本需要 20+（nvm use 20），之前默认是 18
- 学习者验证：确认四个 tab 切换正常、高亮正确、无页面刷新
- 理解检查：答对——activeTab 状态变化驱动内容区更新

### Step 4: Onboarding 全屏引导

- 创建了 MessageBubble 共用组件（用户右对齐蓝色、AI 左对齐白色，带时间戳）
- 创建了 Onboarding 全屏组件：fixed inset-0 覆盖整个页面，隐藏底部导航
- 设计了假回复逻辑（根据对话轮次返回不同的引导消息）和完成触发词（"开始吧"、"好了"等）
- 更新 App.jsx：通过 userProfile.onboardingComplete 条件渲染 Onboarding vs 正常 tab 界面
- 更新 Chat.jsx：从占位页面改为渲染 conversations 历史（复用 MessageBubble），解决了 onboarding 对话历史延续到聊天 tab 的问题
- 学习者验证：基本正确，发现 onboarding 完成后对话历史没有在聊天 tab 显示——agent 补充了 Chat 组件的 conversations 渲染后解决
- 理解检查：答对——localStorage 里 userProfile.onboardingComplete 变为 true 后不再显示 Onboarding
- 学习者主动发现"对话历史没有延续"的问题，观察力继续在线

### Step 6: AI API 调用 + 基本对话

- 创建 `src/lib/api.js`（封装 AI API 调用，OpenAI Chat Completions 格式，自动拼 `/chat/completions` 后缀）
- 创建 `src/lib/systemPrompt.js`（系统提示词生成，每次注入心愿单、资产列表、用户档案）
- 创建 `ApiConfigModal`（临时 API 配置弹窗，支持 URL / Key / 模型名，默认 MiniMax）
- 更新 Chat.jsx 和 Onboarding.jsx（替换假回复为真实 AI 调用，API 失败显示错误提示）
- 更新 MessageBubble.jsx（过滤 AI 回复中的 `<think ...>` 思考过程标签）
- 学习者验证：首次发送消息弹出配置弹窗，填入 MiniMax API Key 后 AI 正常回复；发现思考内容被显示，agent 修复后确认隐藏正常
- 理解检查：答对——系统提示词把心愿单数据作为上下文告诉了 AI
- 顺带修了 .gitignore 缺少 dist/ 的问题，清理了之前误提交的构建产物
- 学习者主动发现 think 标签显示问题，对细节敏感度不错

### Step 7: AI 指令解析 + 数据操作

- 创建 `src/lib/aiParser.js`：parseAIResponse 提取 JSON 指令 + executeActions 执行数据操作
- 支持 6 种 action：add_to_wishlist、remove_from_wishlist、add_to_assets、update_asset_status、save_saving_event、warn_duplicate
- 更新 systemPrompt.js：添加 JSON 指令格式说明和强制触发条件
- 添加 savingEvents localStorage key（省钱事件增量摘要）
- 修复两个 prompt 问题：① AI 不知道何时触发指令 → 加了明确触发条件 ② AI 根据对话上下文猜测心愿单内容 → 加了"只认系统提示词数据"的约束
- 学习者主动提出优化：AI 添加心愿单时在聊天气泡中插入内嵌卡片（可点击跳转心愿单 tab）→ 已实现
- 顺手把 Wishlist 占位页面接了真实数据（原本是 step 8 的工作）
- 学习者验证：确认心愿单数据正确写入 localStorage，内嵌卡片正常显示，心愿单 tab 正常展示
- 理解检查：答对主要理由（两种格式都可能，代码块更常见），补充了防误匹配的关键点
- 学习者观察力：主动发现 AI 编造心愿单内容的问题（A7C2 实际未写入但 AI 说有），定位准确

### Step 8: 心愿单页面

- Step 7 已搭好基础骨架（卡片网格、空状态、数据过滤），本步补全：图片加载+emoji 降级、空状态文案对齐 spec
- 初始方案用 hash 算 emoji，学习者指出"emoji 和商品没对应上"——改为让 AI 在 add_to_wishlist 指令中返回 emoji 字段
- 改动涉及三处：systemPrompt（加 emoji 字段）、aiParser（存 emoji）、Wishlist（用 item.emoji 替代 hash）
- 理解检查：答对——AI 更灵活，能处理新类型产品。核心洞察是代码映射表永远覆盖不全
- 学习者验证：确认通过，直接说"继续吧"

### Step 9: 资产列表页面

- 提取 ProductImage 为共享组件（Wishlist 和 Assets 共用）
- 构建 Assets 组件：卡片网格、手动添加弹窗（底部滑出）、归档切换（sold/returned 标签）、空状态引导
- 给 add_to_assets 的 AI 指令和 aiParser 加了 emoji 字段，和心愿单体验一致
- 学习者发现 emoji 不精准（Mac Mini 被AI选了🍎而不是💻）——在 systemPrompt 里加了"根据产品功能和类别选emoji，不按字面"的约束和反例
- 学习者验证：基本功能正常，emoji 问题修复后确认"问题不大"
- 理解检查：答对——ProductImage 提取是因为两个组件需要同样的逻辑

### Step 10: 设置页面

- 构建 Settings 组件三个区块：AI 配置（从临时弹窗迁移为正式表单）、关于（产品信息+技术栈标签）、省钱汇报
- 省钱汇报初始设计只依赖 savingEvents 数据源——学习者指出自己测试过心愿单和资产但无省钱记录，看不到生成按钮
- 修复两处：① 生成按钮始终可见（不依赖 savingEvents 非空）② 数据源拓宽到心愿单（活跃+已删除）、资产（活跃+归档）、对话历史
- 修复 think 标签未过滤的问题（复用 MessageBubble 的 stripThinking 逻辑）
- 学习者验证：确认功能正常
- 理解检查：选了 savingEvents（合理但非最优），正确答案是已删除的心愿单项——范围更广，覆盖所有"考虑过但放弃"的情况