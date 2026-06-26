import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

const SIZE = 5

function createRandomBoard(): boolean[] {
  const board = Array(SIZE * SIZE).fill(false)
  for (let i = 0; i < 10; i++) {
    const idx = Math.floor(Math.random() * SIZE * SIZE)
    toggle(board, idx)
  }
  return board
}

function toggle(board: boolean[], idx: number): boolean[] {
  const next = [...board]
  const row = Math.floor(idx / SIZE)
  const col = idx % SIZE
  const neighbors = [
    idx,
    row > 0 ? idx - SIZE : -1,
    row < SIZE - 1 ? idx + SIZE : -1,
    col > 0 ? idx - 1 : -1,
    col < SIZE - 1 ? idx + 1 : -1,
  ]
  neighbors.forEach(n => { if (n >= 0) next[n] = !next[n] })
  return next
}

export default function LightsOut({ onBack }: { onBack: () => void }) {
  const [board, setBoard] = useState<boolean[]>(createRandomBoard)
  const [moves, setMoves] = useState(0)
  const [highScore, setHighScore] = useLocalStorage('lights-high', Infinity)

  const solved = board.every(v => !v)

  const handleClick = (idx: number) => {
    if (solved) return
    setBoard(prev => toggle(prev, idx))
    setMoves(m => {
      const next = m + 1
      if (toggle(board, idx).every(v => !v)) {
        setHighScore(h => Math.min(h === Infinity ? next : h, next))
      }
      return next
    })
  }

  const reset = () => {
    setBoard(createRandomBoard())
    setMoves(0)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <h1 className="text-xl font-bold text-white">💡 ライツアウト</h1>
          <button onClick={reset} className="text-slate-400 hover:text-white text-sm">リセット</button>
        </div>

        <p className="text-slate-400 text-sm text-center mb-4">全てのライトを消そう<br/>クリックするとタイルと隣接マスが切り替わる</p>

        <div className="flex gap-4 mb-6 text-center">
          <div className="flex-1 bg-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">手数</div>
            <div className="text-xl font-bold text-white">{moves}</div>
          </div>
          <div className="flex-1 bg-slate-800 rounded-xl p-3">
            <div className="text-xs text-slate-400">ベスト</div>
            <div className="text-xl font-bold text-amber-400">{highScore === Infinity ? '-' : `${highScore}手`}</div>
          </div>
        </div>

        <div className="grid grid-cols-5 gap-2 bg-slate-800 rounded-2xl p-3 mb-4">
          {board.map((lit, i) => (
            <button
              key={i}
              onClick={() => handleClick(i)}
              className={`aspect-square rounded-xl transition-all ${
                lit
                  ? 'bg-yellow-400 shadow-lg shadow-yellow-500/50 hover:bg-yellow-300'
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>

        <div className="text-center text-sm text-slate-400">
          点灯: {board.filter(Boolean).length} / {SIZE * SIZE}
        </div>

        {solved && (
          <div className="mt-4 bg-yellow-500/20 border border-yellow-500/40 rounded-2xl p-5 text-center">
            <div className="text-3xl mb-2">💡</div>
            <div className="text-xl font-bold text-white">全消灯！</div>
            <div className="text-slate-300 text-sm mb-4">{moves}手でクリア</div>
            <button onClick={reset} className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold px-6 py-2 rounded-xl">
              もう一度
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
