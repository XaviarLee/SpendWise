function stripThinking(text) {
  return text.replace(/<think[^>]*>[\s\S]*?<\/think>/g, '').trim()
}

export default function MessageBubble({ role, content, timestamp, wishlistItem, onJumpToWishlist }) {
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
        {wishlistItem && (
          <button
            onClick={onJumpToWishlist}
            className="mt-2 w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 flex items-center gap-3 hover:bg-gray-100 transition-colors text-left"
          >
            <span className="text-2xl">🚲</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-800 truncate">{wishlistItem.name}</p>
              <p className="text-xs text-blue-500 font-semibold">
                {wishlistItem.price ? `¥${wishlistItem.price.toLocaleString()}` : '价格未知'}
              </p>
            </div>
            <span className="text-xs text-gray-400 shrink-0">查看心愿单 →</span>
          </button>
        )}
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
