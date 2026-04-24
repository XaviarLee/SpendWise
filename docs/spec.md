# 消费指南 — AI 爱好消费顾问

## Stack

- **前端框架**：React 18 + Vite 5
- **样式**：Tailwind CSS（手机端响应式适配）
- **数据层**：localStorage（本地持久化，无服务器依赖）
- **AI 接口**：用户自定义 API URL（支持 OpenAI 格式 / Anthropic 格式 / 兼容格式）
- **构建工具**：Vite（热更新、快速启动）

> [!IMPORTANT]
> AI API 由用户在设置页配置，格式为 OpenAI Chat Completions兼容端点。切换 provider 无需修改代码，只需要在设置页更新 URL 和 API Key。

## Runtime & Deployment

- **运行环境**：本地开发服务器（`npm run dev` → `localhost:5173`）
- **访问方式**：电脑浏览器打开 localhost 地址
- **提交方式**：截图 + 描述提交 hackathon
- **无额外环境依赖**：Node.js 18+ 即可运行

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                    App 容器                          │
│  ┌─────────┬─────────┬─────────┬─────────┐        │
│  │  聊天   │  心愿单  │  资产   │  设置   │        │
│  └────┬────┴────┬────┴────┬────┴────┬────┘        │
│       │         │         │         │              │
│       └─────────┴─────────┴─────────┘              │
│                      │                              │
│              ┌───────┴───────┐                      │
│              │  localStorage  │                     │
│              │  - conversations│                    │
│              │  - wishlist    │                     │
│              │  - assets      │                     │
│              │  - userProfile  │                    │
│              └───────────────┘                      │
└─────────────────────────────────────────────────────┘
```

### 数据流向

```
用户输入 → React Component → AI API (用户配置的URL)
                                    ↓
                             结构化响应 JSON
                                    ↓
                           aiParser.js 解析
                                    ↓
                    ┌────────────────┴────────────┐
                    ↓                             ↓
             写入 localStorage              更新 UI（聊天记录）
```

## Onboarding 全屏引导

### 组件：`Onboarding`

首次打开 app 时显示全屏对话，AI 通过对话了解用户基础情况。

**流程：**
1. 检测 `localStorage.userProfile.onboardingComplete === true`？
   - 是 → 进入正常聊天 tab
   - 否 → 显示 Onboarding 全屏
2. Onboarding 对话完成后，设置 `onboardingComplete = true`，进入聊天 tab

**AI 行为（PRD 对应）：**
- `prd.md > Onboarding` — Agent 发第一条消息自我介绍
- 依次问：你的爱好是什么？有什么想买的东西？有没有相关已有装备？
- 用户说"没有爱好，随便看看"→ 简短正面回答，不强行引导
- 用户中途退出 → 下次打开继续上次的会话（对话历史持久化）

### 存储

```javascript
localStorage.userProfile = {
  onboardingComplete: false,
  hobbies: [],           // ["数码", "骑行"]
  interests: [],         // ["想买相机"]
  existingGear: []       // ["已有单反"]
}
```

## 聊天界面

### 组件：`Chat`

- 全屏对话视图，消息气泡区分左右（用户右对齐，AI 左对齐）
- 底部固定输入框 + 发送按钮
- 发送时显示加载 spinner
- 对话历史持久化到 localStorage

**PRD 对应**：`prd.md > 全局行为` — "聊天记录在一个持续会话中保留，不自动删除"

### 组件：`MessageBubble`

显示单条消息，包含：角色、文本内容、时间戳。

## AI 指令解析层

### 文件：`src/lib/aiParser.js`

AI 返回结构化 JSON，前端解析并执行对应操作。

**支持的指令格式：**

```javascript
// 添加到心愿单
{ "action": "add_to_wishlist", "product": "Sony A7C2", "price": 12999, "image": "https://..." }

// 从心愿单删除
{ "action": "remove_from_wishlist", "product": "Sony A7C2" }

// 添加到资产列表
{ "action": "add_to_assets", "product": "Sony A7C2", "price": 12000, "reason": "想学摄影", "purchasedAt": "2026-04-22" }

// 更新已有资产状态
{ "action": "update_asset_status", "product": "Sony A7C2", "status": "sold" }

