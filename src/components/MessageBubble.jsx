function stripThinking(text) {
  return text.replace(/<think[^>]*>[\s\S]*?<\/think>/g, '').trim()
}

export default function MessageBubble({ role, content, timestamp }) {
  const isUser = role === 'user'
  const displayContent = isUser ? content : stripThinking(content)

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isUser
            ? 'bg-blue-500 text-white rounded-br-sm'
            : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{displayContent}</p>
        {timestamp && (
          <p
            className={`text-[10px] mt-1 ${
              isUser ? 'text-blue-200' : 'text-gray-400'
            }`}
          >
            {new Date(timestamp).toLocaleTimeString('zh-CN', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        )}
      </div>
    </div>
  )
}
