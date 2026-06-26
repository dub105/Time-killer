import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

const COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-yellow-500',
  'bg-green-500', 'bg-blue-500', 'bg-purple-500',
]

type Towers = number[][]

function initTowers(disks: number): Towers {
  return [Array.from({ length: disks }, (_, i) => disks - i), [], []]
}

export default function HanoiTower({ onBack }: { onBack: () => void }) {
  const [disks, setDisks] = useState(4)
  const [towers, setTowers] = useState<Towers>(initTowers(4))
  const [selected, setSelected] = useState<number | null>(null)
  const [moves, setMoves] = useState(0)
  const [_highScore, setHighScore] = useLocalStorage(`hanoi-high-${disks}`, Infinity)
  const [started, setStarted] = useState(false)

  const solved = towers[2].length === disks

  const minMoves = Math.pow(2, disks) - 1

  const handleTower = (tIdx: number) => {
    if (solved) return
    if (selected === null) {
      if (towers[tIdx].length > 0) setSelected(tIdx)
    } else {
      if (selected === tIdx) {
        setSelected(null)
        return
      }
      const from = towers[selected]
      const to = towers[tIdx]
      if (to.length === 0 || from[from.length - 1] < to[to.length - 1]) {
        const next: Towers = towers.map(t => [...t])
        next[tIdx].push(next[selected].pop()!)
        setTowers(next)
        const newMoves = moves + 1
        setMoves(newMoves)
        if (next[2].length === disks) {
          setHighScore(h => Math.min(h === Infinity ? newMoves : h, newMoves))
        }
      }
      setSelected(null)
    }
  }

  const reset = (d = disks) => {
    setTowers(initTowers(d))
    setMoves(0)
    setSelected(null)
    setStarted(true)
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
            <h1 className="text-2xl font-bold text-white">🗼 ハノイの塔</h1>
            <div />
          </div>
          <div className="bg-slate-800 rounded-2xl p-6 mb-6">
            <p className="text-slate-300 text-sm mb-3">円盤の数</p>
            <div className="grid grid-cols-3 gap-2">
              {[3, 4, 5].map(d => (
                <button
                  key={d}
                  onClick={() => setDisks(d)}
                  className={`py-2 rounded-xl font-semibold transition-all ${
                    disks === d ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {d}枚
                </button>
              ))}
            </div>
          </div>
          <p className="text-slate-400 text-sm text-center mb-6">最小手数: {Math.pow(2, disks) - 1}手</p>
          <button onClick={() => reset(disks)} className="w-full bg-red-500 hover:bg-red-400 text-white font-bold py-4 rounded-2xl text-lg">
            スタート
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => setStarted(false)} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <div className="text-center">
            <div className="text-slate-400 text-xs">手数 / 最小</div>
            <div className="text-white font-bold">{moves} / {minMoves}</div>
          </div>
          <button onClick={() => reset(disks)} className="text-slate-400 hover:text-white text-sm">リセット</button>
        </div>

        <p className="text-center text-slate-400 text-sm mb-4">
          {selected !== null ? `タワー ${selected + 1} を選択中 — 移動先を選んでください` : '移動する塔をタップしてください'}
        </p>

        <div className="grid grid-cols-3 gap-4">
          {towers.map((tower, tIdx) => (
            <button
              key={tIdx}
              onClick={() => handleTower(tIdx)}
              className={`relative flex flex-col-reverse items-center pt-2 pb-1 rounded-2xl border-2 transition-all min-h-[200px] ${
                selected === tIdx
                  ? 'border-blue-400 bg-blue-500/10'
                  : 'border-slate-600 bg-slate-800 hover:border-slate-400'
              }`}
            >
              <div className="absolute bottom-1 w-3/4 h-1.5 bg-slate-500 rounded-full" />
              <div className="absolute left-1/2 -translate-x-1/2 w-1 bg-slate-500 rounded-full" style={{ bottom: '10px', top: '16px' }} />
              {tower.map((disk, dIdx) => (
                <div
                  key={dIdx}
                  className={`${COLORS[disk - 1]} rounded-md mb-1 relative z-10`}
                  style={{ width: `${(disk / disks) * 80 + 20}%`, height: '20px' }}
                />
              ))}
              <div className="absolute top-1 text-xs text-slate-500">{tIdx + 1}</div>
            </button>
          ))}
        </div>

        {solved && (
          <div className="mt-6 bg-green-500/20 border border-green-500/40 rounded-2xl p-5 text-center">
            <div className="text-3xl mb-2">🎉</div>
            <div className="text-xl font-bold text-white">クリア！{moves}手</div>
            <div className="text-slate-400 text-sm mb-4">最小手数: {minMoves}手</div>
            <button onClick={() => reset(disks)} className="bg-green-500 hover:bg-green-400 text-white font-bold px-6 py-2 rounded-xl">
              もう一度
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
