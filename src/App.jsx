import useLocalStorage from './hooks/useLocalStorage'

function App() {
  const [conversations, setConversations] = useLocalStorage('conversations', [])
  const [wishlist, setWishlist] = useLocalStorage('wishlist', [])
  const [assets, setAssets] = useLocalStorage('assets', [])
  const [userProfile, setUserProfile] = useLocalStorage('userProfile', {
    onboardingComplete: false,
    hobbies: [],
    interests: [],
    existingGear: [],
  })

  const testWrite = () => {
    setConversations((prev) => [...prev, { id: Date.now().toString(), role: 'user', content: '测试消息', timestamp: Date.now() }])
    setWishlist((prev) => [...prev, { id: Date.now().toString(), name: '测试产品', price: 999, addedAt: new Date().toISOString() }])
    setAssets((prev) => [...prev, { id: Date.now().toString(), name: '测试资产', price: 4999, reason: '测试用', purchasedAt: new Date().toISOString(), status: 'active' }])
    setUserProfile((prev) => ({ ...prev, hobbies: ['数码'] }))
  }

  const testClear = () => {
    setConversations([])
    setWishlist([])
    setAssets([])
    setUserProfile({ onboardingComplete: false, hobbies: [], interests: [], existingGear: [] })
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <h1 className="text-2xl font-bold text-center p-8">消费指南</h1>
      <div className="max-w-md mx-auto p-4 space-y-2">
        <p className="text-sm text-gray-500">localStorage 测试：</p>
        <p>对话数: {conversations.length} | 心愿单: {wishlist.length} | 爱好: {userProfile.hobbies.join(', ') || '无'}</p>
        <div className="flex gap-2">
          <button onClick={testWrite} className="px-3 py-1 bg-blue-500 text-white rounded text-sm">写入测试数据</button>
          <button onClick={testClear} className="px-3 py-1 bg-gray-300 rounded text-sm">清除测试数据</button>
        </div>
      </div>
    </div>
  )
}

export default App
