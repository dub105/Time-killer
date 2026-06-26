import { useState } from 'react'

type Cell = { mine: boolean; revealed: boolean; flagged: boolean; adjacent: number }
type Board = Cell[][]

const PRESETS = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
}

type Preset = keyof typeof PRESETS

function createBoard(rows: number, cols: number, mines: number, firstR: number, firstC: number): Board {
  const safe = new Set<number>()
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const r = firstR + dr, c = firstC + dc
      if (r >= 0 && r < rows && c >= 0 && c < cols) safe.add(r * cols + c)
    }

  const positions: number[] = []
  for (let i = 0; i < rows * cols; i++) if (!safe.has(i)) positions.push(i)
  const mineSet = new Set<number>()
  while (mineSet.size < mines) mineSet.add(positions[Math.floor(Math.random() * positions.length)])

  const board: Board = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => ({
      mine: mineSet.has(r * cols + c),
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  )

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (!board[r][c].mine)
        board[r][c].adjacent = [-1, 0, 1].flatMap(dr =>
          [-1, 0, 1].map(dc => {
            const nr = r + dr, nc = c + dc
            return nr >= 0 && nr < rows && nc >= 0 && nc < cols && board[nr][nc].mine ? 1 : 0
          })
        ).reduce<number>((a, b) => a + b, 0)

  return board
}

function reveal(board: Board, r: number, c: number): Board {
  if (board[r][c].revealed || board[r][c].flagged) return board
  const next = board.map(row => row.map(cell => ({ ...cell })))
  const stack = [[r, c]]
  while (stack.length) {
    const [cr, cc] = stack.pop()!
    if (next[cr][cc].revealed) continue
    next[cr][cc].revealed = true
    if (next[cr][cc].adjacent === 0 && !next[cr][cc].mine) {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++) {
          const nr = cr + dr, nc = cc + dc
          if (nr >= 0 && nr < next.length && nc >= 0 && nc < next[0].length && !next[nr][nc].revealed)
            stack.push([nr, nc])
        }
    }
  }
  return next
}

const ADJ_COLORS = ['', 'text-blue-400', 'text-green-400', 'text-red-400', 'text-purple-400', 'text-red-600', 'text-cyan-400', 'text-black', 'text-slate-400']

export default function Minesweeper({ onBack }: { onBack: () => void }) {
  const [preset, setPreset] = useState<Preset>('easy')
  const [board, setBoard] = useState<Board | null>(null)
  const [status, setStatus] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle')
  const [flags, setFlags] = useState(0)
  const [time, setTime] = useState(0)
  const [timer, setTimer] = useState<ReturnType<typeof setInterval> | null>(null)

  const { rows, cols, mines } = PRESETS[preset]

  const startTimer = () => {
    const t = setInterval(() => setTime(s => s + 1), 1000)
    setTimer(t)
    return t
  }

  const stopTimer = (t: ReturnType<typeof setInterval> | null) => {
    if (t) clearInterval(t)
    setTimer(null)
  }

  const handleClick = (r: number, c: number) => {
    if (status === 'won' || status === 'lost') return
    if (board && board[r][c].flagged) return

    let b = board
    let t = timer
    if (!b) {
      b = createBoard(rows, cols, mines, r, c)
      t = startTimer()
      setTimer(t)
      setStatus('playing')
    }

    if (b[r][c].revealed) return

    if (b[r][c].mine) {
      const revealed = b.map(row => row.map(cell => ({ ...cell, revealed: cell.mine ? true : cell.revealed })))
      setBoard(revealed)
      setStatus('lost')
      stopTimer(t)
      return
    }

    const next = reveal(b, r, c)
    setBoard(next)

    const won = next.flat().every(cell => cell.mine || cell.revealed)
    if (won) {
      setStatus('won')
      stopTimer(t)
    }
  }

  const handleFlag = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault()
    if (!board || status !== 'playing') return
    const cell = board[r][c]
    if (cell.revealed) return
    const next = board.map(row => row.map(c2 => ({ ...c2 })))
    next[r][c].flagged = !next[r][c].flagged
    setBoard(next)
    setFlags(f => next[r][c].flagged ? f + 1 : f - 1)
  }

  const reset = () => {
    stopTimer(timer)
    setBoard(null)
    setStatus('idle')
    setFlags(0)
    setTime(0)
  }

  if (status === 'idle') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="text-slate-400 hover:text-white">← 戻る</button>
            <h1 className="text-2xl font-bold text-white">💣 マインスイーパー</h1>
            <div />
          </div>
          <div className="bg-slate-800 rounded-2xl p-6 mb-6">
            <p className="text-slate-300 text-sm mb-3">難易度</p>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PRESETS) as Preset[]).map(p => (
                <button key={p} onClick={() => setPreset(p)}
                  className={`py-2 rounded-xl font-semibold transition-all ${preset === p ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                  {p === 'easy' ? '初級' : p === 'medium' ? '中級' : '上級'}
                </button>
              ))}
            </div>
            <p className="text-slate-400 text-xs mt-3 text-center">{rows}×{cols} / 地雷{mines}個</p>
          </div>
          <button onClick={() => setStatus('playing')} className="w-full bg-red-500 hover:bg-red-400 text-white font-bold py-4 rounded-2xl text-lg">
            スタート
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-4 px-2">
      <div className="w-full max-w-3xl">
        <div className="flex items-center justify-between mb-3 px-2">
          <button onClick={onBack} className="text-slate-400 hover:text-white text-sm">← 戻る</button>
          <div className="flex gap-4 text-sm">
            <span className="text-red-400">💣 {mines - flags}</span>
            <span className="text-white">⏱ {time}秒</span>
          </div>
          <button onClick={reset} className="text-slate-400 hover:text-white text-sm">リセット</button>
        </div>

        {(status === 'won' || status === 'lost') && (
          <div className={`text-center py-3 mb-3 rounded-xl ${status === 'won' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
            {status === 'won' ? `🎉 クリア！ ${time}秒` : '💥 ゲームオーバー'}
            <button onClick={reset} className="ml-4 underline text-sm">もう一度</button>
          </div>
        )}

        <div className="overflow-auto">
          <table className="border-collapse mx-auto">
            <tbody>
              {(board || Array.from({ length: rows }, () => Array.from({ length: cols }, () => ({ mine: false, revealed: false, flagged: false, adjacent: 0 })))).map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c} className="p-0">
                      <button
                        onClick={() => handleClick(r, c)}
                        onContextMenu={e => handleFlag(e, r, c)}
                        className={`w-6 h-6 text-xs font-bold border border-slate-600 flex items-center justify-center ${
                          cell.revealed
                            ? cell.mine ? 'bg-red-600' : 'bg-slate-700'
                            : 'bg-slate-500 hover:bg-slate-400 active:bg-slate-600'
                        }`}
                      >
                        {cell.revealed
                          ? cell.mine ? '💣' : cell.adjacent > 0 ? <span className={ADJ_COLORS[cell.adjacent]}>{cell.adjacent}</span> : ''
                          : cell.flagged ? '🚩' : ''}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-center text-slate-500 text-xs mt-2">右クリックで旗を立てる</p>
      </div>
    </div>
  )
}
