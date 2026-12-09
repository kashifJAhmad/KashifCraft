import React, { Component, Suspense, lazy, useEffect, useState } from 'react'
import useGameStore from './store/gameStore'
import WelcomeScreen from './components/WelcomeScreen'
import HUD from './components/ui/HUD'
import InfoPanel from './components/ui/InfoPanel'
import ProfessionalPortfolio from './components/portfolio/ProfessionalPortfolio'
import { soundManager } from './utils/sounds'

// Lazy-load the heavy Three.js / R3F 3D scene for fast initial menu load and code splitting
const GameWorld = lazy(() => import('./components/world/GameWorld'))

function WorldLoadingFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#121624] text-white">
      <div className="w-10 h-10 bg-mc-green animate-bounce mb-4 border-2 border-white" />
      <p className="font-pixel text-xs text-yellow-300">Loading 3D Environment...</p>
    </div>
  )
}

class WorldErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || '3D scene initialization failed.' }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#121624] px-6 text-center text-white">
          <div className="max-w-md border-4 border-red-500/80 bg-black/80 p-6 shadow-2xl">
            <h2 className="font-pixel text-sm text-yellow-300 mb-3">3D World Unavailable</h2>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              {this.state.errorMessage}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="mc-btn bg-gray-700 hover:bg-gray-600 text-xs"
              >
                Retry 3D
              </button>
              <button
                type="button"
                onClick={this.props.onOpenPortfolioView}
                className="mc-btn bg-mc-green hover:bg-green-500 text-black text-xs"
              >
                Open 2D Portfolio
              </button>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  const screen = useGameStore((s) => s.screen)
  const setScreen = useGameStore((s) => s.setScreen)
  const settings = useGameStore((s) => s.settings)
  const [isPortfolioView, setIsPortfolioView] = useState(false)

  useEffect(() => {
    soundManager.syncSettings(settings)
  }, [settings])

  useEffect(() => {
    return () => {
      soundManager.stopMusic()
    }
  }, [])

  if (isPortfolioView) {
    return (
      <ProfessionalPortfolio
        onBackToGame={() => {
          setIsPortfolioView(false)
          if (screen === 'welcome') {
            setScreen('game')
          }
        }}
      />
    )
  }

  if (screen === 'welcome') {
    return (
      <WelcomeScreen
        onOpenPortfolioView={() => setIsPortfolioView(true)}
      />
    )
  }

  return (
    <div className="game-app relative w-full h-full overflow-hidden bg-[#87CEEB]">
      <main className="game-world-viewport" aria-label="Interactive 3D portfolio world">
        <WorldErrorBoundary onOpenPortfolioView={() => setIsPortfolioView(true)}>
          <Suspense fallback={<WorldLoadingFallback />}>
            <GameWorld />
          </Suspense>
        </WorldErrorBoundary>
      </main>

      <HUD
        onTogglePortfolioView={() => setIsPortfolioView(true)}
        isPortfolioView={isPortfolioView}
      />
      <InfoPanel />
    </div>
  )
}
