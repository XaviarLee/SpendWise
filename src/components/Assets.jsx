import { useState } from 'react'
import ProductImage from './ProductImage'

function AddAssetModal({ onClose, onAdd }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [image, setImage] = useState('')
  const [reason, setReason] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onAdd({
      id: crypto.randomUUID(),
      name: name.trim(),
      price: price ? Number(price) : null,
      emoji: '📦',
      image: image.trim() || null,
      reason: reason.trim(),
      purchasedAt: new Date().toISOString().split('T')[0],
      status: 'active',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div
        className="bg-white w-full max-w-md rounded-t-2xl p-5 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">添加资产</h3>
          <button onClick={onClose} className="text-gray-400 text-xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-sm text-gray-600 mb-1 block">产品名称 *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例如：Sony A7C2"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              autoFocus
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">价格（选填）</label>
            <input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="例如：12999"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">图片 URL（选填）</label>
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
          </div>
          <div>
            <label className="text-sm text-gray-600 mb-1 block">购买理由（选填）</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="为什么买这个？"
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-400 resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full bg-blue-500 text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
          >
            添加
          </button>
        </form>
      </div>
    </div>
  )
}

export default function Assets({ assets, setAssets }) {
  const [showModal, setShowModal] = useState(false)
  const [showArchived, setShowArchived] = useState(false)

  const activeAssets = assets.filter((item) => item.status === 'active')
  const archivedAssets = assets.filter((item) => item.status !== 'active')

  const handleAdd = (newAsset) => {
    setAssets((prev) => [...prev, newAsset])
  }

  const displayItems = showArchived ? archivedAssets : activeAssets

  if (assets.length === 0) {
    return (
      <>
        <div className="p-4 text-center text-gray-400 mt-12">
          <p className="text-5xl mb-3">📦</p>
          <p className="text-base">还没有资产</p>
          <p className="text-sm mt-1">手动添加或和 AI 说"我买了"</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-lg text-sm font-medium"
          >
            添加资产
          </button>
        </div>
        {showModal && <AddAssetModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}
      </>
    )
  }

  return (
    <>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">资产列表</h2>
          <div className="flex items-center gap-2">
            {archivedAssets.length > 0 && (
              <button
                onClick={() => setShowArchived(!showArchived)}
                className={`text-xs px-3 py-1.5 rounded-full border ${
                  showArchived
                    ? 'bg-gray-800 text-white border-gray-800'
                    : 'bg-white text-gray-500 border-gray-200'
                }`}
              >
                归档 ({archivedAssets.length})
              </button>
            )}
            <button
              onClick={() => setShowModal(true)}
              className="text-xs bg-blue-500 text-white px-3 py-1.5 rounded-full"
            >
              + 添加
            </button>
          </div>
        </div>

        {displayItems.length === 0 ? (
          <div className="text-center text-gray-400 mt-8">
            <p className="text-sm">{showArchived ? '没有归档资产' : '没有活跃资产'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {displayItems.map((item) => (
              <div key={item.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                <ProductImage image={item.image} emoji={item.emoji} name={item.name} />
                <div className="p-3">
                  <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
                  <p className="text-sm text-blue-500 font-semibold mt-1">
                    {item.price ? `¥${item.price.toLocaleString()}` : '价格未知'}
                  </p>
                  {item.reason && (
                    <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{item.reason}</p>
                  )}
                  {showArchived && (
                    <span className={`inline-block text-xs mt-1.5 px-2 py-0.5 rounded-full ${
                      item.status === 'sold' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-500'
                    }`}>
                      {item.status === 'sold' ? '已售出' : '已退货'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showModal && <AddAssetModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}
    </>
  )
}
