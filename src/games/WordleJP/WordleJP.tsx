import { useState, useEffect, useCallback } from 'react'

const ANSWER_WORDS = [
  'あおぞら', 'いちご', 'うみかぜ', 'えがお', 'おにぎり',
  'かぜひき', 'きのこる', 'くもりぞ', 'けしきや', 'こうえん',
  'さくらの', 'しあわせ', 'すいかか', 'せみなき', 'そうじき',
  'たのしい', 'ちからも', 'つよさの', 'てんとう', 'とびこむ',
  'なかよし', 'にほんご', 'ぬくもり', 'ねこのて', 'のびのび',
]

const WORD_LENGTH = 5
const MAX_GUESSES = 6

type LetterState = 'correct' | 'present' | 'absent' | 'empty' | 'filled'

interface GuessRow {
  letters: string[]
  states: LetterState[]
}

function getStates(guess: string[], answer: string[]): LetterState[] {
  const states: LetterState[] = Array(WORD_LENGTH).fill('absent')
  const answerLeft = [...answer]

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guess[i] === answer[i]) {
      states[i] = 'correct'
      answerLeft[i] = ''
    }
  }

  for (let i = 0; i < WORD_LENGTH; i++) {
    if (states[i] === 'correct') continue
    const idx = answerLeft.indexOf(guess[i])
    if (idx !== -1) {
      states[i] = 'present'
      answerLeft[idx] = ''
    }
  }

  return states
}

const STATE_COLORS: Record<LetterState, string> = {
  correct: 'bg-green-600 border-green-600 text-white',
  present: 'bg-yellow-500 border-yellow-500 text-white',
  absent: 'bg-slate-600 border-slate-600 text-white',
  empty: 'bg-transparent border-slate-600 text-white',
  filled: 'bg-transparent border-slate-400 text-white',
}

const HIRAGANA_ROWS = [
  ['あ', 'い', 'う', 'え', 'お'],
  ['か', 'き', 'く', 'け', 'こ'],
  ['さ', 'し', 'す', 'せ', 'そ'],
  ['た', 'ち', 'つ', 'て', 'と'],
  ['な', 'に', 'ぬ', 'ね', 'の'],
  ['は', 'ひ', 'ふ', 'へ', 'ほ'],
  ['ま', 'み', 'む', 'め', 'も'],
  ['や', 'ゆ', 'よ'],
  ['ら', 'り', 'る', 'れ', 'ろ'],
  ['わ', 'を', 'ん'],
  ['゛', '゜', 'ー'],
]

