import { useState, useCallback } from 'react'
import useLocalStorage from './hooks/useLocalStorage'
import Navigation from './components/Navigation'
import Onboarding from './components/Onboarding'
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

  const completeOnboarding = useCallback(() => {
    setUserProfile((prev) => ({ ...prev, onboardingComplete: true }))
    setActiveTab('chat')
  }, [setUserProfile])

  // Show onboarding fullscreen if not completed
  if (!userProfile.onboardingComplete) {
    return (
      <Onboarding
        conversations={conversations}
        setConversations={setConversations}
        completeOnboarding={completeOnboarding}
      />
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'chat': return <Chat conversations={conversations} setConversations={setConversations} />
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
