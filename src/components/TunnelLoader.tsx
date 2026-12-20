import { useEffect, useRef } from 'react'

interface TunnelLoaderProps {
    duration?: number // ms of tunnel travel before the white flash
    onComplete?: () => void
}

interface Star {
    angle: number
    dist: number
    speed: number
    len: number
    pink: boolean
}

const RING_COUNT = 42
const SPOKE_COUNT = 28
const STAR_COUNT = 140

export function TunnelLoader({ duration = 1600, onComplete }: TunnelLoaderProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null)
    const onCompleteRef = useRef(onComplete)
    const finishedRef = useRef(false)

    useEffect(() => {
        onCompleteRef.current = onComplete
    }, [onComplete])

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        let animId = 0
        let dpr = Math.min(window.devicePixelRatio || 1, 2)
        let w = 0
        let h = 0
        let cx = 0
        let cy = 0
        let maxR = 0

        const stars: Star[] = []

        const seedStars = () => {
            stars.length = 0
            for (let i = 0; i < STAR_COUNT; i++) {
                stars.push({
                    angle: Math.random() * Math.PI * 2,
                    dist: Math.random() * maxR * 0.12,
                    speed: 0.9 + Math.random() * 1.8,
                    len: 24 + Math.random() * 80,
                    pink: Math.random() < 0.4,
                })
            }
        }

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2)
            w = canvas.width = window.innerWidth * dpr
            h = canvas.height = window.innerHeight * dpr
            cx = w / 2
            cy = h / 2
            maxR = Math.hypot(w, h) / 2 * 1.05
            seedStars()
        }
        resize()
        window.addEventListener('resize', resize)

        const start = performance.now()
        const state = { warp: 0, last: start, flashStart: -1 }

        const render = (now: number) => {
            const dt = Math.min((now - state.last) / 1000, 0.05)
            state.last = now
            const t = Math.min((now - start) / duration, 1)

            // Warp accelerates as we near the end of the tunnel
            state.warp += dt * (0.55 + t * t * 3.4)
            const warpInt = Math.floor(state.warp)

            // --- Background ---
            ctx.fillStyle = '#020104'
            ctx.fillRect(0, 0, w, h)
            ctx.globalCompositeOperation = 'lighter'

            // --- Perspective spokes (tunnel ribs) ---
            ctx.lineWidth = dpr
            for (let i = 0; i < SPOKE_COUNT; i++) {
                const a = (i / SPOKE_COUNT) * Math.PI * 2 + state.warp * 0.12
                const alpha = 0.05 + t * 0.12
                ctx.strokeStyle = i % 2 === 0
                    ? `rgba(0, 240, 255, ${alpha})`
                    : `rgba(255, 0, 127, ${alpha})`
                ctx.beginPath()
                ctx.moveTo(cx, cy)
                ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR)
                ctx.stroke()
            }

            // --- Concentric rings flying past the camera ---
            for (let i = 0; i < RING_COUNT; i++) {
                const d = ((i / RING_COUNT) + state.warp) % 1
                const r = Math.pow(d, 1.7) * maxR
                if (r < 2 * dpr) continue
                // Fade in near center, peak mid-tunnel, fade out at the edge
                const alpha = Math.sin(Math.PI * Math.min(1, d * 1.15)) * (0.08 + 0.55 * t)
                if (alpha < 0.01) continue

                const pink = (i + warpInt) % 2 === 0
                const rC = pink ? 255 : 0
                const gC = pink ? 0 : 240
                const bC = pink ? 127 : 255

                // Wide soft glow pass
                ctx.strokeStyle = `rgba(${rC}, ${gC}, ${bC}, ${alpha * 0.22})`
                ctx.lineWidth = (7 * (1 - d) + 1.5) * dpr
                ctx.beginPath()
                ctx.arc(cx, cy, r, 0, Math.PI * 2)
                ctx.stroke()

                // Thin hot core pass
                ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.85})`
                ctx.lineWidth = 1 * dpr
                ctx.beginPath()
                ctx.arc(cx, cy, r, 0, Math.PI * 2)
                ctx.stroke()
            }

            // --- Warp star streaks ---
            const speedBoost = 0.5 + t * 3.5
            for (let i = 0; i < stars.length; i++) {
                const s = stars[i]
                s.dist += s.speed * dt * dpr * speedBoost * (0.4 + s.dist / maxR)
                if (s.dist > maxR) {
                    s.dist = Math.random() * maxR * 0.06
                    s.angle = Math.random() * Math.PI * 2
                }
                const x1 = cx + Math.cos(s.angle) * s.dist
                const y1 = cy + Math.sin(s.angle) * s.dist
                const stretch = s.len * (0.4 + t * 1.6)
                const x2 = cx + Math.cos(s.angle) * (s.dist + stretch)
                const y2 = cy + Math.sin(s.angle) * (s.dist + stretch)
                const fade = Math.min(1, s.dist / (maxR * 0.25))
                ctx.strokeStyle = s.pink
                    ? `rgba(255, 60, 160, ${0.5 * fade})`
                    : `rgba(120, 245, 255, ${0.5 * fade})`
                ctx.lineWidth = dpr
                ctx.beginPath()
                ctx.moveTo(x1, y1)
                ctx.lineTo(x2, y2)
                ctx.stroke()
            }

            // --- Core glow at tunnel vanishing point ---
            const coreR = maxR * (0.34 + t * 0.22)
            const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR)
            core.addColorStop(0, `rgba(255, 255, 255, ${0.55 + 0.45 * t})`)
            core.addColorStop(0.35, `rgba(0, 240, 255, ${0.35 + 0.3 * t})`)
            core.addColorStop(0.7, `rgba(255, 0, 127, ${0.18 + 0.2 * t})`)
            core.addColorStop(1, 'rgba(0, 0, 0, 0)')
            ctx.fillStyle = core
            ctx.beginPath()
            ctx.arc(cx, cy, coreR, 0, Math.PI * 2)
            ctx.fill()

            // --- HUD text (without expensive shadowBlur) ---
            ctx.globalCompositeOperation = 'source-over'
            ctx.textAlign = 'center'
            const pct = Math.round(t * 100)
            ctx.font = `700 ${30 * dpr}px "Courier New", monospace`
            ctx.fillStyle = '#00f0ff'
            ctx.fillText(`TRANSMITTING ${pct}%`, cx, cy - 8 * dpr)
            ctx.font = `500 ${13 * dpr}px "Courier New", monospace`
            ctx.fillStyle = 'rgba(255, 255, 255, 0.65)'
            ctx.fillText('TAP TO SKIP · ENTERING NEXT PAGE', cx, cy + 22 * dpr)

            // --- End-of-tunnel white flash ---
            if (t >= 1) {
                if (state.flashStart < 0) state.flashStart = now
                const ft = (now - state.flashStart) / 1000
                const flashAlpha = Math.min(1, ft * 2.4)
                ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`
                ctx.fillRect(0, 0, w, h)
                if (ft > 0.55 && !finishedRef.current) {
                    finishedRef.current = true
                    onCompleteRef.current?.()
                }
            }

            animId = requestAnimationFrame(render)
        }

        animId = requestAnimationFrame(render)

        return () => {
            cancelAnimationFrame(animId)
            window.removeEventListener('resize', resize)
        }
    }, [duration])

    const skip = () => {
        if (finishedRef.current) return
        finishedRef.current = true
        onCompleteRef.current?.()
    }

    return (
        <div
            onClick={skip}
            className="fixed inset-0 z-[70] bg-[#020104] cursor-pointer"
        >
            <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    )
}
