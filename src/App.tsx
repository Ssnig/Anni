import { useState } from 'react'
import { CyberMatrixRain } from './components/CyberMatrixRain'
import { LiquidMercuryCanvas } from './components/LiquidMercuryCanvas'
import { HeartCursorTrail } from './components/HeartCursorTrail'
import { LoveQuestionToast } from './components/LoveQuestionToast'
import { NextPage } from './components/NextPage'
import { TunnelLoader } from './components/TunnelLoader'

function App() {
  const [stage, setStage] = useState<'gate' | 'next'>('gate')
  const [tunneling, setTunneling] = useState(false)

  return (
    <main className="relative min-h-screen bg-[#020104] text-white flex flex-col items-center justify-center overflow-hidden cursor-crosshair select-none">
      {/* Layer 0: Matrix Rain Background with Flashlight Spotlight */}
      <CyberMatrixRain />

      {/* Layer 1: Liquid Mercury Splash Canvas (Click-to-Splash) */}
      <LiquidMercuryCanvas />

      {/* Layer 2: Glowing Heart & Cyber Spark Cursor Trail */}
      <HeartCursorTrail />

      {/* Layer 3: Stage content — Love Question Gate or Next Page */}
      {stage === 'gate' ? (
        <LoveQuestionToast onEnterNext={() => setTunneling(true)} />
      ) : (
        <NextPage onGoBack={() => setStage('gate')} />
      )}

      {/* Tunnel transition overlay — plays while "loading" the next page */}
      {tunneling && (
        <TunnelLoader
          onComplete={() => {
            setTunneling(false)
            setStage('next')
          }}
        />
      )}
    </main>
  )
}

export default App
