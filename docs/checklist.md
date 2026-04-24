# Build Checklist

## Build Preferences

- **Build mode:** Step-by-step
- **Comprehension checks:** Yes
- **Git:** Commit after each item with message: `Complete step N: [title]`
- **Verification:** Yes — per-item. Learner runs the app after each step and confirms what they see.
- **Check-in cadence:** Learning-driven — 多讨论，每一步都会聊清楚做了什么。

## Checklist

- [x] **1. 项目脚手架搭建**
  Spec ref: `spec.md > Stack` & `spec.md > 文件结构`
  What to build: 用 Vite 创建 React 项目，安装配置 Tailwind CSS，建立 spec 中定义的文件结构骨架（components/、lib/、hooks/ 目录，App.jsx、main.jsx、index.css 入口文件）。配置 vite.config.js、tailwind.config.js、postcss.config.js。确保 `npm run dev` 能启动，页面显示空白 React app。
  Acceptance: `npm run dev` 启动无报错，localhost:5173 显示空白页面，Tailwind class 生效。
  Verify: Run `npm run dev`，打开浏览器确认页面加载正常，无控制台报错。

- [x] **2. localStorage 工具层**
  Spec ref: `spec.md > 数据模型` & `spec.md > Runtime & Deployment`
  What to build: 实现 `useLocalStorage.js` Hook，支持对 conversations、wishlist、assets、userProfile 四个 key 的读写。封装 localStorage 操作（getItem、setItem、removeItem），处理 JSON 序列化/反序列化。初始化默认数据结构（空数组和空对象）。
  Acceptance: 在浏览器控制台能通过 Hook 正确读写 localStorage 的四个数据键，刷新页面后数据不丢失。
  Verify: 在 App.jsx 中临时调用 Hook 读写测试数据，打开浏览器 DevTools > Application > localStorage 确认数据正确存储。

- [x] **3. App 外壳 + 底部导航**
  Spec ref: `spec.md > 底部导航`
  What to build: 实现 Navigation 组件（4 个 tab：聊天、心愿单、资产列表、设置）和 App.jsx 根组件的路由逻辑（状态驱动 tab 切换，不刷新页面）。底部导航固定，内容区随 tab 切换。每个 tab 页面先放占位文字。
  Acceptance: 底部显示 4 个 tab 图标和文字，点击切换内容区，当前 tab 高亮。页面不刷新。
  Verify: Run dev server，点击每个 tab 确认内容区切换正常，当前 tab 有高亮效果。

- [x] **4. Onboarding 全屏引导**
  Spec ref: `spec.md > Onboarding 全屏引导`
  What to build: 实现 Onboarding 组件和 MessageBubble 组件（共用组件）。Onboarding 为全屏对话界面，隐藏底部导航。检测 `userProfile.onboardingComplete`——false 显示 Onboarding，true 进入聊天 tab。Onboarding 完成后设置 `onboardingComplete = true`，对话历史保留到 conversations 中延续到聊天。纯对话驱动，无表单。
  Acceptance: 首次打开显示全屏 Onboarding 界面，有消息气泡和输入框。底部导航不可见。完成 onboarding 后导航出现，默认停在聊天 tab，之前的对话历史在聊天中可见。刷新页面后不再显示 Onboarding。
  Verify: 清除 localStorage，刷新页面确认进入 Onboarding 全屏。输入几条消息后模拟完成 onboarding，确认导航出现、聊天 tab 可见、对话历史保留。再次刷新确认不再进入 Onboarding。

- [x] **5. 聊天界面（纯 UI）**
  Spec ref: `spec.md > 聊天界面`
  What to build: 实现 Chat 组件——全屏对话视图，复用 MessageBubble 组件。底部固定输入框 + 发送按钮。消息气泡区分左右（用户右对齐，AI 左对齐）。发送时显示加载 spinner。暂时用硬编码的假回复模拟 AI。对话历史持久化到 localStorage。
  Acceptance: 用户输入消息后显示在右侧气泡，假回复显示在左侧气泡。有加载 spinner。刷新页面后对话历史保留。
  Verify: Run dev server，进入聊天 tab，发送几条消息，确认气泡方向正确、spinner 出现、刷新后历史不丢失。

- [ ] **6. AI API 调用 + 基本对话**
  Spec ref: `spec.md > AI API` & `spec.md > 系统提示词`
  What to build: 实现 `api.js`（封装 AI API 调用，支持用户配置的 URL 和 Key，OpenAI Chat Completions 格式）。实现 `systemPrompt.js`（初始版系统提示词）。在设置页之前先做一个简单的 API 配置入口（输入 URL + Key，保存到 localStorage）。替换聊天界面的假回复为真实 AI 调用。每次 API 调用把完整的心愿单和资产列表注入 system prompt。API 失败显示"网络有点问题，稍等再试"。
  Acceptance: 配置 Minimax API URL + Key 后，聊天界面能和 AI 进行真实多轮对话。AI 回复显示在左侧气泡。API 失败有错误提示。
  Verify: 配置 Minimax API key，发送消息确认 AI 正常回复。故意输入错误 key 确认错误提示正常显示。

