import { useState } from 'react'

function ProductImage({ image, emoji, name }) {
  const [imgError, setImgError] = useState(false)

  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={name}
        className="aspect-square w-full object-cover"
        onError={() => setImgError(true)}
      />
    )
  }

  return (
    <div className="aspect-square bg-gray-50 flex items-center justify-center text-5xl">
      {emoji || '📦'}
    </div>
  )
}

export default function Wishlist({ wishlist }) {
  const activeItems = wishlist.filter((item) => !item.deletedAt)

  if (activeItems.length === 0) {
    return (
      <div className="p-4 text-center text-gray-400 mt-12">
        <p className="text-5xl mb-3">🛒</p>
        <p className="text-base">购物车空的</p>
        <p className="text-sm mt-1">和 AI 说想买什么吧</p>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">心愿单</h2>
      <div className="grid grid-cols-2 gap-3">
        {activeItems.map((item) => (
          <div key={item.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <ProductImage image={item.image} emoji={item.emoji} name={item.name} />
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