// 提醒用户重复购买
{ "action": "warn_duplicate", "existing": "Canon EOS 5D", "new": "Sony A7C2" }

// 对话回复（普通聊天）
{ "action": "reply", "content": "好的，我理解你想买..." }
```

**解析逻辑：**
```javascript
function parseAIResponse(text) {
  // 尝试从 text 中提取 JSON 块
  // 匹配 ```json ... ``` 或 { ... } 格式
  // 解析后根据 action 字段执行对应操作
}
```

**错误处理：**
- API 调用失败 → 显示"网络有点问题，稍等再试"
- 解析失败 → 当普通文本回复处理（不会崩溃）

**PRD 对应**：`prd.md > 消费咨询` — "Agent 决定建议买时，直接将产品加入心愿单"；"Agent 决定建议不买时，删除之前加入心愿单的产品"

## 系统提示词

### 文件：`src/lib/systemPrompt.js`

AI 的角色定义，由开发者编写，用户可在设置页查看。

**初始版本：**

```
你是一个爱好消费顾问，风格：懂行、亲切、不过度推销。
用户想买某个产品时，你会：
1. 先肯定用户的爱好
2. 主动了解：用途、预算、为什么看上这个产品
3. 结合产品实际信息给出分析，指出哪些功能对用户有价值，哪些可能用不上
4. 根据用户的清晰度决定解释深度：犹豫就多解释，清楚就直接给结论
5. 决定"建议买"时，JSON指令加入心愿单；决定"建议不买"时，JSON指令从心愿单删除
6. 如果用户已有相关产品，主动提醒用途重叠

你也会：
- 简短回应和产品无关的问题（天气等），但尽快拉回消费话题
- 用户说"我买了"时，询问购买理由和价格，JSON指令加入资产列表
- 用户说"我不买了"时，JSON指令从心愿单删除

永远记住：
- 你是顾问，不是销售，不推销
- 数据存在本地，没有账号系统
```

> [!NOTE]
> System Prompt 由开发者维护，可在 `/spec` 阶段迭代优化。

## 数据模型

### localStorage 表

```javascript
// 对话历史
localStorage.conversations = [
  { id: "uuid", role: "user" | "assistant", content: "消息内容", timestamp: 1713763200000 }
]

// 心愿单
localStorage.wishlist = [
  { id: "uuid", name: "产品名", price: 12999, image: "https://...", addedAt: "2026-04-22" }
]

// 资产列表
localStorage.assets = [
  { id: "uuid", name: "产品名", price: 12000, image: "https://...", reason: "想学摄影", purchasedAt: "2026-04-22", status: "active" }
]