- [ ] **7. AI 指令解析 + 数据操作**
  Spec ref: `spec.md > AI 指令解析层`
  What to build: 实现 `aiParser.js`——解析 AI 返回的结构化 JSON 指令。支持的 action：add_to_wishlist、remove_from_wishlist、add_to_assets、update_asset_status、warn_duplicate、save_saving_event、reply。解析失败回退为普通文本。更新 systemPrompt.js 指导 AI 正确返回 JSON 指令格式。
  Acceptance: AI 建议买某产品时，产品自动出现在心愿单数据中（可通过 DevTools 确认）。AI 建议不买时，产品从心愿单删除。省钱事件被增量摘要保存。解析失败时 app 不崩溃，当普通文本显示。
  Verify: 在聊天中让 AI 推荐一个产品，打开 DevTools > localStorage 确认 wishlist 数据更新。再让 AI 建议不买，确认数据变化。

- [ ] **8. 心愿单页面**
  Spec ref: `spec.md > 心愿单页面`
  What to build: 实现 Wishlist 组件——卡片网格布局（手机端响应式），每张卡片显示产品名、价格、emoji 占位图（图片 URL 加载失败时显示 emoji）。数据来源：localStorage.wishlist（过滤 deletedAt === null）。空状态显示"购物车空的，和 AI 说想买什么吧"。无手动删除按钮。
  Acceptance: 心愿单 tab 显示卡片列表，每张卡片有产品名、价格、emoji。空状态有引导文案。无法手动删除。和 AI 聊天后心愿单实时更新。
  Verify: 通过聊天添加一个产品到心愿单，切换到心愿单 tab 确认卡片出现。回到聊天删除产品，切换回心愿单确认消失。

- [ ] **9. 资产列表页面**
  Spec ref: `spec.md > 资产列表页面`
  What to build: 实现 Assets 组件——卡片网格布局，每张卡片显示产品名、价格、emoji 占位图、购买理由。支持手动添加：点击"添加资产"按钮弹出弹窗表单（产品名必填，价格/图片/理由选填）。支持归档：用户告诉 AI 后 status 改为 sold/returned，归档产品可查看但不显示在默认列表。空状态显示引导页 + "添加资产"按钮。
  Acceptance: 资产列表 tab 显示已有资产卡片。弹窗表单能手动添加资产并保存到 localStorage。归档产品不显示在默认列表但可查看。空状态有引导。通过聊天让 AI 添加/归档资产也能正常工作。
  Verify: 手动添加一个资产确认卡片出现。通过聊天让 AI 归档一个资产，确认从列表消失。查看归档列表确认数据仍在。

- [ ] **10. 设置页面**
  Spec ref: `spec.md > 设置页面`
  What to build: 实现 Settings 组件，包含三个区块：① AI 配置（API URL + API Key 输入框，保存到 localStorage）② 关于（产品名称、版本、作者信息）③ 省钱汇报（读取 save_saving_event 摘要，发送给 AI 生成个性化汇报内容）。完善 API 配置 UI（从第 6 步的临时入口迁移到正式设置页）。
  Acceptance: 设置 tab 显示三个区块。能修改并保存 API 配置。省钱汇报显示 AI 生成的个性化内容（基于之前积累的省钱事件摘要）。
  Verify: 在设置页修改 API Key 保存，回到聊天确认仍然正常工作。点击省钱汇报确认 AI 生成了内容。

- [ ] **11. 提交 Devpost**
  Spec ref: `prd.md > What We're Building`（核心提交故事）
  What to build: 准备并提交 Devpost。步骤：① 创建 GitHub 仓库，初始化 git，推送代码 ② 准备演示数据——扮演用户走一遍完整流程（onboarding → 聊产品 → 加心愿单 → 确认购买 → 省钱汇报）③ 截取核心截图（AI 对话分析过程、心愿单卡片列表、省钱汇报页面）④ 在 Devpost 填写提交：项目名称 "消费指南——AI 爱好消费顾问"，tagline "你的爱好消费助手，帮你规避消费陷阱，协助维持健康持久的个人爱好"，用 scope.md 和 prd.md 素材写项目描述，添加 built-with 标签（React、Vite、Tailwind CSS），上传截图和 docs/ 文件夹产物，链接 GitHub 仓库。
  Acceptance: Devpost 提交页面上线，包含项目名称、tagline、完整描述、built-with 标签、截图、docs 产物、仓库链接。所有必填字段完整。
  Verify: 打开 Devpost 提交页面确认绿色 "Submitted" 标记出现。读一遍项目描述——一个完全不了解你项目的人能看懂这是什么、为什么做吗？
