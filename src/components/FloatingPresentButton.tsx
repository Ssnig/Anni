import { motion } from 'motion/react'
import { Gift } from 'lucide-react'

interface FloatingPresentButtonProps {
    onClick: () => void
}

export function FloatingPresentButton({ onClick }: FloatingPresentButtonProps) {
    return (
        <motion.button
            type="button"
            onClick={onClick}
            aria-label="Open your present"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
                opacity: 1,
                scale: 1,
                y: [-4, 4, -4],
            }}
            transition={{
                opacity: { duration: 0.3 },
                scale: { type: 'spring', damping: 16, stiffness: 260 },
                y: { repeat: Infinity, duration: 3.2, ease: 'easeInOut' },
            }}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.92 }}
            className="group fixed bottom-6 right-6 z-40 flex items-center justify-center w-14 h-14 rounded-full cursor-pointer border border-white/25"
            style={{
                background:
                    'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45) 0%, rgba(255,0,127,0.45) 45%, rgba(0,240,255,0.35) 85%, rgba(13,8,25,0.85) 100%)',
                boxShadow:
                    '0 0 24px rgba(255,0,127,0.55), 0 0 48px rgba(0,240,255,0.3), inset 0 1px 2px rgba(255,255,255,0.65)',
            }}
        >
            {/* Subtle outer pulse ring */}
            <span className="absolute inset-0 rounded-full border border-[#ff007f]/60 animate-ping pointer-events-none" />

            {/* Specular bubble glint */}
            <span className="absolute top-1.5 left-2.5 w-3.5 h-1.5 rounded-full bg-white/80 blur-[0.5px] -rotate-35 pointer-events-none" />

            <Gift className="w-6 h-6 text-white drop-shadow-[0_0_8px_#ff007f] transition-transform duration-200 group-hover:rotate-12" />

            {/* Hover label pill */}
            <span className="pointer-events-none absolute right-16 whitespace-nowrap rounded-full border border-[#00f0ff]/40 bg-[#0d0819]/90 px-3 py-1 text-[10px] font-mono tracking-[0.22em] text-[#00f0ff] uppercase opacity-0 translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 shadow-[0_0_14px_rgba(0,240,255,0.3)]">
                For You
            </span>
        </motion.button>
    )
}
