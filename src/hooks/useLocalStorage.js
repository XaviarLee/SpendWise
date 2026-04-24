import { useState, useCallback } from 'react'

function useLocalStorage(key, defaultValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch {
      return defaultValue
    }
  })

  const setValue = useCallback((value) => {
    setStoredValue((prev) => {
      const newValue = value instanceof Function ? value(prev) : value
      try {
        localStorage.setItem(key, JSON.stringify(newValue))
      } catch {
        // localStorage full or unavailable — state still updates in memory
      }
      return newValue
    })
  }, [key])

  return [storedValue, setValue]
}

export default useLocalStorage
