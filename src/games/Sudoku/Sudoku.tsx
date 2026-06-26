import { useState, useCallback } from 'react'

type Board = (number | null)[][]
type Notes = Set<number>[][]

function emptyBoard(): Board {
  return Array.from({ length: 9 }, () => Array(9).fill(null))
}

function emptyNotes(): Notes {
  return Array.from({ length: 9 }, () => Array.from({ length: 9 }, () => new Set<number>()))
}

function isValid(board: Board, row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num) return false
    if (board[i][col] === num) return false
  }
  const boxRow = Math.floor(row / 3) * 3
  const boxCol = Math.floor(col / 3) * 3
  for (let r = boxRow; r < boxRow + 3; r++)
    for (let c = boxCol; c < boxCol + 3; c++)
      if (board[r][c] === num) return false
  return true
}

function solve(board: Board): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === null) {
        for (let n = 1; n <= 9; n++) {
          if (isValid(board, r, c, n)) {
            board[r][c] = n
            if (solve(board)) return true
            board[r][c] = null
          }
        }
        return false
      }
    }
  }
  return true
}

function generatePuzzle(difficulty: 'easy' | 'medium' | 'hard'): { puzzle: Board; solution: Board } {
  const board = emptyBoard()
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9]

  for (let i = 0; i < 9; i += 3) {
    const shuffled = [...nums].sort(() => Math.random() - 0.5)
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        board[i + r][i + c] = shuffled[r * 3 + c]
  }

  solve(board)
  const solution = board.map(row => [...row]) as Board

  const removals = difficulty === 'easy' ? 35 : difficulty === 'medium' ? 45 : 55
  const cells = Array.from({ length: 81 }, (_, i) => i).sort(() => Math.random() - 0.5)
  let removed = 0
  for (const idx of cells) {
    if (removed >= removals) break
    const r = Math.floor(idx / 9), c = idx % 9
    const val = board[r][c]
    board[r][c] = null
    removed++
    const copy = board.map(row => [...row]) as Board
    if (!solve(copy)) {
      board[r][c] = val
      removed--
    }
  }

  return { puzzle: board, solution }
}

const CELL_BORDER = (r: number, c: number) => {
  const classes = []
  if (c % 3 === 0 && c !== 0) classes.push('border-l-2 border-l-slate-400')
  if (r % 3 === 0 && r !== 0) classes.push('border-t-2 border-t-slate-400')
  return classes.join(' ')
}

