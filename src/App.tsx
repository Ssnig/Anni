import { useState } from 'react'
import { CyberMatrixRain } from './components/CyberMatrixRain'
import { LiquidMercuryCanvas } from './components/LiquidMercuryCanvas'
import { HeartCursorTrail } from './components/HeartCursorTrail'
import { LoveQuestionToast } from './components/LoveQuestionToast'
import { NextPage } from './components/NextPage'
import { MemoryLane } from './components/MemoryLane'
import { ReasonsRain } from './components/ReasonsRain'
import { FuturePlans } from './components/FuturePlans'
import { TunnelLoader } from './components/TunnelLoader'
import { FloatingPresentButton } from './components/FloatingPresentButton'
import { PresentPage } from './components/PresentPage'

type Stage = 'gate' | 'next' | 'memory' | 'reasons' | 'plans' | 'present'

function App() {
  const [stage, setStage] = useState<Stage>('gate')
  const [tunnelTo, setTunnelTo] = useState<Stage | null>(null)

  const travelTo = (target: Stage) => {
    setTunnelTo(target)
  }

  return (
    <main className="relative min-h-screen bg-[#020104] text-white flex flex-col items-center justify-center overflow-hidden cursor-crosshair select-none">
      {/* Layer 0: Matrix Rain Background with Flashlight Spotlight */}
      <CyberMatrixRain />

      {/* Layer 1: Liquid Mercury Splash Canvas (Click-to-Splash) */}
      <LiquidMercuryCanvas />

      {/* Layer 2: Glowing Heart & Cyber Spark Cursor Trail */}
      <HeartCursorTrail />

      {/* Layer 3: Stage content — Gate, Next Page hub, or feature pages */}
      {stage === 'gate' && (
        <LoveQuestionToast onEnterNext={() => travelTo('next')} />
      )}
      {stage === 'next' && (
        <NextPage
          onGoBack={() => setStage('gate')}
          onOpenMemory={() => travelTo('memory')}
          onOpenReasons={() => travelTo('reasons')}
          onOpenPlans={() => travelTo('plans')}
        />
      )}
      {stage === 'memory' && (
        <MemoryLane onGoBack={() => setStage('next')} />
      )}
      {stage === 'reasons' && (
        <ReasonsRain onGoBack={() => setStage('next')} />
      )}
      {stage === 'plans' && (
        <FuturePlans onGoBack={() => setStage('next')} />
      )}
      {stage === 'present' && (
        <PresentPage onGoBack={() => setStage('next')} />
      )}

      {/* Floating Present button — visible on hub and sub-pages */}
      {stage !== 'gate' && stage !== 'present' && !tunnelTo && (
        <FloatingPresentButton onClick={() => travelTo('present')} />
      )}

      {/* Tunnel transition overlay — plays whenever traveling between pages */}
      {tunnelTo && (
        <TunnelLoader
          onComplete={() => {
            setStage(tunnelTo)
            setTunnelTo(null)
          }}
        />
      )}
    </main>
  )
}

export default App
