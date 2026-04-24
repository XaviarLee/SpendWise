import { useState } from 'react'
import useLocalStorage from './hooks/useLocalStorage'
import Navigation from './components/Navigation'
import Chat from './components/Chat'
import Wishlist from './components/Wishlist'
import Assets from './components/Assets'
import Settings from './components/Settings'

function App() {
  const [activeTab, setActiveTab] = useState('chat')
  const [conversations, setConversations] = useLocalStorage('conversations', [])
  const [wishlist, setWishlist] = useLocalStorage('wishlist', [])
  const [assets, setAssets] = useLocalStorage('assets', [])
  const [userProfile, setUserProfile] = useLocalStorage('userProfile', {
    onboardingComplete: false,
    hobbies: [],
    interests: [],
    existingGear: [],
  })

  const renderContent = () => {
    switch (activeTab) {
      case 'chat': return <Chat />
      case 'wishlist': return <Wishlist />
      case 'assets': return <Assets />
      case 'settings': return <Settings />
      default: return <Chat />
    }
  }

  return (
    <div className="max-w-md mx-auto min-h-screen bg-gray-50 pb-16">
      <div className="pt-4">
        {renderContent()}
      </div>
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  )
}

export default App
