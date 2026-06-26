import { useState, useEffect, useCallback } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

type Op = '+' | '-' | '×' | '÷'

interface Question {
  a: number
  b: number
  op: Op
  answer: number
}

function generateQuestion(level: number): Question {
  const ops: Op[] = level === 1 ? ['+', '-'] : level === 2 ? ['+', '-', '×'] : ['+', '-', '×', '÷']
  const op = ops[Math.floor(Math.random() * ops.length)]
  let a: number, b: number, answer: number

  switch (op) {
    case '+':
      a = Math.floor(Math.random() * (10 * level)) + 1
      b = Math.floor(Math.random() * (10 * level)) + 1
      answer = a + b
      break
    case '-':
      a = Math.floor(Math.random() * (10 * level)) + 1 + 5
      b = Math.floor(Math.random() * a) + 1
      answer = a - b
      break
    case '×':
      a = Math.floor(Math.random() * 9) + 2
      b = Math.floor(Math.random() * 9) + 2
      answer = a * b
      break
    default:
      b = Math.floor(Math.random() * 9) + 2
      answer = Math.floor(Math.random() * 9) + 2
      a = b * answer
      break
  }

  return { a, b, op, answer }
}

const TIME_LIMIT = 30

export default function MathChallenge({ onBack }: { onBack: () => void }) {
  const [level, setLevel] = useState<1 | 2 | 3>(1)
  const [started, setStarted] = useState(false)
  const [question, setQuestion] = useState<Question | null>(null)
  const [input, setInput] = useState('')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [highScore, setHighScore] = useLocalStorage(`math-high-${level}`, 0)

  const nextQuestion = useCallback(() => {
    setQuestion(generateQuestion(level))
    setInput('')
    setFeedback(null)
  }, [level])

  useEffect(() => {
    if (!started) return
    if (timeLeft <= 0) return
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [started, timeLeft])

  const handleStart = () => {
    setScore(0)
    setTimeLeft(TIME_LIMIT)
    setStarted(true)
    setQuestion(generateQuestion(level))
    setInput('')
  }

  const handleSubmit = () => {
    if (!question || timeLeft <= 0) return
    const val = parseInt(input)
    if (val === question.answer) {
      setFeedback('correct')
      setScore(s => s + 1)
    } else {
      setFeedback('wrong')
    }
    setTimeout(nextQuestion, 400)
  }

  useEffect(() => {
    if (timeLeft === 0 && started) {
      setHighScore(h => Math.max(h, score))
    }
  }, [timeLeft, started, score, setHighScore])

  if (!started || timeLeft === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
            <h1 className="text-2xl font-bold text-white">🧮 計算チャレンジ</h1>
            <div />
          </div>

          {timeLeft === 0 && (
            <div className="bg-slate-800 rounded-2xl p-6 text-center mb-6 border border-slate-600">
              <div className="text-4xl mb-2">🎯</div>
              <div className="text-2xl font-bold text-white mb-1">{score} 問正解！</div>
              <div className="text-slate-400 text-sm">ベスト: {highScore} 問</div>
            </div>
          )}

          <div className="bg-slate-800 rounded-2xl p-6 mb-6">
            <p className="text-slate-300 text-sm mb-3">難易度</p>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as const).map(l => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`py-2 rounded-xl font-semibold transition-all ${
                    level === l ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {l === 1 ? '初級' : l === 2 ? '中級' : '上級'}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleStart} className="w-full bg-blue-500 hover:bg-blue-400 text-white font-bold py-4 rounded-2xl text-lg">
            スタート ({TIME_LIMIT}秒)
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => { setStarted(false); setTimeLeft(0) }} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <div className={`text-3xl font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-white'}`}>{timeLeft}秒</div>
          <div className="text-right">
            <div className="text-xs text-slate-400">正解</div>
            <div className="text-xl font-bold text-green-400">{score}</div>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl p-8 text-center mb-6">
          <div className={`text-5xl font-bold mb-2 transition-colors ${
            feedback === 'correct' ? 'text-green-400' : feedback === 'wrong' ? 'text-red-400' : 'text-white'
          }`}>
            {question?.a} {question?.op} {question?.b} = ?
          </div>
        </div>

        <input
          autoFocus
          type="number"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          className="w-full bg-slate-700 text-white text-center text-2xl font-bold rounded-xl px-4 py-4 mb-4 outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="答えを入力"
        />
        <button onClick={handleSubmit} className="w-full bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 rounded-xl text-lg">
          答える
        </button>
      </div>
    </div>
  )
}
