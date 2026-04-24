import MessageBubble from './MessageBubble'

export default function Chat({ conversations }) {
  if (conversations.length === 0) {
    return (
      <div className="p-4 text-center text-gray-400">
        <p className="text-lg">💬 聊天</p>
        <p className="mt-2 text-sm">和 AI 聊聊你想买的东西吧</p>
      </div>
    )
  }

  return (
    <div className="px-4 py-4">
      {conversations.map((msg) => (
        <MessageBubble key={msg.id} role={msg.role} content={msg.content} timestamp={msg.timestamp} />
      ))}
    </div>
  )
}
