import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import confetti from 'canvas-confetti'
import {
    ArrowLeft,
    Play,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    ChevronsDown,
    RotateCw,
    Pause,
    Trophy,
} from 'lucide-react'
import { FUTURE_PLANS } from '../data/plans'

const COLS = 10
const ROWS = 18

const SHAPES = {
    I: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
    ],
    O: [
        [1, 1],
        [1, 1],
    ],
    T: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0],
    ],
    L: [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0],
    ],
    J: [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0],
    ],
    S: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0],
    ],
    Z: [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0],
    ],
} as const

type Tetromino = keyof typeof SHAPES
const TYPES = Object.keys(SHAPES) as Tetromino[]

const COLORS: Record<Tetromino, string> = {
    I: '#00f0ff',
    O: '#ff007f',
    T: '#a855f7',
    L: '#f59e0b',
    J: '#60a5fa',
    S: '#34d399',
    Z: '#fb7185',
}

interface CellData {
    color: string
    planId: number
    active?: boolean
}
type BoardGrid = (CellData | null)[][]

interface ActivePiece {
    type: Tetromino
    rot: number
    x: number
    y: number
    planId: number
}

type Status = 'ready' | 'playing' | 'paused' | 'over'

interface GameState {
    board: BoardGrid
    piece: ActivePiece | null
    nextType: Tetromino
    score: number
    lines: number
    planCursor: number
    status: Status
    completedPlans: number[]
}

// ---------- pure helpers ----------

const emptyBoard = (): BoardGrid =>
    Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => null))

const rotCW = (m: number[][]): number[][] => m[0].map((_, i) => m.map((r) => r[i]).reverse())

const shapeOf = (type: Tetromino, rot: number): number[][] => {
    let m: number[][] = SHAPES[type].map((r) => r.slice())
    for (let i = 0; i < rot; i++) m = rotCW(m)
    return m
}

const collides = (board: BoardGrid, m: number[][], px: number, py: number): boolean => {
    for (let dy = 0; dy < m.length; dy++) {
        for (let dx = 0; dx < m[dy].length; dx++) {
            if (!m[dy][dx]) continue
            const nx = px + dx
            const ny = py + dy
            if (nx < 0 || nx >= COLS || ny >= ROWS) return true
            if (ny >= 0 && board[ny][nx]) return true
        }
    }
    return false
}

const randomType = (): Tetromino => TYPES[Math.floor(Math.random() * TYPES.length)]

const makePiece = (type: Tetromino, planId: number): ActivePiece => ({
    type,
    rot: 0,
    x: Math.floor((COLS - SHAPES[type][0].length) / 2),
    y: 0,
    planId,
})

const lockAndSpawn = (prev: GameState): GameState => {
    if (!prev.piece) return prev
    const piece = prev.piece
    const board = prev.board.map((r) => r.slice())
    const m = shapeOf(piece.type, piece.rot)
    const color = COLORS[piece.type]
    let toppedOut = false

    m.forEach((row, dy) =>
        row.forEach((v, dx) => {
            if (!v) return
            const ny = piece.y + dy
            const nx = piece.x + dx
            if (ny < 0) {
                toppedOut = true
                return
            }
            if (ny < ROWS && nx >= 0 && nx < COLS) board[ny][nx] = { color, planId: piece.planId }
        })
    )

    // clear full rows and collect the plans that were built on them
    const fullRows = new Set<number>()
    board.forEach((row, r) => {
        if (row.every(Boolean)) fullRows.add(r)
    })
    const completed = new Set(prev.completedPlans)
    const kept: BoardGrid = []
    board.forEach((row, r) => {
        if (fullRows.has(r)) row.forEach((c) => c && completed.add(c.planId))
        else kept.push(row)
    })
    while (kept.length < ROWS) kept.unshift(Array.from({ length: COLS }, () => null))

    const lines = prev.lines + fullRows.size
    const score = prev.score + fullRows.size * 120

    const spawnType = prev.nextType
    const following = randomType()
    const newPiece = makePiece(spawnType, prev.planCursor % FUTURE_PLANS.length)
    const over = toppedOut || collides(kept, shapeOf(spawnType, 0), newPiece.x, newPiece.y)

    return {
        ...prev,
        board: kept,
        piece: over ? null : newPiece,
        nextType: following,
        score,
        lines,
        planCursor: prev.planCursor + 1,
        status: over ? 'over' : 'playing',
        completedPlans: [...completed],
    }
}

