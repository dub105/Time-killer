import { useState, useEffect } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

type Board = number[]

function isSolvable(board: Board): boolean {
  let inversions = 0
  const nums = board.filter(n => n !== 0)
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] > nums[j]) inversions++
  const blankRow = Math.floor(board.indexOf(0) / 4)
  return (inversions + blankRow) % 2 === 0
}

function createBoard(): Board {
  let board: Board
  do {
    board = [...Array(16).keys()].sort(() => Math.random() - 0.5)
  } while (!isSolvable(board) || isSolved(board))
  return board
}

function isSolved(board: Board): boolean {
  return board.every((v, i) => v === (i + 1) % 16)
}

function getNeighbors(blank: number): number[] {
  const neighbors = []
  if (blank % 4 !== 0) neighbors.push(blank - 1)
  if (blank % 4 !== 3) neighbors.push(blank + 1)
  if (blank >= 4) neighbors.push(blank - 4)
  if (blank < 12) neighbors.push(blank + 4)
  return neighbors
}

export default function Puzzle15({ onBack }: { onBack: () => void }) {
  const [board, setBoard] = useState<Board>(createBoard)
  const [moves, setMoves] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(true)
  const [solved, setSolved] = useState(false)
  const [highScore, setHighScore] = useLocalStorage('puzzle15-high', Infinity)

  useEffect(() => {
    if (!running || solved) return
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [running, solved])

  const handleTile = (pos: number) => {
    if (solved) return
    const blank = board.indexOf(0)
    if (!getNeighbors(blank).includes(pos)) return
    const next = [...board]
    next[blank] = next[pos]
    next[pos] = 0
    setBoard(next)
    setMoves(m => m + 1)
    if (isSolved(next)) {
      setSolved(true)
      setRunning(false)
      setHighScore(h => Math.min(h === Infinity ? moves + 1 : h, moves + 1))
    }
  }

  const reset = () => {
    setBoard(createBoard())
    setMoves(0)
    setElapsed(0)
    setSolved(false)
    setRunning(true)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <h1 className="text-xl font-bold text-white">🔀 15パズル</h1>
          <button onClick={reset} className="text-slate-400 hover:text-white text-sm">リセット</button>
        </div>

        <div className="flex gap-4 mb-6 text-center">
          <div className="flex-1 bg-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">手数</div>
            <div className="text-xl font-bold text-white">{moves}</div>
          </div>
          <div className="flex-1 bg-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">時間</div>
            <div className="text-xl font-bold text-white">{elapsed}秒</div>
          </div>
          <div className="flex-1 bg-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">ベスト</div>
            <div className="text-xl font-bold text-amber-400">{highScore === Infinity ? '-' : `${highScore}手`}</div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 bg-slate-700 rounded-2xl p-3">
          {board.map((val, i) => (
            <button
              key={i}
              onClick={() => handleTile(i)}
              className={`aspect-square rounded-xl text-xl font-bold transition-all ${
                val === 0
                  ? 'bg-transparent'
                  : 'bg-slate-800 hover:bg-slate-600 text-white hover:text-blue-300'
              }`}
            >
              {val !== 0 && val}
            </button>
          ))}
        </div>

        {solved && (
          <div className="mt-6 bg-green-500/20 border border-green-500/40 rounded-2xl p-5 text-center">
            <div className="text-3xl mb-2">🎉</div>
            <div className="text-xl font-bold text-white">クリア！</div>
            <div className="text-slate-300 text-sm mb-4">{moves}手 / {elapsed}秒</div>
            <button onClick={reset} className="bg-green-500 hover:bg-green-400 text-white font-bold px-6 py-2 rounded-xl">
              もう一度
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