export default function WordleJP({ onBack }: { onBack: () => void }) {
  const [answer] = useState(() => {
    const pool = ANSWER_WORDS.filter(w => w.length === WORD_LENGTH)
    return pool[Math.floor(Math.random() * pool.length)].split('')
  })
  const [guesses, setGuesses] = useState<GuessRow[]>([])
  const [current, setCurrent] = useState<string[]>([])
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [shake, setShake] = useState(false)

  const letterStates: Record<string, LetterState> = {}
  guesses.forEach(g => {
    g.letters.forEach((l, i) => {
      const prev = letterStates[l]
      const cur = g.states[i]
      if (prev === 'correct') return
      letterStates[l] = cur
    })
  })

  const submit = useCallback(() => {
    if (current.length !== WORD_LENGTH) {
      setShake(true)
      setTimeout(() => setShake(false), 500)
      return
    }
    const states = getStates(current, answer)
    const row: GuessRow = { letters: current, states }
    const newGuesses = [...guesses, row]
    setGuesses(newGuesses)
    setCurrent([])

    if (states.every(s => s === 'correct')) {
      setWon(true)
      setGameOver(true)
    } else if (newGuesses.length >= MAX_GUESSES) {
      setGameOver(true)
    }
  }, [current, answer, guesses])

  const addLetter = useCallback((l: string) => {
    if (gameOver || current.length >= WORD_LENGTH) return
    if (l === '゛' || l === '゜') {
      if (current.length === 0) return
      const last = current[current.length - 1]
      const voiced: Record<string, string> = {
        'か': 'が', 'き': 'ぎ', 'く': 'ぐ', 'け': 'げ', 'こ': 'ご',
        'さ': 'ざ', 'し': 'じ', 'す': 'ず', 'せ': 'ぜ', 'そ': 'ぞ',
        'た': 'だ', 'ち': 'ぢ', 'つ': 'づ', 'て': 'で', 'と': 'ど',
        'は': 'ば', 'ひ': 'び', 'ふ': 'ぶ', 'へ': 'べ', 'ほ': 'ぼ',
      }
      const semivoiced: Record<string, string> = {
        'は': 'ぱ', 'ひ': 'ぴ', 'ふ': 'ぷ', 'へ': 'ぺ', 'ほ': 'ぽ',
      }
      const map = l === '゛' ? voiced : semivoiced
      if (map[last]) setCurrent(prev => [...prev.slice(0, -1), map[last]])
      return
    }
    setCurrent(prev => [...prev, l])
  }, [gameOver, current])

  const removeLetter = useCallback(() => {
    setCurrent(prev => prev.slice(0, -1))
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Backspace') removeLetter()
      else if (e.key === 'Enter') submit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [removeLetter, submit])

  const reset = () => {
    window.location.reload()
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-6 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="text-slate-400 hover:text-white">← 戻る</button>
          <h1 className="text-xl font-bold text-white">📝 ワードル</h1>
          <button onClick={reset} className="text-slate-400 hover:text-white text-sm">新しい問題</button>
        </div>
        <p className="text-center text-slate-400 text-xs mb-4">{WORD_LENGTH}文字のひらがなを{MAX_GUESSES}回以内に当てよう</p>

        <div className="grid gap-1 mb-4">
          {Array.from({ length: MAX_GUESSES }, (_, rowIdx) => {
            const guess = guesses[rowIdx]
            const isCurrent = rowIdx === guesses.length
            const letters = guess ? guess.letters : isCurrent ? current : []
            const states = guess ? guess.states : Array(WORD_LENGTH).fill(isCurrent && letters.length > 0 ? 'filled' : 'empty') as LetterState[]

            return (
              <div key={rowIdx} className={`grid grid-cols-5 gap-1 ${isCurrent && shake ? 'animate-bounce' : ''}`}>
                {Array.from({ length: WORD_LENGTH }, (_, i) => (
                  <div key={i} className={`h-12 flex items-center justify-center text-xl font-bold border-2 rounded ${STATE_COLORS[states[i]]}`}>
                    {letters[i] || ''}
                  </div>
                ))}
              </div>
            )
          })}
        </div>

        {gameOver && (
          <div className={`rounded-2xl p-4 text-center mb-3 ${won ? 'bg-green-500/20 border border-green-500/40' : 'bg-red-500/20 border border-red-500/40'}`}>
            <div className="text-xl font-bold text-white mb-1">{won ? '🎉 正解！' : '😢 残念…'}</div>
            {!won && <div className="text-slate-300 text-sm">正解: {answer.join('')}</div>}
            <button onClick={reset} className="mt-2 bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-lg text-sm">
              もう一度
            </button>
          </div>
        )}

        <div className="space-y-1">
          {HIRAGANA_ROWS.map((row, ri) => (
            <div key={ri} className="flex justify-center gap-1">
              {row.map(l => {
                const state = letterStates[l]
                return (
                  <button key={l} onClick={() => addLetter(l)}
                    className={`w-9 h-9 rounded text-sm font-semibold transition-all ${
                      state === 'correct' ? 'bg-green-600 text-white'
                      : state === 'present' ? 'bg-yellow-500 text-white'
                      : state === 'absent' ? 'bg-slate-600 text-slate-400'
                      : 'bg-slate-700 hover:bg-slate-600 text-white'
                    }`}
                  >
                    {l}
                  </button>
                )
              })}
            </div>
          ))}
          <div className="flex justify-center gap-2 mt-1">
            <button onClick={removeLetter} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded font-semibold text-sm">
              ← 削除
            </button>
            <button onClick={submit} className="bg-green-600 hover:bg-green-500 text-white px-6 py-2 rounded font-semibold text-sm">
              確定
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
