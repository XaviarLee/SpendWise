import { useState, useRef, useEffect } from 'react'
import MessageBubble from './MessageBubble'

const FAKE_REPLIES = [
  '好的，说说你想买什么？我帮你分析一下值不值得入手 😊',
  '听起来不错！你的预算大概多少？主要想用它做什么？',
  '这个价格区间的选择还挺多的，你更看重哪方面——性能、便携性还是性价比？',
  '我帮你对比了一下，这个价位有几个不错的选择。你能告诉我你之前用过类似的产品吗？',
  '明白了，根据你的需求，我觉得可以先考虑清楚再决定。还有什么想了解的吗？',
  '嗯，这个产品确实有它的亮点。不过你现有的装备里有没有功能重叠的？避免重复购买。',
  '好的建议值得等待！你不用急着做决定，想清楚了再来找我聊 💡',
]

export default function Chat({ conversations, setConversations }) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const replyIndexRef = useRef(0)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversations, isLoading])

  async function handleSend() {
    const trimmed = input.trim()
    if (!trimmed || isLoading) return

    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    }

    setConversations((prev) => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    // Simulate AI response delay
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 700))

    const replyContent = FAKE_REPLIES[replyIndexRef.current % FAKE_REPLIES.length]
    replyIndexRef.current += 1

    const aiMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: replyContent,
      timestamp: Date.now(),
    }

    setConversations((prev) => [...prev, aiMessage])
    setIsLoading(false)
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
    </div>
  )
}
