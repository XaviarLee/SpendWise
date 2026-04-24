const tabs = [
  { id: 'chat', label: '聊天', icon: '💬' },
  { id: 'wishlist', label: '心愿单', icon: '❤️' },
  { id: 'assets', label: '资产', icon: '📦' },
  { id: 'settings', label: '设置', icon: '⚙️' },
]

export default function Navigation({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
      <div className="max-w-md mx-auto flex">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 flex flex-col items-center py-2 text-xs ${
              activeTab === tab.id
                ? 'text-blue-500 font-semibold'
                : 'text-gray-400'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}