const startGame = (): GameState => ({
    board: emptyBoard(),
    piece: makePiece(randomType(), 0),
    nextType: randomType(),
    score: 0,
    lines: 0,
    planCursor: 1,
    status: 'playing',
    completedPlans: [],
})

// ---------- component ----------

interface FuturePlansProps {
    onGoBack?: () => void
}

export function FuturePlans({ onGoBack }: FuturePlansProps) {
    const [game, setGame] = useState<GameState>(() => ({
        ...startGame(),
        status: 'ready',
        piece: null,
        nextType: randomType(),
    }))
    const start = useCallback(() => setGame(startGame()), [])

    const tryMove = useCallback((dx: number) => {
        setGame((prev) => {
            if (prev.status !== 'playing' || !prev.piece) return prev
            const m = shapeOf(prev.piece.type, prev.piece.rot)
            if (collides(prev.board, m, prev.piece.x + dx, prev.piece.y)) return prev
            return { ...prev, piece: { ...prev.piece, x: prev.piece.x + dx } }
        })
    }, [])

    const tryRotate = useCallback(() => {
        setGame((prev) => {
            if (prev.status !== 'playing' || !prev.piece) return prev
            const nextRot = (prev.piece.rot + 1) % 4
            const m = shapeOf(prev.piece.type, nextRot)
            for (const kick of [0, -1, 1, -2, 2]) {
                if (!collides(prev.board, m, prev.piece.x + kick, prev.piece.y)) {
                    return { ...prev, piece: { ...prev.piece, rot: nextRot, x: prev.piece.x + kick } }
                }
            }
            return prev
        })
    }, [])

    const softDrop = useCallback(() => {
        setGame((prev) => {
            if (prev.status !== 'playing' || !prev.piece) return prev
            const m = shapeOf(prev.piece.type, prev.piece.rot)
            if (collides(prev.board, m, prev.piece.x, prev.piece.y + 1)) {
                return lockAndSpawn(prev)
            }
            return { ...prev, piece: { ...prev.piece, y: prev.piece.y + 1 }, score: prev.score + 1 }
        })
    }, [])

    const hardDrop = useCallback(() => {
        setGame((prev) => {
            if (prev.status !== 'playing' || !prev.piece) return prev
            const m = shapeOf(prev.piece.type, prev.piece.rot)
            let gy = prev.piece.y
            while (!collides(prev.board, m, prev.piece.x, gy + 1)) gy++
            const dropped = {
                ...prev,
                piece: { ...prev.piece, y: gy },
                score: prev.score + (gy - prev.piece.y) * 2,
            }
            return lockAndSpawn(dropped)
        })
    }, [])

    const togglePause = useCallback(() => {
        setGame((prev) => {
            if (prev.status === 'playing') return { ...prev, status: 'paused' }
            if (prev.status === 'paused') return { ...prev, status: 'playing' }
            return prev
        })
    }, [])

    // gravity tick — speed increases as lines are cleared
    const tick = useCallback(() => {
        setGame((prev) => {
            if (prev.status !== 'playing' || !prev.piece) return prev
            const m = shapeOf(prev.piece.type, prev.piece.rot)
            if (collides(prev.board, m, prev.piece.x, prev.piece.y + 1)) {
                return lockAndSpawn(prev)
            }
            return { ...prev, piece: { ...prev.piece, y: prev.piece.y + 1 } }
        })
    }, [])

    useEffect(() => {
        if (game.status !== 'playing') return
        const id = window.setInterval(tick, Math.max(110, 620 - game.lines * 30))
        return () => window.clearInterval(id)
    }, [game.status, game.lines, tick])

    // confetti burst whenever a line clears
    const prevLinesRef = useRef(game.lines)
    useEffect(() => {
        if (game.lines > prevLinesRef.current) {
            confetti({
                particleCount: 70,
                spread: 85,
                origin: { x: 0.5, y: 0.55 },
                colors: ['#00f0ff', '#ff007f', '#f59e0b', '#ffffff'],
            })
        }
        prevLinesRef.current = game.lines
    }, [game.lines])

    // keyboard controls
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault()
                    tryMove(-1)
                    break
                case 'ArrowRight':
                    e.preventDefault()
                    tryMove(1)
                    break
                case 'ArrowUp':
                case 'x':
                case 'X':
                    e.preventDefault()
                    tryRotate()
                    break
                case 'ArrowDown':
                    e.preventDefault()
                    softDrop()
                    break
                case ' ':
                    e.preventDefault()
                    hardDrop()
                    break
                case 'p':
                case 'P':
                case 'Escape':
                    togglePause()
                    break
                case 'Enter':
                    if (game.status !== 'playing') start()
                    break
            }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [tryMove, tryRotate, softDrop, hardDrop, togglePause, start, game.status])

    // ---------- derived render data ----------

    const display: (CellData | null)[][] = game.board.map((r) => r.map((c) => (c ? { ...c } : null)))
    const ghostCells = new Set<string>()

    if (game.piece && (game.status === 'playing' || game.status === 'paused')) {
        const m = shapeOf(game.piece.type, game.piece.rot)
        let gy = game.piece.y
        while (!collides(game.board, m, game.piece.x, gy + 1)) gy++
        m.forEach((row, dy) =>
            row.forEach((v, dx) => {
                if (!v) return
                const ny = game.piece!.y + dy
                const nx = game.piece!.x + dx
                if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS) {
                    display[ny][nx] = {
                        color: COLORS[game.piece!.type],
                        planId: game.piece!.planId,
                        active: true,
                    }
                }
                const ghostY = gy + dy
                if (ghostY >= 0 && ghostY < ROWS && nx >= 0 && nx < COLS) {
                    ghostCells.add(`${ghostY},${nx}`)
                }
            })
        )
    }

    // floating plan label that rides on top of the falling piece
    let pieceLabel: { left: number; top: number; width: number; text: string } | null = null
    if (game.piece && game.status === 'playing') {
        const m = shapeOf(game.piece.type, game.piece.rot)
        let minX = 99
        let maxX = -1
        let minY = 99
        let maxY = -1
        m.forEach((row, dy) =>
            row.forEach((v, dx) => {
                if (!v) return
                minX = Math.min(minX, dx)
                maxX = Math.max(maxX, dx)
                minY = Math.min(minY, dy)
                maxY = Math.max(maxY, dy)
            })
        )
        const plan = FUTURE_PLANS[game.piece.planId]
        pieceLabel = {
            left: ((game.piece.x + minX) / COLS) * 100,
            top: Math.max(2, ((game.piece.y + minY) / ROWS) * 100),
            width: ((maxX - minX + 1) / COLS) * 100,
            text: plan.title,
        }
    }

    const currentPlan = game.piece ? FUTURE_PLANS[game.piece.planId] : null
    const nextMatrix = shapeOf(game.nextType, 0)
    const nextColor = COLORS[game.nextType]

    return (
        <div className="relative z-20 flex h-dvh w-full flex-col select-none">
            {/* Header */}
            <div className="flex items-center justify-between px-5 md:px-10 py-5">
                {onGoBack ? (
                    <motion.button
                        onClick={onGoBack}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/20 hover:border-[#f59e0b] text-xs font-mono text-gray-300 hover:text-white transition-all cursor-pointer"
                    >
                        <ArrowLeft className="w-3.5 h-3.5 text-[#f59e0b]" />
                        BACK
                    </motion.button>
                ) : (
                    <div />
                )}

                <div className="text-center">
                    <div className="text-[10px] font-mono tracking-[0.35em] text-[#f59e0b] uppercase drop-shadow-[0_0_8px_#f59e0b]">
                        FUTURE PLANS
                    </div>
                    <div className="text-[9px] font-mono tracking-[0.2em] text-gray-500 uppercase mt-1">
                        stack the plans, clear the rows
                    </div>
                </div>

                <div className="text-right font-mono">
                    <div className="text-lg font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.6)]">
                        {game.score}
                    </div>
                    <div className="text-[9px] tracking-[0.2em] text-[#34d399] uppercase">
                        {game.lines} lines
                    </div>
                </div>
            </div>

            {/* Play area */}
            <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 px-4 pb-4 overflow-y-auto">
                {/* Board */}
                <div className="relative">
                    <div
                        className="relative rounded-2xl border border-white/15 bg-[#0d0819]/80 p-2"
                        style={{
                            width: 'min(88vw, 320px)',
                            boxShadow:
                                '0 0 40px rgba(245, 158, 11, 0.15), inset 0 1px 1px rgba(255,255,255,0.15)',
                        }}
                    >
                        <div
                            className="grid gap-[2px]"
                            style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
                        >
                            {display.map((row, r) =>
                                row.map((cell, c) => {
                                    const isGhost = !cell && ghostCells.has(`${r},${c}`)
                                    const ghostColor = game.piece ? COLORS[game.piece.type] : '#fff'
                                    return (
                                        <div
                                            key={`${r}-${c}`}
                                            className="aspect-square rounded-[3px]"
                                            style={
                                                cell
                                                    ? {
                                                          background: `linear-gradient(145deg, ${cell.color}ee 0%, ${cell.color}55 100%)`,
                                                          boxShadow: cell.active
                                                              ? `0 0 10px ${cell.color}, inset 0 1px 0 rgba(255,255,255,0.4)`
                                                              : `0 0 5px ${cell.color}55, inset 0 1px 0 rgba(255,255,255,0.25)`,
                                                          border: '1px solid rgba(255,255,255,0.14)',
                                                      }
                                                    : isGhost
                                                      ? {
                                                            border: `1px dashed ${ghostColor}88`,
                                                            background: `${ghostColor}14`,
                                                        }
                                                      : { background: 'rgba(255,255,255,0.03)' }
                                            }
                                        />
                                    )
                                })
                            )}
                        </div>

                        {/* plan label riding on the falling piece */}
                        {pieceLabel && (
                            <div
                                className="absolute pointer-events-none z-10"
                                style={{
                                    left: `${pieceLabel.left}%`,
                                    top: `${pieceLabel.top}%`,
                                    width: `${pieceLabel.width}%`,
                                    transform: 'translateY(-110%)',
                                }}
                            >
                                <span className="block truncate rounded-md border border-white/25 bg-black/70 px-1.5 py-0.5 text-center text-[9px] font-mono font-bold tracking-wider text-white/95">
                                    {pieceLabel.text}
                                </span>
                            </div>
                        )}

                        {/* status overlays */}
                        <AnimatePresence>
                            {game.status !== 'playing' && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 rounded-2xl bg-[#020104]/85 backdrop-blur-sm"
                                >
                                    {game.status === 'ready' && (
                                        <>
                                            <Trophy className="w-8 h-8 text-[#f59e0b]" />
                                            <div className="text-sm font-mono tracking-[0.3em] text-white uppercase">
                                                Ready to build?
                                            </div>
                                            <button
                                                onClick={start}
                                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-linear-to-r from-[#f59e0b] to-[#ff007f] text-xs font-mono font-bold text-white tracking-widest cursor-pointer shadow-[0_0_25px_rgba(245,158,11,0.5)]"
                                            >
                                                <Play className="w-4 h-4" />
                                                START BUILDING
                                            </button>
                                        </>
                                    )}
                                    {game.status === 'paused' && (
                                        <>
                                            <Pause className="w-8 h-8 text-[#00f0ff]" />
                                            <div className="text-sm font-mono tracking-[0.3em] text-white uppercase">
                                                Paused
                                            </div>
                                            <button
                                                onClick={togglePause}
                                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono text-white cursor-pointer"
                                            >
                                                <Play className="w-4 h-4 text-[#00f0ff]" />
                                                RESUME
                                            </button>
                                        </>
                                    )}
                                    {game.status === 'over' && (
                                        <>
                                            <Trophy className="w-8 h-8 text-[#ff007f]" />
                                            <div className="text-sm font-mono tracking-[0.3em] text-white uppercase">
                                                Stack Complete
                                            </div>
                                            <div className="text-[10px] font-mono text-gray-400">
                                                score {game.score} · {game.lines} lines ·{' '}
                                                {game.completedPlans.length}/{FUTURE_PLANS.length} plans built
                                            </div>
                                            <button
                                                onClick={start}
                                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-linear-to-r from-[#00f0ff] to-[#ff007f] text-xs font-mono font-bold text-white tracking-widest cursor-pointer shadow-[0_0_25px_rgba(0,240,255,0.5)]"
                                            >
                                                <RotateCcw className="w-4 h-4" />
                                                BUILD AGAIN
                                            </button>
                                        </>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Side panel */}
                <aside className="w-full max-w-[320px] flex flex-col gap-3">
                    {/* Now building */}
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="text-[9px] font-mono tracking-[0.3em] text-[#f59e0b] uppercase mb-2">
                            Now Building
                        </div>
                        {currentPlan ? (
                            <>
                                <div className="text-sm font-bold text-white mb-1">
                                    PLAN_{String(currentPlan.id).padStart(2, '0')} — {currentPlan.title}
                                </div>
                                <p className="text-[11px] text-gray-400 leading-relaxed">{currentPlan.text}</p>
                            </>
                        ) : (
                            <div className="text-[11px] text-gray-500">stack overflowed — game over</div>
                        )}
                    </div>

                    {/* Next + stats */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-col items-center">
                            <div className="text-[9px] font-mono tracking-[0.3em] text-[#00f0ff] uppercase mb-2">
                                Next
                            </div>
                            <div className="grid gap-[2px]" style={{ gridTemplateColumns: 'repeat(4, 12px)' }}>
                                {nextMatrix.flat().map((v, i) => (
                                    <div
                                        key={i}
                                        className="w-3 h-3 rounded-[2px]"
                                        style={
                                            v
                                                ? {
                                                      background: nextColor,
                                                      boxShadow: `0 0 6px ${nextColor}`,
                                                  }
                                                : { background: 'rgba(255,255,255,0.06)' }
                                        }
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-col justify-center gap-1">
                            <div className="text-[9px] font-mono tracking-[0.3em] text-gray-500 uppercase">
                                Plans Built
                            </div>
                            <div className="text-lg font-bold text-white">
                                {game.completedPlans.length}
                                <span className="text-gray-500 text-xs"> / {FUTURE_PLANS.length}</span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                                {game.completedPlans.map((id) => (
                                    <span
                                        key={id}
                                        className="px-1.5 py-0.5 rounded bg-[#34d399]/15 border border-[#34d399]/40 text-[8px] font-mono text-[#34d399]"
                                    >
                                        {FUTURE_PLANS[id - 1]?.title.split(' ')[0]}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>
            </div>

            {/* Touch controls */}
            <div className="grid grid-cols-5 gap-2 px-4 pb-5 w-full max-w-[340px] mx-auto">
                <ControlButton label="Rotate" onPress={tryRotate}>
                    <RotateCw className="w-5 h-5" />
                </ControlButton>
                <ControlButton label="Left" onPress={() => tryMove(-1)}>
                    <ChevronLeft className="w-5 h-5" />
                </ControlButton>
                <ControlButton label="Soft drop" onPress={softDrop}>
                    <ChevronDown className="w-5 h-5" />
                </ControlButton>
                <ControlButton label="Right" onPress={() => tryMove(1)}>
                    <ChevronRight className="w-5 h-5" />
                </ControlButton>
                <ControlButton label="Hard drop" onPress={hardDrop} accent>
                    <ChevronsDown className="w-5 h-5" />
                </ControlButton>
            </div>

            {/* keyboard hint */}
            <div className="pb-4 text-center text-[9px] font-mono tracking-[0.25em] text-gray-600 uppercase">
                ← → move · ↑ rotate · ↓ soft drop · space hard drop · P pause
            </div>
        </div>
    )
}

function ControlButton({
    children,
    label,
    onPress,
    accent,
}: {
    children: React.ReactNode
    label: string
    onPress: () => void
    accent?: boolean
}) {
    return (
        <button
            type="button"
            aria-label={label}
            onPointerDown={(e) => {
                e.preventDefault()
                onPress()
            }}
            className={`h-12 rounded-xl border flex items-center justify-center cursor-pointer transition-all active:scale-90 ${
                accent
                    ? 'border-[#ff007f]/50 bg-[#ff007f]/15 text-[#ff007f] hover:bg-[#ff007f]/25'
                    : 'border-white/15 bg-white/5 text-[#00f0ff] hover:bg-white/10 hover:border-[#00f0ff]/50'
            }`}
            style={{ touchAction: 'none' }}
        >
            {children}
        </button>
    )
}
