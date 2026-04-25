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
  const [apiConfig, setApiConfig] = useLocalStorage('apiConfig', null)
  const [savingEvents, setSavingEvents] = useLocalStorage('savingEvents', [])

  const completeOnboarding = useCallback(() => {
    setUserProfile((prev) => ({ ...prev, onboardingComplete: true }))
    setActiveTab('chat')
  }, [setUserProfile])

  const sharedProps = {
    conversations,
    setConversations,
    wishlist,
    setWishlist,
    assets,
    setAssets,
    savingEvents,
    setSavingEvents,
    userProfile,
    apiConfig,
    setApiConfig,
  }

  // Show onboarding fullscreen if not completed
  if (!userProfile.onboardingComplete) {
    return (
      <Onboarding
        {...sharedProps}
        completeOnboarding={completeOnboarding}
      />
    )
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'chat': return <Chat {...sharedProps} onTabChange={setActiveTab} />
      case 'wishlist': return <Wishlist wishlist={wishlist} />
      case 'assets': return <Assets assets={assets} setAssets={setAssets} />
      case 'settings': return <Settings apiConfig={apiConfig} setApiConfig={setApiConfig} savingEvents={savingEvents} wishlist={wishlist} assets={assets} conversations={conversations} />
      default: return <Chat {...sharedProps} onTabChange={setActiveTab} />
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
