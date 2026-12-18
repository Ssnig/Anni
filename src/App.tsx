import { useState } from 'react'
import { CyberMatrixRain } from './components/CyberMatrixRain'
import { LiquidMercuryCanvas } from './components/LiquidMercuryCanvas'
import { HeartCursorTrail } from './components/HeartCursorTrail'
import { LoveQuestionToast } from './components/LoveQuestionToast'
import { NextPage } from './components/NextPage'
import { MemoryLane } from './components/MemoryLane'
import { ReasonsRain } from './components/ReasonsRain'
import { TunnelLoader } from './components/TunnelLoader'

type Stage = 'gate' | 'next' | 'memory' | 'reasons'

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

      {/* Layer 3: Stage content — Gate, Next Page hub, Memory Lane, or Reasons Rain */}
      {stage === 'gate' && (
        <LoveQuestionToast onEnterNext={() => travelTo('next')} />
      )}
      {stage === 'next' && (
        <NextPage
          onGoBack={() => setStage('gate')}
          onOpenMemory={() => travelTo('memory')}
          onOpenReasons={() => travelTo('reasons')}
        />
      )}
      {stage === 'memory' && (
        <MemoryLane onGoBack={() => setStage('next')} />
      )}
      {stage === 'reasons' && (
        <ReasonsRain onGoBack={() => setStage('next')} />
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
