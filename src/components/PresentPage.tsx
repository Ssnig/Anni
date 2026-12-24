import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'
import { ArrowLeft, Gift, Heart, RotateCcw, Sparkles } from 'lucide-react'

interface PresentPageProps {
    onGoBack?: () => void
}

export function PresentPage({ onGoBack }: PresentPageProps) {
    const [unwrapped, setUnwrapped] = useState(false)
    const [hugCount, setHugCount] = useState(0)

    const fireHeartBurst = (particleCount = 70) => {
        confetti({
            particleCount,
            spread: 85,
            origin: { x: 0.5, y: 0.55 },
            colors: ['#ff007f', '#00f0ff', '#ffffff', '#ff77bc'],
        })
    }

    const handleUnwrap = () => {
        setUnwrapped(true)
        fireHeartBurst(90)
        setTimeout(() => {
            confetti({
                particleCount: 55,
                angle: 60,
                spread: 65,
                origin: { x: 0.15, y: 0.75 },
                colors: ['#ff007f', '#00f0ff', '#ffffff'],
            })
            confetti({
                particleCount: 55,
                angle: 120,
                spread: 65,
                origin: { x: 0.85, y: 0.75 },
                colors: ['#ff007f', '#00f0ff', '#ffffff'],
            })
        }, 180)
    }

    const handleHugBear = () => {
        setHugCount((c) => c + 1)
        fireHeartBurst(35)
    }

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

                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-[#00f0ff]/30 text-[10px] font-mono tracking-[0.25em] text-[#00f0ff] uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff007f] animate-ping" />
                    SECRET_GIFT // FOR_YOU
                </div>

                <div className="w-16" />
            </div>

            {/* Center Stage */}
            <div className="flex-1 flex flex-col items-center justify-center px-4 pb-8">
                <AnimatePresence mode="wait">
                    {!unwrapped ? (
                        <motion.button
                            key="wrapped-box"
                            type="button"
                            onClick={handleUnwrap}
                            initial={{ opacity: 0, scale: 0.85, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.15, rotate: 6 }}
                            whileHover={{ scale: 1.06 }}
                            whileTap={{ scale: 0.94 }}
                            className="relative flex flex-col items-center justify-center rounded-3xl p-10 md:p-12 backdrop-blur-md border border-white/15 cursor-pointer text-center"
                            style={{
                                background: 'rgba(13, 8, 25, 0.78)',
                                boxShadow:
                                    '0 0 40px rgba(255, 0, 127, 0.3), 0 0 80px rgba(0, 240, 255, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
                            }}
                        >
                            <motion.div
                                animate={{ y: [-6, 6, -6], rotate: [-2, 2, -2] }}
                                transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                                className="relative w-28 h-28 rounded-3xl flex items-center justify-center mb-6 border border-[#ff007f]/40"
                                style={{
                                    background:
                                        'linear-gradient(135deg, rgba(255,0,127,0.3), rgba(0,240,255,0.25))',
                                    boxShadow: '0 0 30px rgba(255,0,127,0.4)',
                                }}
                            >
                                <Gift className="w-14 h-14 text-white drop-shadow-[0_0_12px_#ff007f]" />
                                <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-[#00f0ff] animate-spin" />
                            </motion.div>

                            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-linear-to-r from-[#00f0ff] via-white to-[#ff007f] bg-clip-text text-transparent mb-2">
                                A Little Present For You
                            </h2>
                            <p className="text-xs font-mono tracking-[0.25em] text-[#00f0ff] uppercase animate-pulse">
                                Tap to unwrap ✨
                            </p>
                        </motion.button>
                    ) : (
                        <motion.div
                            key="teddy-reveal"
                            initial={{ opacity: 0, scale: 0.75, y: 24 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            transition={{ type: 'spring', damping: 16, stiffness: 220 }}
                            className="relative w-full max-w-md rounded-3xl p-8 backdrop-blur-md border border-white/15 text-center flex flex-col items-center"
                            style={{
                                background: 'rgba(13, 8, 25, 0.8)',
                                boxShadow:
                                    '0 0 45px rgba(255, 0, 127, 0.35), 0 0 90px rgba(0, 240, 255, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
                            }}
                        >
                            {/* Interactive Chibi Teddy Bear */}
                            <motion.button
                                type="button"
                                onClick={handleHugBear}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.93 }}
                                animate={{ y: [-4, 4, -4] }}
                                transition={{
                                    y: { repeat: Infinity, duration: 3.4, ease: 'easeInOut' },
                                }}
                                aria-label="Hug teddy bear"
                                className="relative cursor-pointer focus:outline-none mb-4"
                            >
                                {/* Soft ambient aura behind bear */}
                                <span className="absolute inset-4 rounded-full bg-[#ff007f]/20 blur-2xl pointer-events-none" />
                                <ChibiTeddyBear hugCount={hugCount} />
                            </motion.button>

                            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-linear-to-r from-[#ff007f] via-white to-[#00f0ff] bg-clip-text text-transparent drop-shadow-[0_0_16px_rgba(255,0,127,0.45)] mb-2">
                                I think you will like this one
                            </h2>

                            <p className="text-xs font-mono text-gray-400 mb-6 flex items-center gap-1.5">
                                <Heart className="w-3.5 h-3.5 text-[#ff007f] fill-[#ff007f]" />
                                {hugCount === 0
                                    ? 'Tap the teddy bear for a hug'
                                    : `Hugged ×${hugCount} — sending extra love!`}
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setUnwrapped(false)
                                    setHugCount(0)
                                }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/20 hover:border-[#00f0ff] text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
                            >
                                <RotateCcw className="w-3.5 h-3.5 text-[#00f0ff]" />
                                Wrap Again
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    )
}

function ChibiTeddyBear({ hugCount }: { hugCount: number }) {
    return (
        <svg
            viewBox="0 0 320 330"
            className="w-56 h-56 md:w-64 md:h-64 drop-shadow-[0_0_24px_rgba(255,0,127,0.3)]"
            role="img"
            aria-label="Cute teddy bear holding a glowing heart"
        >
            <defs>
                <radialGradient id="furGrad" cx="40%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#d99b66" />
                    <stop offset="65%" stopColor="#b87642" />
                    <stop offset="100%" stopColor="#8c5228" />
                </radialGradient>
                <radialGradient id="muzzleGrad" cx="50%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="#ffe8d6" />
                    <stop offset="100%" stopColor="#f3c6a5" />
                </radialGradient>
                <radialGradient id="heartGrad" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#ff77bc" />
                    <stop offset="55%" stopColor="#ff007f" />
                    <stop offset="100%" stopColor="#b8005c" />
                </radialGradient>
            </defs>

            {/* Layer 1: Ears (behind head) */}
            <circle cx="92" cy="72" r="34" fill="url(#furGrad)" />
            <circle cx="92" cy="74" r="18" fill="#ff85b3" opacity="0.8" />
            <circle cx="228" cy="72" r="34" fill="url(#furGrad)" />
            <circle cx="228" cy="74" r="18" fill="#ff85b3" opacity="0.8" />

            {/* Layer 2: Body / Torso & Feet */}
            <ellipse cx="160" cy="235" rx="68" ry="62" fill="url(#furGrad)" />
            <ellipse cx="160" cy="242" rx="44" ry="42" fill="url(#muzzleGrad)" opacity="0.7" />

            {/* Feet */}
            <ellipse cx="110" cy="288" rx="30" ry="22" fill="url(#furGrad)" />
            <ellipse cx="110" cy="289" rx="16" ry="11" fill="#ff9ec4" opacity="0.75" />
            <ellipse cx="210" cy="288" rx="30" ry="22" fill="url(#furGrad)" />
            <ellipse cx="210" cy="289" rx="16" ry="11" fill="#ff9ec4" opacity="0.75" />

            {/* Head (Chibi ~55% proportion) */}
            <ellipse cx="160" cy="128" rx="84" ry="74" fill="url(#furGrad)" />

            {/* Cyber-cyan bow tie */}
            <path d="M160 196 L132 184 L132 208 Z" fill="#00f0ff" />
            <path d="M160 196 L188 184 L188 208 Z" fill="#00f0ff" />
            <circle cx="160" cy="196" r="7" fill="#ffffff" />

            {/* Layer 3: Glowing Heart Centerpiece */}
            <motion.g
                key={hugCount}
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
                style={{ transformOrigin: '160px 235px' }}
            >
                <path
                    d="M160 278 C160 278 106 244 106 208 C106 189 121 176 138 176 C149 176 156 182 160 189 C164 182 171 176 182 176 C199 176 214 189 214 208 C214 244 160 278 160 278 Z"
                    fill="url(#heartGrad)"
                />
                {/* Heart specular highlight */}
                <ellipse
                    cx="132"
                    cy="198"
                    rx="10"
                    ry="5"
                    transform="rotate(-30 132 198)"
                    fill="#ffffff"
                    opacity="0.65"
                />
            </motion.g>

            {/* Layer 4: Paws hugging the heart */}
            <ellipse
                cx="106"
                cy="224"
                rx="22"
                ry="16"
                transform="rotate(28 106 224)"
                fill="url(#furGrad)"
            />
            <ellipse
                cx="214"
                cy="224"
                rx="22"
                ry="16"
                transform="rotate(-28 214 224)"
                fill="url(#furGrad)"
            />

            {/* Layer 5: Facial Features */}
            {/* Rosy cheeks */}
            <ellipse cx="106" cy="144" rx="14" ry="8" fill="#ff4d94" opacity="0.45" />
            <ellipse cx="214" cy="144" rx="14" ry="8" fill="#ff4d94" opacity="0.45" />

            {/* Blinking Eyes */}
            <motion.g
                animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
                transition={{
                    repeat: Infinity,
                    duration: 4.2,
                    times: [0, 0.46, 0.49, 0.52, 1],
                }}
                style={{ transformOrigin: '160px 122px' }}
            >
                <circle cx="124" cy="122" r="10.5" fill="#140c1c" />
                <circle cx="120.5" cy="118.5" r="3.5" fill="#ffffff" />
                <circle cx="127" cy="125" r="1.5" fill="#00f0ff" />

                <circle cx="196" cy="122" r="10.5" fill="#140c1c" />
                <circle cx="192.5" cy="118.5" r="3.5" fill="#ffffff" />
                <circle cx="199" cy="125" r="1.5" fill="#00f0ff" />
            </motion.g>

            {/* Snout / Muzzle */}
            <ellipse cx="160" cy="146" rx="30" ry="22" fill="url(#muzzleGrad)" />
            {/* Nose */}
            <ellipse cx="160" cy="139" rx="10" ry="7" fill="#3a1c1a" />
            <ellipse cx="157" cy="137" rx="3" ry="1.5" fill="#ffffff" opacity="0.6" />
            {/* Smile */}
            <path
                d="M160 146 L160 153 M149 152 Q154.5 160 160 153 Q165.5 160 171 152"
                fill="none"
                stroke="#3a1c1a"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    )
}
