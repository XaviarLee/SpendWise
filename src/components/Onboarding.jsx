import { useState, useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble'
import ApiConfigModal from './ApiConfigModal'
import { callAI } from '../lib/api'
import { buildSystemPrompt } from '../lib/systemPrompt'
import { parseAIResponse } from '../lib/aiParser'

const ONBOARDING_COMPLETE_KEYWORDS = ['开始吧', '好了', '就这样', '够了', '差不多了']

const AI_INTRO_MESSAGE = {
  id: crypto.randomUUID(),
  role: 'assistant',
  content:
    '嗨！我是你的爱好消费顾问 🎯\n\n我可以帮你分析想买的东西到底值不值得买，避免冲动消费吃灰。\n\n先聊聊——你平时有什么爱好？有什么想买的东西吗？',
  timestamp: Date.now(),
}

export default function Onboarding({ conversations, setConversations, completeOnboarding, wishlist, assets, userProfile, apiConfig, setApiConfig }) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showConfig, setShowConfig] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  const messages = conversations.length === 0 ? [AI_INTRO_MESSAGE] : conversations

  useEffect(() => {
    if (conversations.length === 0) {
      setConversations([AI_INTRO_MESSAGE])
    }
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  function checkOnboardingComplete(text) {
    return ONBOARDING_COMPLETE_KEYWORDS.some((kw) => text.includes(kw))
  }

  async function handleSend() {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    if (!apiConfig?.url || !apiConfig?.key) {
      setShowConfig(true)
      return
    }

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    }

    const newHistory = [...messages, userMessage]
    setConversations(newHistory)
    setInput('')
    setIsLoading(true)
    setError(null)

    try {
      const systemPrompt = buildSystemPrompt({ wishlist, assets, userProfile, context: 'onboarding' })
      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...newHistory.map((msg) => ({ role: msg.role, content: msg.content })),
      ]

      const rawReply = await callAI({
        messages: apiMessages,
        apiUrl: apiConfig.url,
        apiKey: apiConfig.key,
        model: apiConfig.model,
      })

      const { displayText } = parseAIResponse(rawReply)

      const aiMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: displayText,
        timestamp: Date.now(),
      }

      const withReply = [...newHistory, aiMessage]
      setConversations(withReply)
      setIsLoading(false)

      if (checkOnboardingComplete(trimmed)) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        completeOnboarding()
      }
    } catch {
      setIsLoading(false)
      setError('网络有点问题，稍等再试')
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="fixed inset-0 max-w-md mx-auto bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-2">
        <span className="text-xl">🎯</span>
        <div>
          <p className="text-sm font-semibold text-gray-800">消费指南</p>
          <p className="text-xs text-gray-400">让我先了解你</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} role={msg.role} content={msg.content} timestamp={msg.timestamp} />
        ))}
        {isLoading && (
          <div className="flex justify-start mb-3">
            <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-sm px-4 py-2.5">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        {error && (
          <div className="text-center my-2">
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="说说你的爱好..."
            className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm focus:outline-none focus:border-blue-400"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="bg-blue-500 text-white rounded-full px-4 py-2 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed active:bg-blue-600"
          >
            发送
          </button>
        </div>
      </div>

      {showConfig && (
        <ApiConfigModal
          apiConfig={apiConfig}
          setApiConfig={setApiConfig}
          onClose={() => setShowConfig(false)}
        />
      )}
    </div>
  )
}
