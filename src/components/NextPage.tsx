import { motion } from 'motion/react'
import { Heart, ArrowLeft, Sparkles, HeartHandshake, Blocks } from 'lucide-react'

interface NextPageProps {
    onGoBack?: () => void
    onOpenMemory?: () => void
    onOpenReasons?: () => void
    onOpenPlans?: () => void
}

export function NextPage({ onGoBack, onOpenMemory, onOpenReasons, onOpenPlans }: NextPageProps) {
    return (
        <div className="relative z-20 flex flex-col items-center justify-center p-4 w-full max-w-2xl select-none">
            <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', damping: 20, stiffness: 260, delay: 0.2 }}
                className="relative w-full rounded-3xl p-8 md:p-12 backdrop-blur-2xl border border-white/10 text-center"
                style={{
                    background: 'rgba(13, 8, 25, 0.75)',
                    boxShadow:
                        '0 0 45px rgba(0, 240, 255, 0.3), 0 0 90px rgba(255, 0, 127, 0.22), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
                }}
            >
                {/* Cyber Status Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-[#ff007f]/30 text-[10px] font-mono tracking-[0.25em] text-[#ff007f] uppercase mb-6 drop-shadow-[0_0_6px_#ff007f]">
                    <span className="w-2 h-2 rounded-full bg-[#ff007f] animate-ping" />
                    STAGE_02 // ACCESS_GRANTED
                </div>

                {/* Pulsing Core */}
                <div className="relative w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <span className="absolute inset-0 rounded-full bg-[#00f0ff]/30 blur-xl animate-pulse" />
                    <Heart className="w-14 h-14 text-[#00f0ff] fill-[#00f0ff] drop-shadow-[0_0_20px_#00f0ff] animate-bounce" />
                    <Sparkles className="absolute top-0 right-0 w-6 h-6 text-[#ff007f] animate-spin" />
                </div>

                <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-linear-to-r from-[#ff007f] via-white to-[#00f0ff] bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(0,240,255,0.5)] mb-4">
                    The Next Chapter
                </h2>

                <p className="text-sm md:text-base text-gray-300 leading-relaxed font-sans max-w-md mx-auto mb-8">
                  You made it through the tunnel. This is where your next page begins —
                  fill this space with whatever comes next, my love. ♾️
                </p>

                {/* Placeholder slots for the real next-page content */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                    {onOpenMemory ? (
                        <motion.button
                            onClick={onOpenMemory}
                            whileHover={{ scale: 1.04, borderColor: 'rgba(0,240,255,0.6)' }}
                            whileTap={{ scale: 0.97 }}
                            className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-xs font-mono text-gray-300 hover:text-white transition-colors cursor-pointer"
                        >
                            <span className="text-[#00f0ff] block mb-1">01</span>
                            Memory Lane →
                        </motion.button>
                    ) : (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs font-mono text-gray-400">
                            <span className="text-[#00f0ff] block mb-1">01</span>
                            Memory Lane
                        </div>
                    )}
                    {onOpenPlans ? (
                        <motion.button
                            onClick={onOpenPlans}
                            whileHover={{ scale: 1.04, borderColor: 'rgba(245,158,11,0.6)' }}
                            whileTap={{ scale: 0.97 }}
                            className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-xs font-mono text-gray-300 hover:text-white transition-colors cursor-pointer"
                        >
                            <span className="flex items-center gap-1.5 text-[#f59e0b] mb-1">
                                02 <Blocks className="w-3 h-3" />
                            </span>
                            Future Plans →
                        </motion.button>
                    ) : (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs font-mono text-gray-400">
                            <span className="text-[#00f0ff] block mb-1">02</span>
                            Future Plans
                        </div>
                    )}
                    {onOpenReasons ? (
                        <motion.button
                            onClick={onOpenReasons}
                            whileHover={{ scale: 1.04, borderColor: 'rgba(255,0,127,0.6)' }}
                            whileTap={{ scale: 0.97 }}
                            className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left text-xs font-mono text-gray-300 hover:text-white transition-colors cursor-pointer"
                        >
                            <span className="flex items-center gap-1.5 text-[#ff007f] mb-1">
                                03 <HeartHandshake className="w-3 h-3" />
                            </span>
                            Reasons I Love You →
                        </motion.button>
                    ) : (
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs font-mono text-gray-400">
                            <span className="text-[#00f0ff] block mb-1">03</span>
                            Reasons I Love You
                        </div>
                    )}
                </div>

                {/* Back Button */}
                {onGoBack && (
                    <button
                        onClick={onGoBack}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/20 hover:border-[#ff007f] text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#ff007f]" />
                        Return to Gate
                    </button>
                )}
            </motion.div>
        </div>
    )
}
