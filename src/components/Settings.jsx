import { useState } from 'react'
import { callAI } from '../lib/api'

function stripThinking(text) {
  return text.replace(/<think[^>]*>[\s\S]*?<\/think>/g, '').trim()
}

export default function Settings({ apiConfig, setApiConfig, savingEvents, wishlist, assets, conversations }) {
  const [url, setUrl] = useState(apiConfig?.url || '')
  const [key, setKey] = useState(apiConfig?.key || '')
  const [model, setModel] = useState(apiConfig?.model || '')
  const [configSaved, setConfigSaved] = useState(false)

  const [report, setReport] = useState(null)
  const [isLoadingReport, setIsLoadingReport] = useState(false)

  function handleSaveConfig() {
    if (!url.trim() || !key.trim()) return
    setApiConfig({
      url: url.trim(),
      key: key.trim(),
      model: model.trim() || 'MiniMax-M2.7',
    })
    setConfigSaved(true)
    setTimeout(() => setConfigSaved(false), 2000)
  }

  async function generateReport() {
    if (!apiConfig?.url || !apiConfig?.key) return
    setIsLoadingReport(true)
    setReport(null)

    try {
      const parts = []

      if (savingEvents.length > 0) {
        const totalSaved = savingEvents.reduce((sum, e) => sum + (e.estimatedSaving || 0), 0)
        parts.push(`【明确的省钱记录】共 ${savingEvents.length} 次，总计 ¥${totalSaved}`)
        parts.push(savingEvents.map((e) => `- ${e.product || '某产品'}：${e.summary}（节省约 ¥${e.estimatedSaving}）`).join('\n'))
      }

      const activeWishlist = wishlist.filter((w) => !w.deletedAt)
      if (activeWishlist.length > 0) {
        parts.push(`\n【当前心愿单（还在考虑中的产品）】`)
        parts.push(activeWishlist.map((w) => `- ${w.name}（¥${w.price || '未知'}）`).join('\n'))
      }

      const removedWishlist = wishlist.filter((w) => w.deletedAt)
      if (removedWishlist.length > 0) {
        parts.push(`\n【已从心愿单移除的产品（可能放弃了购买）】`)
        parts.push(removedWishlist.map((w) => `- ${w.name}（¥${w.price || '未知'}）`).join('\n'))
      }

      const activeAssets = assets.filter((a) => a.status === 'active')
      const archivedAssets = assets.filter((a) => a.status !== 'active')
      if (activeAssets.length > 0) {
        parts.push(`\n【已购买资产】`)
        parts.push(activeAssets.map((a) => `- ${a.name}（¥${a.price || '未知'}）${a.reason ? '，理由：' + a.reason : ''}`).join('\n'))
      }
      if (archivedAssets.length > 0) {
        parts.push(`\n【已归档资产（退货/售出）】`)
        parts.push(archivedAssets.map((a) => `- ${a.name}（${a.status === 'sold' ? '已售出' : '已退货'}）`).join('\n'))
      }

      const recentChats = conversations.filter((m) => m.role === 'user').slice(-10)
      if (recentChats.length > 0) {
        parts.push(`\n【近期用户对话摘要（最近 10 条用户消息）】`)
        parts.push(recentChats.map((m) => `- ${m.content}`).join('\n'))
      }

      const dataContext = parts.length > 0 ? parts.join('\n') : '暂无任何消费相关数据。'

      const prompt = `你是一个爱好消费顾问。请根据以下用户的消费数据生成一份简短有趣的个性化汇报。

${dataContext}

要求：
1. 用亲切鼓励的语气，像朋友聊天一样
2. 总结用户的消费概况：考虑过什么、买了什么、放弃了什么
3. 如果有明确的省钱记录，算出省了多少钱
4. 如果没有明确的省钱记录，从心愿单变化、资产购买等数据中推断用户的消费习惯
5. 最后给一个关于消费习惯的小建议
6. 控制在 200 字以内，不要用列表格式，用自然段落`

      const result = await callAI({
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: '请生成我的省钱汇报' },
        ],
        apiUrl: apiConfig.url,
        apiKey: apiConfig.key,
        model: apiConfig.model,
      })

      setReport(stripThinking(result))
    } catch {
      setReport('生成汇报失败，请检查网络连接和 API 配置。')
    } finally {
      setIsLoadingReport(false)
    }
  }

  return (
    <div className="p-4 space-y-4">
      {/* AI 配置 */}
      <section className="bg-white rounded-xl p-4 border border-gray-100">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">AI 配置</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">API URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.minimaxi.com/v1"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">模型名称</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="MiniMax-M2.7"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">API Key</label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-..."
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <button
            onClick={handleSaveConfig}
            disabled={!url.trim() || !key.trim()}
            className={`w-full rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              configSaved
                ? 'bg-green-500 text-white'
                : 'bg-blue-500 text-white disabled:opacity-40 disabled:cursor-not-allowed active:bg-blue-600'
            }`}
          >
            {configSaved ? '✓ 已保存' : '保存配置'}
          </button>
        </div>
      </section>

      {/* 省钱汇报 */}
      <section className="bg-white rounded-xl p-4 border border-gray-100">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">💰 省钱汇报</h2>
        {savingEvents.length > 0 && (
          <div className="mb-3">
            <p className="text-2xl font-bold text-blue-500">
              ¥{savingEvents.reduce((s, e) => s + (e.estimatedSaving || 0), 0).toLocaleString()}
            </p>
            <p className="text-xs text-gray-400">
              累计 {savingEvents.length} 次理性消费
            </p>
          </div>
        )}

        {savingEvents.length === 0 && !report && (
          <p className="text-xs text-gray-300 mb-3">和 AI 聊聊想买的东西，它会帮你理性消费</p>
        )}

        {report && (
          <div className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 mb-3 whitespace-pre-wrap leading-relaxed">
            {report}
          </div>
        )}

        <button
          onClick={generateReport}
          disabled={isLoadingReport}
          className="w-full bg-gray-800 text-white rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-40 active:bg-gray-900"
        >
          {isLoadingReport ? '正在生成...' : '生成我的省钱汇报'}
        </button>
      </section>

      {/* 关于 */}
      <section className="bg-white rounded-xl p-4 border border-gray-100">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">关于</h2>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-gray-800">消费指南 — AI 爱好消费顾问</p>
          <p className="text-xs text-gray-400">v1.0.0</p>
          <p className="text-xs text-gray-400 mt-2 leading-relaxed">
            你的爱好消费助手，帮你规避消费陷阱，协助维持健康持久的个人爱好。
          </p>
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {['React', 'Vite', 'Tailwind CSS'].map((tag) => (
              <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{tag}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
