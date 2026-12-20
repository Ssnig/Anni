import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'
import { Heart, Sparkles, RefreshCw, ArrowRight } from 'lucide-react'

const EVASION_MESSAGES = [
  'Wait... think carefully! 🥺',
  'System Warning: Option Deprecated ⚡',
  "Error 404: 'No' Not Found 🚀",
  'Overriding Denial Protocol... 💕',
  'Nice try! The universe says YES! ✨',
  'Resistance is mathematically impossible! 💖',
]

export function LoveQuestionToast({ onEnterNext }: { onEnterNext?: () => void }) {
  const [hasAccepted, setHasAccepted] = useState(false)
  const [evasionCount, setEvasionCount] = useState(0)
  const [noPosition, setNoPosition] = useState<{ x: number; y: number } | null>(null)
  const yesButtonRef = useRef<HTMLButtonElement | null>(null)
  const noButtonRef = useRef<HTMLDivElement | null>(null)
  const pointerPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 })
  const lastDodgeRef = useRef(0)
  // Last 10 positions the NO bubble occupied — it must not revisit them
  const posHistoryRef = useRef<{ x: number; y: number }[]>([])

  // Trigger heart confetti celebration
  const handleAccept = () => {
    setHasAccepted(true)

    // Left cannon
    confetti({
      particleCount: 80,
      angle: 60,
      spread: 70,
      origin: { x: 0.1, y: 0.8 },
      colors: ['#ff007f', '#00f0ff', '#ffffff', '#ff77bc'],
    })

    // Right cannon
    confetti({
      particleCount: 80,
      angle: 120,
      spread: 70,
      origin: { x: 0.9, y: 0.8 },
      colors: ['#ff007f', '#00f0ff', '#ffffff', '#ff77bc'],
    })

    // Center burst
    setTimeout(() => {
      confetti({
        particleCount: 120,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        colors: ['#ff007f', '#00f0ff', '#ffffff'],
      })
    }, 250)
  }

  // Teleport the 'No' button to a random safe viewport position
  const dodgeNoButton = (e?: React.MouseEvent | React.TouchEvent) => {
    // Throttle so pointerenter + pointerdown on touch don't double-dodge
    const now = performance.now()
    if (now - lastDodgeRef.current < 90) return
    lastDodgeRef.current = now
    if (e) e.preventDefault()

    // Record where the bubble currently is — banned for the next 10 dodges
    const el = noButtonRef.current
    if (el) {
      const rect = el.getBoundingClientRect()
      posHistoryRef.current.push({ x: rect.left, y: rect.top })
      if (posHistoryRef.current.length > 10) posHistoryRef.current.shift()
    }

    // Cursor position: from the event if present, else the tracked pointer
    let cursorX = pointerPos.current.x
    let cursorY = pointerPos.current.y
    if (e) {
      if ('clientX' in e) {
        cursorX = e.clientX
        cursorY = e.clientY
      } else if (e.touches && e.touches[0]) {
        cursorX = e.touches[0].clientX
        cursorY = e.touches[0].clientY
      }
    }

    const BUBBLE_BOX = 120 // bubble + CHASE ME tag clearance
    const EDGE_PAD = 72
    const minX = EDGE_PAD
    const minY = EDGE_PAD + 30 // keep the CHASE ME tag below the top edge
    const maxX = window.innerWidth - BUBBLE_BOX - EDGE_PAD
    const maxY = window.innerHeight - BUBBLE_BOX - EDGE_PAD

    let newX = minX
    let newY = minY
    let attempts = 0

    // Ensure we don't spawn right on the cursor or on top of the Yes button
    while (attempts < 24) {
      newX = minX + Math.random() * Math.max(0, maxX - minX)
      newY = minY + Math.random() * Math.max(0, maxY - minY)
      const distToCursor = Math.hypot(newX - cursorX, newY - cursorY)

      const yesRect = yesButtonRef.current?.getBoundingClientRect()
      const distToYes = yesRect
        ? Math.hypot(
            newX - (yesRect.left + yesRect.width / 2),
            newY - (yesRect.top + yesRect.height / 2)
          )
        : 999

      if (distToCursor > 170 && distToYes > 150) {
        const revisitsHistory = posHistoryRef.current.some(
          (p) => Math.hypot(newX - p.x, newY - p.y) < 130
        )
        if (!revisitsHistory) break
      }
      attempts++
    }

    // Hard clamp: the button must always stay inside the viewable UI
    const clampedX = Math.min(Math.max(newX, minX), Math.max(minX, maxX))
    const clampedY = Math.min(Math.max(newY, minY), Math.max(minY, maxY))

    setNoPosition({ x: clampedX, y: clampedY })
    setEvasionCount((prev) => prev + 1)
  }

  const resetAll = () => {
    setHasAccepted(false)
    setEvasionCount(0)
    setNoPosition(null)
    posHistoryRef.current = []
  }

  // Track the cursor globally so the NO bubble can detect approach instantly
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerPos.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('pointermove', onPointerMove)
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  // Proximity radar: checks every ~16ms — if the cursor gets close to the
  // NO bubble it teleports before the click can land
  useEffect(() => {
    if (hasAccepted) return
    const id = window.setInterval(() => {
      const el = noButtonRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dist = Math.hypot(pointerPos.current.x - cx, pointerPos.current.y - cy)
      if (dist < Math.max(rect.width, rect.height) * 0.75) {
        dodgeNoButton()
      }
    }, 16)
    return () => window.clearInterval(id)
  })

  // Keep the dodged position inside the viewport if the window resizes
  useEffect(() => {
    const onResize = () => {
      setNoPosition((prev) => {
        if (!prev) return prev
        const BUBBLE_BOX = 120
        const EDGE_PAD = 72
        return {
          x: Math.min(
            Math.max(prev.x, EDGE_PAD),
            Math.max(EDGE_PAD, window.innerWidth - BUBBLE_BOX - EDGE_PAD)
          ),
          y: Math.min(
            Math.max(prev.y, EDGE_PAD + 30),
            Math.max(EDGE_PAD + 30, window.innerHeight - BUBBLE_BOX - EDGE_PAD)
          ),
        }
      })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <div className="relative z-20 flex flex-col items-center justify-center p-4 w-full max-w-lg select-none">
      <AnimatePresence mode="wait">
        {!hasAccepted ? (
          /* QUESTION TOAST */
          <motion.div
            key="question-toast"
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="relative w-full rounded-3xl p-8 backdrop-blur-2xl border border-white/10 text-center"
            style={{
              background: 'rgba(13, 8, 25, 0.75)',
              boxShadow:
                '0 0 35px rgba(255, 0, 127, 0.28), 0 0 70px rgba(0, 240, 255, 0.16), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
            }}
          >
            {/* Cyber Status Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-[#00f0ff]/30 text-[10px] font-mono tracking-[0.25em] text-[#00f0ff] uppercase mb-4 drop-shadow-[0_0_6px_#00f0ff]">
              <span className="w-2 h-2 rounded-full bg-[#00f0ff] animate-ping" />
              LOVE_PROTOCOL_v4 // SECURE
            </div>

            {/* The Question */}
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-linear-to-r from-[#00f0ff] via-white to-[#ff007f] bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(255,0,127,0.5)] mb-3">
              Do you Love me?
            </h2>

            {/* Subtitle / Playful Warnings */}
            <p className="text-sm font-mono text-gray-300 min-h-6 mb-8">
              {evasionCount === 0
                ? 'Select your neural confirmation below: ✨'
                : EVASION_MESSAGES[(evasionCount - 1) % EVASION_MESSAGES.length]}
            </p>

            {/* Button Ring / Tray */}
            <div className="flex items-center justify-center gap-8 relative py-4">
              {/* YES BUBBLE */}
              <motion.button
                ref={yesButtonRef}
                onClick={handleAccept}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.92 }}
                animate={{
                  y: [-3, 3, -3],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: 'easeInOut',
                }}
                className="relative w-24 h-24 rounded-full flex flex-col items-center justify-center cursor-pointer transition-transform"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.45) 0%, rgba(0, 240, 255, 0.25) 35%, rgba(255, 0, 127, 0.28) 70%, rgba(13, 8, 25, 0.7) 100%)',
                  boxShadow:
                    'inset 3px 4px 8px rgba(255, 255, 255, 0.8), inset -4px -5px 12px rgba(255, 0, 127, 0.6), 0 0 25px rgba(0, 240, 255, 0.5), 0 0 50px rgba(255, 0, 127, 0.3)',
                }}
              >
                {/* Specular Glint */}
                <span className="absolute top-2 left-4 w-5 h-2.5 rounded-full bg-white/80 blur-[0.6px] -rotate-40 pointer-events-none" />
                <span className="text-xl font-mono font-black text-white tracking-widest drop-shadow-[0_0_10px_#00f0ff]">
                  YES
                </span>
                <Heart className="w-3.5 h-3.5 text-[#ff007f] fill-[#ff007f] drop-shadow-[0_0_6px_#ff007f] mt-0.5" />
              </motion.button>

              {/* NO BUBBLE (Evasive) */}
              <motion.div
                ref={noButtonRef}
                onPointerEnter={dodgeNoButton}
                onPointerDown={dodgeNoButton}
                animate={
                  noPosition
                    ? {
                        position: 'fixed',
                        left: noPosition.x,
                        top: noPosition.y,
                        transition: { type: 'tween', duration: 0.12, ease: 'easeOut' },
                      }
                    : {
                        y: [3, -3, 3],
                        transition: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
                      }
                }
                className="cursor-not-allowed select-none z-50"
              >
                <div
                  className="relative w-24 h-24 rounded-full flex flex-col items-center justify-center pointer-events-auto"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, rgba(255, 255, 255, 0.35) 0%, rgba(255, 0, 127, 0.25) 40%, rgba(0, 240, 255, 0.2) 75%, rgba(13, 8, 25, 0.7) 100%)',
                    boxShadow:
                      'inset 3px 4px 8px rgba(255, 255, 255, 0.7), inset -4px -5px 12px rgba(0, 240, 255, 0.5), 0 0 20px rgba(255, 0, 127, 0.4)',
                  }}
                >
                  {/* CHASE ME tag */}
                  <span className="absolute -top-9 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap px-2.5 py-1 rounded-full border border-[#ff007f]/60 bg-[#1a0512]/90 text-[9px] font-mono font-bold tracking-[0.25em] text-[#ff007f] shadow-[0_0_12px_rgba(255,0,127,0.55)] animate-pulse pointer-events-none">
                    CHASE ME
                  </span>
                  <span className="absolute top-2 left-4 w-5 h-2.5 rounded-full bg-white/80 blur-[0.6px] -rotate-40 pointer-events-none" />
                  <span className="text-xl font-mono font-black text-white tracking-widest drop-shadow-[0_0_10px_#ff007f]">
                    NO
                  </span>
                  <span className="text-[9px] font-mono text-gray-400 uppercase tracking-tighter">
                    {evasionCount > 0 ? `dodged ×${evasionCount}` : 'locked'}
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          /* CELEBRATION UNLOCKED CARD */
          <motion.div
            key="celebration-toast"
            initial={{ opacity: 0, scale: 0.8, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', damping: 18, stiffness: 280 }}
            className="relative w-full rounded-3xl p-8 backdrop-blur-2xl border border-white/10 text-center"
            style={{
              background: 'rgba(13, 8, 25, 0.85)',
              boxShadow:
                '0 0 45px rgba(255, 0, 127, 0.4), 0 0 90px rgba(0, 240, 255, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
            }}
          >
            {/* Pulsing Core */}
            <div className="relative w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-[#ff007f]/30 blur-xl animate-pulse" />
              <Heart className="w-16 h-16 text-[#ff007f] fill-[#ff007f] drop-shadow-[0_0_20px_#ff007f] animate-bounce" />
              <Sparkles className="absolute top-0 right-0 w-6 h-6 text-[#00f0ff] animate-spin" />
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f0ff]/10 border border-[#00f0ff]/40 text-[10px] font-mono tracking-[0.25em] text-[#00f0ff] uppercase mb-3">
              [ NEURAL_LINK: 100% SYNCHRONIZED ]
            </div>

            <h3 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.6)]">
              I Knew It! ❤️
            </h3>

            <p className="text-sm md:text-base text-gray-200 leading-relaxed font-sans max-w-sm mx-auto mb-6">
              Through every line of code, every pixel, and every heartbeat across time... my answer
              will always be <span className="text-[#00f0ff] font-bold">YES</span> for you too.
              Happy Anniversary, my love! ♾️
            </p>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-3 flex-wrap">
              {/* Next Page Button */}
              {onEnterNext && (
                <motion.button
                  onClick={onEnterNext}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-mono font-bold text-white tracking-widest cursor-pointer"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255, 0, 127, 0.85), rgba(0, 240, 255, 0.85))',
                    boxShadow:
                      '0 0 25px rgba(255, 0, 127, 0.55), 0 0 50px rgba(0, 240, 255, 0.35)',
                  }}
                >
                  CONTINUE
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              )}

              {/* Replay Button */}
              <button
                onClick={resetAll}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-white/5 border border-white/20 hover:border-[#00f0ff] text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#00f0ff]" />
                Re-initialize Protocol
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}