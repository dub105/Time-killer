import { useState } from 'react'

type Grid = boolean[][]
type Clues = number[][]

interface Puzzle {
  name: string
  grid: Grid
}

const PUZZLES: Puzzle[] = [
  {
    name: 'ハート',
    grid: [
      [false, true, true, false, true, true, false],
      [true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true],
      [false, true, true, true, true, true, false],
      [false, false, true, true, true, false, false],
      [false, false, false, true, false, false, false],
      [false, false, false, false, false, false, false],
    ],
  },
  {
    name: '家',
    grid: [
      [false, false, true, false, false],
      [false, true, true, true, false],
      [true, true, true, true, true],
      [true, false, true, false, true],
      [true, false, true, false, true],
    ],
  },
  {
    name: '星',
    grid: [
      [false, false, true, false, false],
      [false, true, true, true, false],
      [true, true, true, true, true],
      [false, true, true, true, false],
      [true, false, true, false, true],
    ],
  },
  {
    name: '魚',
    grid: [
      [false, false, false, true, true],
      [false, true, true, true, false],
      [true, true, true, true, true],
      [false, true, true, true, false],
      [false, false, false, true, true],
    ],
  },
]

function computeClues(grid: Grid): { rowClues: Clues; colClues: Clues } {
  const rows = grid.length
  const cols = grid[0].length

  const rowClues: Clues = grid.map(row => {
    const clue: number[] = []
    let count = 0
    row.forEach(cell => {
      if (cell) count++
      else if (count > 0) { clue.push(count); count = 0 }
    })
    if (count > 0) clue.push(count)
    return clue.length ? clue : [0]
  })

  const colClues: Clues = Array.from({ length: cols }, (_, c) => {
    const clue: number[] = []
    let count = 0
    for (let r = 0; r < rows; r++) {
      if (grid[r][c]) count++
      else if (count > 0) { clue.push(count); count = 0 }
    }
    if (count > 0) clue.push(count)
    return clue.length ? clue : [0]
  })

  return { rowClues, colClues }
}

type CellState = 'empty' | 'filled' | 'crossed'

