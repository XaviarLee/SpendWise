export function parseAIResponse(text) {
  const actions = []
  let displayText = text

  // Extract JSON from ```json ... ``` code blocks
  const codeBlockRegex = /```json\s*([\s\S]*?)```/g
  let match
  while ((match = codeBlockRegex.exec(text)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim())
      if (parsed.action) actions.push(parsed)
    } catch {
      // Invalid JSON, skip
    }
  }

  if (actions.length > 0) {
    displayText = text.replace(/```json[\s\S]*?```/g, '').trim()
    return { displayText: displayText || text, actions }
  }

  // Fallback: try raw JSON objects with "action" field
  const rawJsonRegex = /\{[^{}]*"action"\s*:\s*"[^"]+?"[^{}]*\}/g
  while ((match = rawJsonRegex.exec(text)) !== null) {
    try {
      const parsed = JSON.parse(match[0])
      if (parsed.action) actions.push(parsed)
    } catch {
      // Invalid JSON, skip
    }
  }

  if (actions.length > 0) {
    displayText = text.replace(rawJsonRegex, '').trim()
  }

  return { displayText: displayText || text, actions }
}

export function executeActions(actions, { setWishlist, setAssets, setSavingEvents }) {
  for (const action of actions) {
    switch (action.action) {
      case 'add_to_wishlist':
        setWishlist((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            name: action.product,
            price: action.price || null,
            emoji: action.emoji || '📦',
            image: action.image || null,
            addedAt: new Date().toISOString().split('T')[0],
            deletedAt: null,
          },
        ])
        break

      case 'remove_from_wishlist':
        setWishlist((prev) =>
          prev.map((item) =>
            item.name === action.product && !item.deletedAt
              ? { ...item, deletedAt: new Date().toISOString() }
              : item
          ),
        )
        break

      case 'add_to_assets':
        setAssets((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            name: action.product,
            price: action.price || null,
            emoji: action.emoji || '📦',
            image: action.image || null,
            reason: action.reason || '',
            purchasedAt: action.purchasedAt || new Date().toISOString().split('T')[0],
            status: 'active',
          },
        ])
        break

      case 'update_asset_status':
        setAssets((prev) =>
          prev.map((item) =>
            item.name === action.product ? { ...item, status: action.status } : item
          ),
        )
        break

      case 'save_saving_event':
        setSavingEvents((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            summary: action.summary,
            product: action.product || '',
            estimatedSaving: action.estimated_saving || 0,
            savedAt: new Date().toISOString().split('T')[0],
          },
        ])
        break

      case 'warn_duplicate':
        break

      default:
        break
    }
  }
}
