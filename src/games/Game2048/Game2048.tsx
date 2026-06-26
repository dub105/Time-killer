import { useState, useEffect, useCallback } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

type Grid = (number | null)[][]

const SIZE = 4

function createEmptyGrid(): Grid {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(null))
}

function addRandom(grid: Grid): Grid {
  const empty: [number, number][] = []
  grid.forEach((row, r) => row.forEach((cell, c) => { if (!cell) empty.push([r, c]) }))
  if (!empty.length) return grid
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  const next = grid.map(row => [...row])
  next[r][c] = Math.random() < 0.9 ? 2 : 4
  return next
}

function initGrid(): Grid {
  return addRandom(addRandom(createEmptyGrid()))
}

function slideRow(row: (number | null)[]): { row: (number | null)[]; score: number } {
  const nums = row.filter(Boolean) as number[]
  let score = 0
  const merged: number[] = []
  let i = 0
  while (i < nums.length) {
    if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
      merged.push(nums[i] * 2)
      score += nums[i] * 2
      i += 2
    } else {
      merged.push(nums[i])
      i++
    }
  }
  while (merged.length < SIZE) merged.push(0)
  return { row: merged.map(n => n || null), score }
}

function moveLeft(grid: Grid): { grid: Grid; score: number; moved: boolean } {
  let totalScore = 0
  let moved = false
  const next = grid.map(row => {
    const { row: newRow, score } = slideRow(row)
    totalScore += score
    if (newRow.some((v, i) => v !== row[i])) moved = true
    return newRow
  })
  return { grid: next, score: totalScore, moved }
}

function rotate90(grid: Grid): Grid {
  return grid[0].map((_, c) => grid.map(row => row[c]).reverse())
}

function move(grid: Grid, dir: 'left' | 'right' | 'up' | 'down') {
  let rotations = 0
  if (dir === 'right') rotations = 2
  if (dir === 'up') rotations = 3
  if (dir === 'down') rotations = 1

  let g = grid
  for (let i = 0; i < rotations; i++) g = rotate90(g)
  const { grid: moved, score, moved: didMove } = moveLeft(g)
  let result = moved
  for (let i = 0; i < (4 - rotations) % 4; i++) result = rotate90(result)
  return { grid: result, score, moved: didMove }
}

function isGameOver(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!grid[r][c]) return false
      if (c + 1 < SIZE && grid[r][c] === grid[r][c + 1]) return false
      if (r + 1 < SIZE && grid[r][c] === grid[r + 1][c]) return false
    }
  }
  return true
}

const TILE_COLORS: Record<number, string> = {
  2: 'bg-slate-600 text-white',
  4: 'bg-slate-500 text-white',
  8: 'bg-orange-500 text-white',
  16: 'bg-orange-400 text-white',
  32: 'bg-orange-300 text-slate-900',
  64: 'bg-red-500 text-white',
  128: 'bg-yellow-400 text-slate-900',
  256: 'bg-yellow-300 text-slate-900',
  512: 'bg-yellow-200 text-slate-900',
  1024: 'bg-amber-400 text-slate-900',
  2048: 'bg-amber-300 text-slate-900',
}

export default function Game2048({ onBack }: { onBack: () => void }) {
  const [grid, setGrid] = useState<Grid>(initGrid)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useLocalStorage('2048-high', 0)
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)

  const handleMove = useCallback((dir: 'left' | 'right' | 'up' | 'down') => {
    if (gameOver) return
    setGrid(prev => {
      const { grid: next, score: gained, moved } = move(prev, dir)
      if (!moved) return prev
      const withNew = addRandom(next)
      setScore(s => {
        const newScore = s + gained
        setHighScore(h => Math.max(h, newScore))
        return newScore
      })
      if (withNew.flat().some(v => v === 2048)) setWon(true)
      if (isGameOver(withNew)) setGameOver(true)
      return withNew
    })
  }, [gameOver, setHighScore])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handleMove('left')
      if (e.key === 'ArrowRight') handleMove('right')
      if (e.key === 'ArrowUp') handleMove('up')
      if (e.key === 'ArrowDown') handleMove('down')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleMove])

  const reset = () => {
    setGrid(initGrid())
    setScore(0)
    setGameOver(false)
    setWon(false)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <h1 className="text-3xl font-bold text-amber-400">2048</h1>
          <button onClick={reset} className="text-slate-400 hover:text-white transition-colors text-sm">リセット</button>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="flex-1 bg-slate-700 rounded-xl p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">スコア</div>
            <div className="text-xl font-bold text-white">{score}</div>
          </div>
          <div className="flex-1 bg-slate-700 rounded-xl p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">ベスト</div>
            <div className="text-xl font-bold text-amber-400">{highScore}</div>
          </div>
        </div>

        <div className="bg-slate-700 rounded-2xl p-3 mb-4">
          <div className="grid grid-cols-4 gap-2">
            {grid.flat().map((val, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg flex items-center justify-center font-bold text-lg transition-all ${
                  val ? (TILE_COLORS[val] || 'bg-amber-200 text-slate-900') : 'bg-slate-600'
                }`}
              >
                {val}
              </div>
            ))}
          </div>
        </div>

        {(gameOver || won) && (
          <div className="bg-slate-800 border border-slate-600 rounded-2xl p-6 text-center mb-4">
            <div className="text-3xl mb-2">{won ? '🎉' : '😢'}</div>
            <div className="text-xl font-bold text-white mb-1">{won ? 'クリア！' : 'ゲームオーバー'}</div>
            <div className="text-slate-400 mb-4">スコア: {score}</div>
            <button onClick={reset} className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-6 py-2 rounded-xl">
              もう一度
            </button>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div />
          <button onClick={() => handleMove('up')} className="bg-slate-700 hover:bg-slate-600 rounded-xl p-3 text-xl">↑</button>
          <div />
          <button onClick={() => handleMove('left')} className="bg-slate-700 hover:bg-slate-600 rounded-xl p-3 text-xl">←</button>
          <button onClick={() => handleMove('down')} className="bg-slate-700 hover:bg-slate-600 rounded-xl p-3 text-xl">↓</button>
          <button onClick={() => handleMove('right')} className="bg-slate-700 hover:bg-slate-600 rounded-xl p-3 text-xl">→</button>
        </div>
        <p className="text-center text-slate-500 text-xs mt-3">矢印キーまたはボタンで操作</p>
      </div>
    </div>
  )
}
