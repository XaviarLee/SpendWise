import { useState, useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble'
import ApiConfigModal from './ApiConfigModal'
import { callAI } from '../lib/api'
import { buildSystemPrompt } from '../lib/systemPrompt'
import { parseAIResponse, executeActions } from '../lib/aiParser'

export default function Chat({ conversations, setConversations, wishlist, setWishlist, assets, setAssets, savingEvents, setSavingEvents, userProfile, apiConfig, setApiConfig, onTabChange }) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showConfig, setShowConfig] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversations, isLoading])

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

    const newHistory = [...conversations, userMessage]
    setConversations(newHistory)
    setInput('')
    setIsLoading(true)
    setError(null)

    try {
      const systemPrompt = buildSystemPrompt({ wishlist, assets, userProfile })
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

      const { displayText, actions } = parseAIResponse(rawReply)

      let wishlistItem = null
      if (actions.length > 0) {
        executeActions(actions, { setWishlist, setAssets, setSavingEvents })
        const addAction = actions.find((a) => a.action === 'add_to_wishlist')
        if (addAction) {
          wishlistItem = { name: addAction.product, price: addAction.price || null }
        }
      }

      const aiMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: displayText,
        wishlistItem,
        timestamp: Date.now(),
      }

      setConversations([...newHistory, aiMessage])
    } catch {
      setError('网络有点问题，稍等再试')
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {conversations.length === 0 && !isLoading && (
          <div className="text-center text-gray-400 mt-12">
            <p className="text-3xl mb-3">💬</p>
            <p className="text-sm">和 AI 聊聊你想买的东西吧</p>
          </div>
        )}
        {conversations.map((msg) => (
          <MessageBubble key={msg.id} role={msg.role} content={msg.content} timestamp={msg.timestamp} wishlistItem={msg.wishlistItem} onJumpToWishlist={() => onTabChange('wishlist')} />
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

      {/* Input bar */}
      <div className="bg-white border-t border-gray-200 px-4 py-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="想买什么？聊聊..."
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
