import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'
import { ArrowLeft, Heart, X, RotateCcw } from 'lucide-react'
import { REASONS } from '../data/reasons'

const MAX_BALLS = 14
const MIN_SIZE = 46
const MAX_SIZE = 64

interface Ball {
    id: number
    reasonId: number
    xFrac: number // 0..1 across container width
    y: number // px, starts above screen
    vy: number // px/sec fall speed (accelerates slightly)
    size: number
    hue: number
    phase: number
    freq: number
    amp: number // sway amplitude px
    el: HTMLButtonElement | null
}

// Render-safe snapshot of a ball (positions live in the physics map, not state)
interface BallMeta {
    id: number
    reasonId: number
    size: number
    hue: number
}

interface ReasonsRainProps {
    onGoBack?: () => void
}

export function ReasonsRain({ onGoBack }: ReasonsRainProps) {
    const containerRef = useRef<HTMLDivElement | null>(null)
    const ballsRef = useRef(new Map<number, Ball>())
    const collectedRef = useRef(new Set<number>())
    const nextIdRef = useRef(1)
    const [balls, setBalls] = useState<BallMeta[]>([])
    const [collected, setCollected] = useState<Set<number>>(new Set())
    const [activeReason, setActiveReason] = useState<number | null>(null)

    // rAF loop: spawn hearts, apply gravity + sway, cull offscreen
    useEffect(() => {
        let raf = 0
        let last = performance.now()
        let spawnAcc = 400 // first heart arrives quickly

        const spawn = () => {
            const available = REASONS.filter((r) => !collectedRef.current.has(r.id))
            if (!available.length) return
            const reason = available[Math.floor(Math.random() * available.length)]
            const size = MIN_SIZE + Math.random() * (MAX_SIZE - MIN_SIZE)
            const ball: Ball = {
                id: nextIdRef.current++,
                reasonId: reason.id,
                xFrac: 0.06 + Math.random() * 0.88,
                y: -size - Math.random() * 220,
                vy: 70 + Math.random() * 80,
                size,
                hue: Math.random() < 0.55 ? 330 + Math.random() * 20 : 185 + Math.random() * 25,
                phase: Math.random() * Math.PI * 2,
                freq: 0.6 + Math.random() * 1.1,
                amp: 24 + Math.random() * 48,
                el: null,
            }
            ballsRef.current.set(ball.id, ball)
            setBalls((prev) => [
                ...prev,
                { id: ball.id, reasonId: ball.reasonId, size: ball.size, hue: ball.hue },
            ])
        }

        const removeBall = (id: number) => {
            ballsRef.current.delete(id)
            setBalls((prev) => prev.filter((b) => b.id !== id))
        }

        const loop = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now
            const rect = containerRef.current?.getBoundingClientRect()
            const W = rect?.width ?? window.innerWidth
            const H = rect?.height ?? window.innerHeight

            spawnAcc += dt * 1000
            if (spawnAcc > 550 + Math.random() * 500 && ballsRef.current.size < MAX_BALLS) {
                spawnAcc = 0
                spawn()
            }

            for (const [id, b] of ballsRef.current) {
                b.vy += 16 * dt // gentle gravity
                b.y += b.vy * dt
                const sway = Math.sin(now * 0.001 * b.freq + b.phase) * b.amp
                const x = b.xFrac * W + sway

                if (b.y > H + b.size * 2) {
                    removeBall(id)
                    continue
                }
                if (b.el) {
                    b.el.style.transform = `translate3d(${x - b.size / 2}px, ${b.y}px, 0)`
                }
            }
            raf = requestAnimationFrame(loop)
        }

        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [])

    const catchBall = (id: number, e: React.MouseEvent) => {
        const ball = ballsRef.current.get(id)
        if (!ball || activeReason !== null) return

        ballsRef.current.delete(id)
        setBalls((prev) => prev.filter((b) => b.id !== id))
        collectedRef.current.add(ball.reasonId)
        setCollected(new Set(collectedRef.current))
        setActiveReason(ball.reasonId)

        confetti({
            particleCount: 45,
            spread: 65,
            startVelocity: 28,
            origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
            colors: ['#ff007f', '#00f0ff', '#ffffff', '#ff77bc'],
        })
    }

    const resetCollection = () => {
        collectedRef.current.clear()
        setCollected(new Set())
    }

    // Escape closes the reason card
    useEffect(() => {
        if (activeReason === null) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setActiveReason(null)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [activeReason])

    const allCollected = collected.size >= REASONS.length
    const reason = activeReason !== null ? REASONS.find((r) => r.id === activeReason) : null

    return (
        <div className="relative z-20 flex h-dvh w-full flex-col select-none">
            {/* Header */}
            <div className="flex items-center justify-between px-5 md:px-10 py-5">
                {onGoBack ? (
                    <motion.button
                        onClick={onGoBack}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/20 hover:border-[#ff007f] text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#ff007f]" />
                        BACK
                    </motion.button>
                ) : (
                    <div />
                )}

                <div className="text-center">
                    <div className="text-[10px] font-mono tracking-[0.35em] text-[#ff007f] uppercase drop-shadow-[0_0_8px_#ff007f]">
                        REASONS I LOVE YOU
                    </div>
                    <div className="text-[9px] font-mono tracking-[0.2em] text-gray-500 uppercase mt-1">
                        catch the falling hearts
                    </div>
                </div>

                <div className="text-right font-mono">
                    <div className="text-lg font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]">
                        {collected.size}
                        <span className="text-gray-500 text-sm"> / {REASONS.length}</span>
                    </div>
                    <div className="text-[9px] tracking-[0.2em] text-[#00f0ff] uppercase">
                        collected
                    </div>
                </div>
            </div>

            {/* Rain field */}
            <div ref={containerRef} className="relative flex-1 overflow-hidden">
                {/* ambient glow */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            'radial-gradient(ellipse at 50% 30%, rgba(255,0,127,0.08) 0%, transparent 60%)',
                    }}
                />

                {balls.map((b) => (
                    <button
                        key={b.id}
                        type="button"
                        ref={(el) => {
                            const ball = ballsRef.current.get(b.id)
                            if (ball) ball.el = el
                        }}
                        onClick={(e) => catchBall(b.id, e)}
                        className="group absolute left-0 top-0 rounded-full cursor-pointer border-0 p-0"
                        style={{
                            width: b.size,
                            height: b.size,
                            background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85) 0%, hsla(${b.hue}, 95%, 62%, 0.9) 38%, hsla(${b.hue}, 90%, 45%, 0.85) 75%, hsla(${b.hue}, 85%, 25%, 0.9) 100%)`,
                            boxShadow: `0 0 ${b.size * 0.9}px hsla(${b.hue}, 95%, 60%, 0.55), inset 0 -4px 10px rgba(0,0,0,0.35)`,
                        }}
                        aria-label={`Catch reason ${b.reasonId}`}
                        >
                            <span className="flex items-center justify-center w-full h-full transition-transform duration-150 group-hover:scale-110">
                                <Heart className="w-[45%] h-[45%] text-white fill-white drop-shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                            </span>
                        </button>
                ))}

                {/* All-collected banner */}
                <AnimatePresence>
                    {allCollected && activeReason === null && (
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 30 }}
                            className="absolute left-1/2 bottom-10 -translate-x-1/2 z-10"
                        >
                            <div className="flex items-center gap-3 rounded-full bg-[#0d0819]/90 border border-[#ff007f]/50 px-5 py-3 backdrop-blur-xl shadow-[0_0_30px_rgba(255,0,127,0.4)]">
                                <Heart className="w-4 h-4 text-[#ff007f] fill-[#ff007f]" />
                                <span className="text-xs font-mono tracking-[0.2em] text-white uppercase">
                                    All {REASONS.length} reasons collected
                                </span>
                                <button
                                    onClick={resetCollection}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-mono text-gray-200 transition-all cursor-pointer"
                                >
                                    <RotateCcw className="w-3 h-3 text-[#00f0ff]" />
                                    RESET
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-center gap-2 py-4 text-[10px] font-mono tracking-[0.3em] text-gray-500 uppercase">
                <Heart className="w-3.5 h-3.5 text-[#ff007f] fill-[#ff007f]" />
                click a falling heart to read its reason
            </div>

            {/* Reason card modal */}
            <AnimatePresence>
                {reason && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActiveReason(null)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.85, y: 20 }}
                            transition={{ type: 'spring', damping: 20, stiffness: 280 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-md rounded-3xl p-8 backdrop-blur-2xl border border-white/10 text-center"
                            style={{
                                background: 'rgba(13, 8, 25, 0.85)',
                                boxShadow:
                                    '0 0 45px rgba(255, 0, 127, 0.35), 0 0 90px rgba(0, 240, 255, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
                            }}
                        >
                            <button
                                onClick={() => setActiveReason(null)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 border border-white/15 hover:border-[#ff007f] flex items-center justify-center text-gray-400 hover:text-white transition-all cursor-pointer"
                                aria-label="Close"
                            >
                                <X className="w-4 h-4" />
                            </button>

                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ff007f]/10 border border-[#ff007f]/40 text-[10px] font-mono tracking-[0.25em] text-[#ff007f] uppercase mb-5">
                                <Heart className="w-3 h-3 fill-[#ff007f]" />
                                REASON_{String(reason.id).padStart(2, '0')} // CAUGHT
                            </div>

                            <h3 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
                                {reason.title}
                            </h3>

                            <p className="text-sm md:text-base text-gray-200 leading-relaxed font-sans mb-6">
                                {reason.text}
                            </p>

                            <div className="text-[10px] font-mono tracking-[0.25em] text-gray-500 uppercase">
                                {collected.size} / {REASONS.length} reasons collected
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
