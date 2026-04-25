import { useState } from 'react'
import { callAI } from '../lib/api'

export default function Settings({ apiConfig, setApiConfig, savingEvents }) {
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
      const eventsText = savingEvents.length > 0
        ? savingEvents.map((e) => `- ${e.product || '某产品'}：${e.summary}（节省约 ¥${e.estimatedSaving}）`).join('\n')
        : '暂无记录'

      const totalSaved = savingEvents.reduce((sum, e) => sum + (e.estimatedSaving || 0), 0)

      const prompt = `你是一个爱好消费顾问。请根据以下省钱数据给用户生成一份简短有趣的个性化汇报。

省钱事件记录：
${eventsText}

总计节省金额：¥${totalSaved}

要求：
1. 用亲切鼓励的语气，像朋友聊天一样
2. 先总结省了多少钱
3. 每次省钱事件简短回顾（一两句话）
4. 最后给一个关于消费习惯的小建议
5. 控制在 150 字以内`

      const result = await callAI({
        messages: [
          { role: 'system', content: prompt },
          { role: 'user', content: '请生成我的省钱汇报' },
        ],
        apiUrl: apiConfig.url,
        apiKey: apiConfig.key,
        model: apiConfig.model,
      })

      setReport(result)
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
        {savingEvents.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-3xl mb-2">🛡️</p>
            <p className="text-sm text-gray-400">还没有省钱记录</p>
            <p className="text-xs text-gray-300 mt-1">和 AI 聊聊想买的东西，它会帮你理性消费</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-2xl font-bold text-blue-500">
                  ¥{savingEvents.reduce((s, e) => s + (e.estimatedSaving || 0), 0).toLocaleString()}
                </p>
                <p className="text-xs text-gray-400">
                  累计 {savingEvents.length} 次理性消费
                </p>
              </div>
            </div>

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
          </div>
        )}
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
