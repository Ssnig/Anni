import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowLeft, Image as ImageIcon, MoveHorizontal } from 'lucide-react'

const ITEM_COUNT = 30
const SPACING = 360 / ITEM_COUNT // degrees between slots on the ring
const TUNNEL_RADIUS = 540 // px — how deep inside the tunnel the ring sits
const BASE_SPEED = 8 // deg/sec idle cruise speed
const MAX_VEL = 700 // deg/sec fling cap

// Placeholder slots cycle through common photo ratios. When real images are
// dropped in, keep this aspect-ratio box so the tunnel layout never shifts.
const RATIOS = [
    { css: '4 / 3', label: '4:3' },
    { css: '1 / 1', label: '1:1' },
    { css: '16 / 9', label: '16:9' },
    { css: '3 / 4', label: '3:4' },
    { css: '9 / 16', label: '9:16' },
    { css: '1 / 1', label: '1:1' },
    { css: '4 / 3', label: '4:3' },
    { css: '16 / 9', label: '16:9' },
]

const MEMORIES = Array.from({ length: ITEM_COUNT }, (_, i) => ({
    id: i,
    title: `MEMORY_${String(i + 1).padStart(2, '0')}`,
    ratio: RATIOS[i % RATIOS.length],
    // alternate cyan / pink neon families with slight hue drift
    hue: (i % 2 === 0 ? 192 : 328) + ((i * 13) % 36) - 18,
}))

interface MemoryLaneProps {
    onGoBack?: () => void
}