export default function Nonogram({ onBack }: { onBack: () => void }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const [started, setStarted] = useState(false)
  const puzzle = PUZZLES[puzzleIdx]
  const rows = puzzle.grid.length
  const cols = puzzle.grid[0].length
  const [cells, setCells] = useState<CellState[][]>(() => Array.from({ length: rows }, () => Array(cols).fill('empty')))
  const [solved, setSolved] = useState(false)
  const [drawMode, setDrawMode] = useState<'filled' | 'crossed'>('filled')
  const [mistakes, setMistakes] = useState(0)

  const { rowClues, colClues } = computeClues(puzzle.grid)

  const reset = (idx = puzzleIdx) => {
    const p = PUZZLES[idx]
    setCells(Array.from({ length: p.grid.length }, () => Array(p.grid[0].length).fill('empty')))
    setSolved(false)
    setMistakes(0)
    setStarted(true)
  }

  const handleCell = (r: number, c: number) => {
    if (solved) return
    const next = cells.map(row => [...row])
    const cur = next[r][c]
    if (cur === drawMode) next[r][c] = 'empty'
    else {
      if (drawMode === 'filled' && !puzzle.grid[r][c]) setMistakes(m => m + 1)
      next[r][c] = drawMode
    }
    setCells(next)

    const isSolved = puzzle.grid.every((row, ri) => row.every((cell, ci) => {
      const state = next[ri][ci]
      return cell ? state === 'filled' : state !== 'filled'
    }))
    if (isSolved) setSolved(true)
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="text-slate-400 hover:text-white">← 戻る</button>
            <h1 className="text-2xl font-bold text-white">🖼️ ノノグラム</h1>
            <div />
          </div>
          <div className="bg-slate-800 rounded-2xl p-6 mb-6">
            <p className="text-slate-300 text-sm mb-3">パズルを選択</p>
            <div className="grid grid-cols-2 gap-2">
              {PUZZLES.map((p, i) => (
                <button key={i} onClick={() => setPuzzleIdx(i)}
                  className={`py-3 rounded-xl font-semibold transition-all ${puzzleIdx === i ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <p className="text-slate-400 text-sm text-center mb-4">数字のヒントを元にマスを塗りつぶそう</p>
          <button onClick={() => reset(puzzleIdx)} className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-4 rounded-2xl text-lg">
            スタート
          </button>
        </div>
      </div>
    )
  }

  const CELL_SIZE = Math.min(36, Math.floor(280 / Math.max(rows, cols)))

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-6 px-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setStarted(false)} className="text-slate-400 hover:text-white">← 戻る</button>
          <h2 className="text-lg font-bold text-white">{puzzle.name}</h2>
          <button onClick={() => reset()} className="text-slate-400 hover:text-white text-sm">リセット</button>
        </div>

        <div className="flex gap-3 mb-4 justify-center">
          <button onClick={() => setDrawMode('filled')}
            className={`px-4 py-2 rounded-xl font-semibold text-sm ${drawMode === 'filled' ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
            ■ 塗る
          </button>
          <button onClick={() => setDrawMode('crossed')}
            className={`px-4 py-2 rounded-xl font-semibold text-sm ${drawMode === 'crossed' ? 'bg-red-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
            × 消す
          </button>
          <span className="flex items-center text-sm text-slate-400">ミス: <span className="text-red-400 font-bold ml-1">{mistakes}</span></span>
        </div>

        <div className="overflow-auto flex justify-center">
          <div>
            <div className="flex">
              <div style={{ width: `${Math.max(...colClues.map(c => c.length)) * 16}px` }} />
              <div className="flex">
                {rowClues.map((clue, i) => (
                  <div key={i} style={{ width: `${CELL_SIZE}px`, height: `${Math.max(...colClues.map(c => c.length)) * 20}px` }}
                    className="flex flex-col items-center justify-end pb-1">
                    {clue.map((n, j) => (
                      <div key={j} className="text-xs text-white font-bold leading-4">{n}</div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {cells.map((row, r) => (
              <div key={r} className="flex">
                <div style={{ width: `${Math.max(...colClues.map(c => c.length)) * 16}px` }}
                  className="flex items-center justify-end pr-1 gap-0.5">
                  {colClues[r]?.map((n, j) => (
                    <span key={j} className="text-xs text-white font-bold">{n}</span>
                  ))}
                </div>
                {row.map((cell, c) => (
                  <button key={c}
                    onClick={() => handleCell(r, c)}
                    style={{ width: `${CELL_SIZE}px`, height: `${CELL_SIZE}px` }}
                    className={`border border-slate-600 text-xs font-bold transition-all ${
                      cell === 'filled' ? 'bg-indigo-500'
                      : cell === 'crossed' ? 'bg-slate-700 text-red-400'
                      : 'bg-slate-800 hover:bg-slate-700'
                    } ${(c + 1) % 5 === 0 ? 'border-r-2 border-r-slate-400' : ''} ${(r + 1) % 5 === 0 ? 'border-b-2 border-b-slate-400' : ''}`}>
                    {cell === 'crossed' ? '×' : ''}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {solved && (
          <div className="mt-4 bg-indigo-500/20 border border-indigo-500/40 rounded-2xl p-5 text-center">
            <div className="text-3xl mb-2">🎨</div>
            <div className="text-xl font-bold text-white">完成！「{puzzle.name}」</div>
            <div className="text-slate-400 text-sm mb-4">ミス: {mistakes}回</div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setStarted(false)} className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-4 py-2 rounded-xl text-sm">
                別のパズル
              </button>
              <button onClick={() => reset()} className="bg-indigo-500 hover:bg-indigo-400 text-white font-bold px-4 py-2 rounded-xl text-sm">
                もう一度
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