export default function Sudoku({ onBack }: { onBack: () => void }) {
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy')
  const [started, setStarted] = useState(false)
  const [puzzle, setPuzzle] = useState<Board>(emptyBoard)
  const [solution, setSolution] = useState<Board>(emptyBoard)
  const [board, setBoard] = useState<Board>(emptyBoard)
  const [notes, setNotes] = useState<Notes>(emptyNotes)
  const [selected, setSelected] = useState<[number, number] | null>(null)
  const [noteMode, setNoteMode] = useState(false)
  const [errors, setErrors] = useState<Set<string>>(new Set())
  const [solved, setSolved] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [timerRef, setTimerRef] = useState<ReturnType<typeof setInterval> | null>(null)

  const startGame = useCallback(() => {
    const { puzzle: p, solution: s } = generatePuzzle(difficulty)
    setPuzzle(p)
    setSolution(s)
    setBoard(p.map(row => [...row]) as Board)
    setNotes(emptyNotes())
    setSelected(null)
    setErrors(new Set())
    setSolved(false)
    setElapsed(0)
    setStarted(true)
    if (timerRef) clearInterval(timerRef)
    const t = setInterval(() => setElapsed(e => e + 1), 1000)
    setTimerRef(t)
  }, [difficulty, timerRef])

  const handleInput = (num: number) => {
    if (!selected || solved) return
    const [r, c] = selected
    if (puzzle[r][c] !== null) return

    if (noteMode) {
      const newNotes = notes.map(row => row.map(cell => new Set(cell)))
      if (newNotes[r][c].has(num)) newNotes[r][c].delete(num)
      else newNotes[r][c].add(num)
      setNotes(newNotes)
      return
    }

    const newBoard = board.map(row => [...row]) as Board
    newBoard[r][c] = num

    const newErrors = new Set<string>()
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 9; j++)
        if (newBoard[i][j] !== null && newBoard[i][j] !== solution[i][j])
          newErrors.add(`${i},${j}`)

    setBoard(newBoard)
    setErrors(newErrors)

    const isSolved = newBoard.every((row, ri) => row.every((cell, ci) => cell === solution[ri][ci]))
    if (isSolved) {
      setSolved(true)
      if (timerRef) clearInterval(timerRef)
    }
  }

  const handleErase = () => {
    if (!selected || solved) return
    const [r, c] = selected
    if (puzzle[r][c] !== null) return
    const newBoard = board.map(row => [...row]) as Board
    newBoard[r][c] = null
    setBoard(newBoard)
    const newErrors = new Set(errors)
    newErrors.delete(`${r},${c}`)
    setErrors(newErrors)
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  if (!started) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="text-slate-400 hover:text-white">← 戻る</button>
            <h1 className="text-2xl font-bold text-white">🧩 数独</h1>
            <div />
          </div>
          <div className="bg-slate-800 rounded-2xl p-6 mb-6">
            <p className="text-slate-300 text-sm mb-3">難易度</p>
            <div className="grid grid-cols-3 gap-2">
              {(['easy', 'medium', 'hard'] as const).map(d => (
                <button key={d} onClick={() => setDifficulty(d)}
                  className={`py-2 rounded-xl font-semibold transition-all ${difficulty === d ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}>
                  {d === 'easy' ? '初級' : d === 'medium' ? '中級' : '上級'}
                </button>
              ))}
            </div>
          </div>
          <button onClick={startGame} className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-4 rounded-2xl text-lg">
            スタート
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-4 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => { setStarted(false); if (timerRef) clearInterval(timerRef) }} className="text-slate-400 hover:text-white">← 戻る</button>
          <div className="flex gap-3 text-sm">
            <span className="text-white">⏱ {formatTime(elapsed)}</span>
            <span className={errors.size > 0 ? 'text-red-400' : 'text-slate-400'}>ミス: {errors.size}</span>
          </div>
          <button onClick={startGame} className="text-slate-400 hover:text-white text-sm">新規</button>
        </div>

        <div className="bg-slate-700 rounded-2xl p-2 mb-3">
          <div className="grid grid-cols-9 border border-slate-400">
            {board.map((row, r) => row.map((val, c) => {
              const isSelected = selected?.[0] === r && selected?.[1] === c
              const isSameNum = selected && board[selected[0]][selected[1]] !== null && val !== null && val === board[selected[0]][selected[1]]
              const isHighlightRC = selected && (selected[0] === r || selected[1] === c || (Math.floor(selected[0] / 3) === Math.floor(r / 3) && Math.floor(selected[1] / 3) === Math.floor(c / 3)))
              const isError = errors.has(`${r},${c}`)
              const isFixed = puzzle[r][c] !== null
              const cellNotes = notes[r][c]

              return (
                <button key={`${r}-${c}`}
                  onClick={() => setSelected([r, c])}
                  className={`aspect-square flex items-center justify-center text-sm font-bold border border-slate-600 relative ${CELL_BORDER(r, c)} ${
                    isSelected ? 'bg-blue-500'
                    : isSameNum ? 'bg-blue-400/30'
                    : isHighlightRC ? 'bg-slate-600'
                    : 'bg-slate-800'
                  } ${isError ? 'text-red-400' : isFixed ? 'text-slate-200' : 'text-blue-300'}`}
                >
                  {val !== null ? val : cellNotes.size > 0 ? (
                    <div className="grid grid-cols-3 gap-0 w-full h-full p-0.5">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
                        <span key={n} className="text-[6px] text-slate-400 flex items-center justify-center">
                          {cellNotes.has(n) ? n : ''}
                        </span>
                      ))}
                    </div>
                  ) : ''}
                </button>
              )
            }))}
          </div>
        </div>

        <div className="flex justify-between items-center mb-3">
          <button onClick={() => setNoteMode(m => !m)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${noteMode ? 'bg-purple-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
            📝 メモ
          </button>
          <button onClick={handleErase} className="px-3 py-1.5 rounded-lg text-sm font-semibold bg-slate-700 text-slate-300 hover:bg-slate-600">
            消去
          </button>
        </div>

        <div className="grid grid-cols-9 gap-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => (
            <button key={n} onClick={() => handleInput(n)}
              className="aspect-square bg-slate-700 hover:bg-slate-600 rounded-lg text-white font-bold text-sm">
              {n}
            </button>
          ))}
        </div>

        {solved && (
          <div className="mt-4 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl p-5 text-center">
            <div className="text-3xl mb-2">🎉</div>
            <div className="text-xl font-bold text-white">クリア！</div>
            <div className="text-slate-300 text-sm mb-4">時間: {formatTime(elapsed)}</div>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setStarted(false)} className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-4 py-2 rounded-xl text-sm">難易度変更</button>
              <button onClick={startGame} className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-4 py-2 rounded-xl text-sm">もう一度</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
