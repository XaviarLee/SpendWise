export default function Wishlist({ wishlist }) {
  const activeItems = wishlist.filter((item) => !item.deletedAt)

  if (activeItems.length === 0) {
    return (
      <div className="p-4 text-center text-gray-400 mt-12">
        <p className="text-3xl mb-3">🛒</p>
        <p className="text-sm">心愿单空的，和 AI 说想买什么吧</p>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">心愿单</h2>
      <div className="grid grid-cols-2 gap-3">
        {activeItems.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="aspect-square bg-gray-100 flex items-center justify-center text-4xl">
              🚲
            </div>
            <div className="p-3">
              <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
              <p className="text-sm text-blue-500 font-semibold mt-1">
                {item.price ? `¥${item.price.toLocaleString()}` : '价格未知'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