export function MemoryLane({ onGoBack }: MemoryLaneProps) {
    const sceneRef = useRef<HTMLDivElement | null>(null)
    const ringRef = useRef<HTMLDivElement | null>(null)
    const itemEls = useRef<(HTMLDivElement | null)[]>([])
    const visRef = useRef<boolean[]>(MEMORIES.map(() => true))
    const rotRef = useRef(0)
    const velRef = useRef(0)
    const dragRef = useRef({ active: false, lastX: 0 })
    const [current, setCurrent] = useState(0)
    const [dragging, setDragging] = useState(false)

    // rAF loop: idle cruise + fling inertia that decays back to base speed
    useEffect(() => {
        let raf = 0
        let last = performance.now()
        const loop = (now: number) => {
            const dt = Math.min((now - last) / 1000, 0.05)
            last = now
            velRef.current *= Math.exp(-2.4 * dt)
            velRef.current = Math.max(-MAX_VEL, Math.min(MAX_VEL, velRef.current))
            const cruise = dragRef.current.active ? 0 : BASE_SPEED
            rotRef.current = (rotRef.current + (cruise + velRef.current) * dt + 360) % 360
            if (ringRef.current) {
                ringRef.current.style.transform = `rotateY(${rotRef.current}deg)`
            }

            // Frustum culling: skip painting cards turned away from camera
            for (let i = 0; i < MEMORIES.length; i++) {
                const el = itemEls.current[i]
                if (!el) continue
                let a = (i * SPACING + rotRef.current) % 360
                if (a > 180) a -= 360
                if (a < -180) a += 360
                const visible = Math.abs(a) <= 100
                if (visible !== visRef.current[i]) {
                    visRef.current[i] = visible
                    el.style.visibility = visible ? 'visible' : 'hidden'
                }
            }

            const idx = Math.round(rotRef.current / SPACING) % ITEM_COUNT
            setCurrent((prev) => (prev === idx ? prev : idx))
            raf = requestAnimationFrame(loop)
        }
        raf = requestAnimationFrame(loop)
        return () => cancelAnimationFrame(raf)
    }, [])

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        dragRef.current = { active: true, lastX: e.clientX }
        setDragging(true)
        sceneRef.current?.setPointerCapture(e.pointerId)
    }

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!dragRef.current.active) return
        const dx = e.clientX - dragRef.current.lastX
        dragRef.current.lastX = e.clientX
        // drag right -> tunnel content travels right (angles increase)
        rotRef.current = (rotRef.current + dx * 0.35 + 360) % 360
        velRef.current = Math.max(-MAX_VEL, Math.min(MAX_VEL, dx * 18))
    }

    const endDrag = () => {
        dragRef.current.active = false
        setDragging(false)
    }

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        velRef.current = Math.max(-MAX_VEL, Math.min(MAX_VEL, velRef.current + e.deltaY * 0.35))
    }

    const active = MEMORIES[current]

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
                    <div className="text-[10px] font-mono tracking-[0.35em] text-[#00f0ff] uppercase drop-shadow-[0_0_8px_#00f0ff]">
                        MEMORY LANE
                    </div>
                    <div className="text-[9px] font-mono tracking-[0.2em] text-gray-500 uppercase mt-1">
                        30 memories parked in the tunnel
                    </div>
                </div>

                <div className="text-right font-mono">
                    <div className="text-lg font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]">
                        {String(current + 1).padStart(2, '0')}
                        <span className="text-gray-500 text-sm"> / {ITEM_COUNT}</span>
                    </div>
                    <div className="text-[9px] tracking-[0.2em] text-[#ff007f] uppercase">
                        {active.title}
                    </div>
                </div>
            </div>

            {/* 3D Tunnel Scene */}
            <div
                ref={sceneRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onWheel={handleWheel}
                className="relative flex-1 overflow-hidden"
                style={{
                    perspective: '1100px',
                    perspectiveOrigin: '50% 50%',
                    touchAction: 'none',
                    cursor: dragging ? 'grabbing' : 'grab',
                }}
            >
                {/* ambient center glow */}
                <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vmin] h-[70vmin] rounded-full pointer-events-none"
                    style={{
                        background:
                            'radial-gradient(circle, rgba(255,0,127,0.14) 0%, rgba(0,240,255,0.08) 45%, transparent 70%)',
                    }}
                />

                {/* Ring of memory cards */}
                <div className="absolute left-1/2 top-1/2 w-0 h-0">
                    <div
                        ref={ringRef}
                        className="absolute left-0 top-0"
                        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
                    >
                        {MEMORIES.map((m) => (
                            <div
                                key={m.id}
                                ref={(el) => {
                                    itemEls.current[m.id] = el
                                }}
                                className="absolute left-0 top-0 w-44 md:w-52 pointer-events-none"
                                style={{
                                    transform: `rotateY(${m.id * SPACING}deg) translateZ(${TUNNEL_RADIUS}px) translate(-50%, -50%)`,
                                    backfaceVisibility: 'hidden',
                                }}
                            >
                                <motion.div
                                    initial={{ opacity: 0, y: 24 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 + m.id * 0.03, duration: 0.5 }}
                                    className="rounded-2xl border border-white/15 bg-[#0d0819]/90 p-2"
                                    style={{
                                        boxShadow: `0 0 16px hsla(${m.hue}, 90%, 60%, 0.16), inset 0 1px 1px rgba(255,255,255,0.15)`,
                                    }}
                                >
                                    {/* Aspect-ratio-locked placeholder */}
                                    <div
                                        className="relative w-full overflow-hidden rounded-xl bg-black/60"
                                        style={{ aspectRatio: m.ratio.css }}
                                    >
                                        <div
                                            className="absolute inset-0"
                                            style={{
                                                background: `linear-gradient(140deg, hsla(${m.hue}, 90%, 60%, 0.55) 0%, hsla(${(m.hue + 70) % 360}, 90%, 55%, 0.3) 100%)`,
                                            }}
                                        />
                                        {/* scanlines */}
                                        <div
                                            className="absolute inset-0 opacity-25"
                                            style={{
                                                backgroundImage:
                                                    'repeating-linear-gradient(0deg, rgba(255,255,255,0.09) 0 1px, transparent 1px 4px)',
                                            }}
                                        />
                                        <ImageIcon className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-white/60" />
                                        <span className="absolute left-2 top-2 text-[9px] font-mono text-white/80 bg-black/50 px-1.5 py-0.5 rounded">
                                            {m.title}
                                        </span>
                                        <span className="absolute right-2 bottom-2 text-[9px] font-mono text-[#00f0ff] bg-black/50 px-1.5 py-0.5 rounded">
                                            {m.ratio.label} · AWAITING IMG
                                        </span>
                                    </div>
                                    <div className="mt-2 flex items-center justify-between px-1 pb-0.5">
                                        <span className="text-[10px] font-mono text-gray-400">untitled moment</span>
                                        <span className="text-[10px] font-mono text-gray-600">
                                            slot_{String(m.id + 1).padStart(2, '0')}
                                        </span>
                                    </div>
                                </motion.div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* center marker — the "camera" position */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                    <div className="w-2 h-2 rounded-full bg-[#ff007f] shadow-[0_0_12px_#ff007f]" />
                </div>

                {/* vignette */}
                <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                        background:
                            'radial-gradient(ellipse at center, transparent 40%, rgba(2,1,4,0.75) 100%)',
                    }}
                />
            </div>

            {/* Footer hint */}
            <div className="flex items-center justify-center gap-2 py-4 text-[10px] font-mono tracking-[0.3em] text-gray-500 uppercase">
                <MoveHorizontal className="w-3.5 h-3.5 text-[#00f0ff]" />
                drag or scroll to travel the tunnel
            </div>
        </div>
    )
}