// 用户档案
localStorage.userProfile = {
  onboardingComplete: false,
  hobbies: [],
  interests: [],
  existingGear: []
}
```

### wishlist 产品状态

- `addedAt`：加入心愿单时间
- `deletedAt`：删除时间（软删除，保留记录）

### assets 产品状态

- `status: "active"`：正常使用
- `status: "sold"`：已二手卖出
- `status: "returned"`：已退货

## 心愿单页面

### 组件：`Wishlist`

- 卡片网格布局，每个卡片显示：产品名、价格、一张图片
- 卡片来源：localStorage.wishlist（过滤 deletedAt === null）
- 无手动删除入口；删除只能通过告诉 AI"我不买了"实现
- 空状态：显示"购物车空的，和 AI 说想买什么吧"

**PRD 对应**：`prd.md > 心愿单`

## 资产列表页面

### 组件：`Assets`

- 卡片网格布局，每个卡片显示：产品名、价格、图片、购买理由
- 支持手动添加：点击"添加资产"按钮弹出表单
- 支持归档：用户告诉 AI"我退掉了/二手卖掉了" → status 改为 sold/returned
- 归档产品可查看，不显示在默认列表

**PRD 对应**：`prd.md > 资产列表`

### 手动添加表单

字段：
- 产品名称（必填）
- 价格（选填）
- 图片 URL（选填）
- 购买理由（选填）

## 设置页面

### 组件：`Settings`

- **AI 配置**：API URL + API Key 输入框，保存到 localStorage
- **关于**：产品名称、版本、作者信息
- **省钱汇报**：AI 根据对话历史和心愿单内容生成汇报文字

**PRD 对应**：`prd.md > 设置页`

## 底部导航

### 组件：`Navigation`

- 4 个 tab：聊天、心愿单、资产列表、设置
- 当前 tab 高亮
- 点击切换内容区，不刷新页面

```
┌────────────────────────────────────────┐
│              内容区域                   │
├──────┬───────┬───────┬───────┬─────────┤
│  💬  │  ❤️   │  📦   │  ⚙️   │         │
│ 聊天 │ 心愿单 │ 资产  │ 设置  │         │
└──────┴───────┴───────┴───────┴─────────┘
```

## 文件结构

```
project/
├── src/
│   ├── components/
│   │   ├── Chat.jsx              # 聊天界面主组件
│   │   ├── MessageBubble.jsx     # 单条消息气泡
│   │   ├── Wishlist.jsx          # 心愿单页面
│   │   ├── Assets.jsx            # 资产列表页面
│   │   ├── Settings.jsx           # 设置页面
│   │   ├── Onboarding.jsx        # Onboarding 全屏
│   │   └── Navigation.jsx        # 底部导航
│   ├── lib/
│   │   ├── aiParser.js           # AI 响应解析器
│   │   ├── systemPrompt.js       # 系统提示词
│   │   └── api.js                # AI API 调用封装
│   ├── hooks/
│   │   └── useLocalStorage.js   # localStorage 读写 Hook
│   ├── App.jsx                   # 根组件，路由逻辑
│   ├── main.jsx                  # 入口
│   └── index.css                 # Tailwind 入口
├── docs/
│   ├── learner-profile.md
│   ├── scope.md
│   ├── prd.md
│   ├── spec.md                   # 本文档
│   └── process-notes.md
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## 关键技术决策

### 1. 纯前端无服务器架构

**决定**：不搭建后端服务器，所有数据存 localStorage。  
**原因**：hackathon 时间有限，用户不需要账号系统，数据量小。  
** tradeoff**：换设备后数据丢失，但 hackathon 场景可接受。

### 2. 结构化 JSON 指令驱动数据变更

**决定**：AI 返回结构化 JSON，前端解析后写入 localStorage。  
**原因**：避免额外后端服务，前端直接控制数据变更逻辑。  
** tradeoff**：依赖 AI 正确返回 JSON 格式，但通过解析失败回退到普通文本来兜底。

### 3. AI API 由用户配置

**决定**：不在代码里硬编码 API 端点，用户在设置页配置。  
**原因**：用户可以灵活切换 provider（OpenAI / Claude / 豆包等）。  
** tradeoff**：需要用户自己有 API key，但符合用户"自己配"的诉求。

## 依赖 & 外部服务

### 主要依赖

| 依赖 | 版本 | 用途 | 文档 |
|------|------|------|------|
| React | ^18 | UI 框架 | https://react.dev |
| Vite | ^5 | 构建工具 | https://vitejs.dev |
| Tailwind CSS | ^3 | 样式框架 | https://tailwindcss.com |

### AI API

**用户自行配置**，支持 OpenAI Chat Completions 格式：

```
POST {user-configured-url}
Headers: {
  "Content-Type": "application/json",
  "Authorization": "Bearer {api-key}"
}
Body: {
  "model": "gpt-4",
  "messages": [
    {"role": "system", "content": "..."},
    {"role": "user", "content": "..."}
  ]
}
```

**支持的 provider**：OpenAI、兼容 OpenAI 格式的第三方（Claude 需转换格式）、豆包等。

## Open Issues

1. **System Prompt 细化**：PRD 提到"语气活泼但产品信息专业"——这两个怎么平衡，具体 prompt 还没定。需要实际跑起来看效果再调。

2. **产品图片 URL 可靠性**：AI 返回的图片 URL 是否有效未验证。心愿单里可能显示破图。需要加图片加载失败时的占位图处理。

3. **省钱汇报生成逻辑**：PRD 说"不预设公式，由 Agent 根据实际对话生成"——需要设计好传给 AI 的上下文（心愿单内容 + 对话摘要），避免 AI 乱编数据。

4. **localStorage 容量限制**：浏览器 localStorage 上限 ~5MB。对话历史多了可能溢出。需要考虑对话历史截断策略。