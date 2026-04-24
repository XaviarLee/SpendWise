import { useState } from 'react'

export default function ApiConfigModal({ apiConfig, setApiConfig, onClose }) {
  const [url, setUrl] = useState(apiConfig?.url || 'https://api.minimaxi.com/v1')
  const [key, setKey] = useState(apiConfig?.key || '')
  const [model, setModel] = useState(apiConfig?.model || 'MiniMax-M2.7')

  function handleSave() {
    if (!url.trim() || !key.trim()) return
    setApiConfig({ url: url.trim(), key: key.trim(), model: model.trim() || 'MiniMax-M2.7' })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">配置 AI 接口</h2>
        <p className="text-sm text-gray-500 mb-4">
          填入你的 API 地址和密钥，支持 OpenAI Chat Completions 兼容格式的端点。
        </p>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">API URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://api.openai.com/v1/chat/completions"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">模型名称</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="MiniMax-M2.7"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
            <input
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={!url.trim() || !key.trim()}
          className="mt-5 w-full bg-blue-500 text-white rounded-lg px-4 py-2.5 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed active:bg-blue-600"
        >
          保存
        </button>
      </div>
    </div>
  )
}
