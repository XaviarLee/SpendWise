import { useState } from 'react'

export default function ProductImage({ image, emoji, name }) {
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
