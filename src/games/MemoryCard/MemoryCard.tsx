import { useState, useEffect } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐔', '🐧', '🐦']

interface Card {
  id: number
  emoji: string
  flipped: boolean
  matched: boolean
}

function createCards(pairs: number): Card[] {
  const selected = EMOJIS.slice(0, pairs)
  const doubled = [...selected, ...selected]
  const shuffled = doubled.sort(() => Math.random() - 0.5)
  return shuffled.map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }))
}

export default function MemoryCard({ onBack }: { onBack: () => void }) {
  const [pairs, setPairs] = useState(8)
  const [cards, setCards] = useState<Card[]>([])
  const [flipped, setFlipped] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [started, setStarted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [finished, setFinished] = useState(false)
  const [_highScore, setHighScore] = useLocalStorage('memory-high', 0)

  useEffect(() => {
    if (!started || finished) return
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [started, finished])

  const start = () => {
    setCards(createCards(pairs))
    setFlipped([])
    setMoves(0)
    setElapsed(0)
    setFinished(false)
    setStarted(true)
  }

  const handleFlip = (id: number) => {
    const card = cards[id]
    if (card.flipped || card.matched || flipped.length >= 2) return

    const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c)
    const newFlipped = [...flipped, id]
    setCards(newCards)
    setFlipped(newFlipped)

    if (newFlipped.length === 2) {
      setMoves(m => m + 1)
      const [a, b] = newFlipped
      if (newCards[a].emoji === newCards[b].emoji) {
        const matched = newCards.map(c => newFlipped.includes(c.id) ? { ...c, matched: true } : c)
        setCards(matched)
        setFlipped([])
        if (matched.every(c => c.matched)) {
          setFinished(true)
          const finalScore = Math.max(1, 1000 - moves * 5 - elapsed * 2)
          setHighScore(h => Math.max(h, finalScore))
        }
      } else {
        setTimeout(() => {
          setCards(prev => prev.map(c => newFlipped.includes(c.id) ? { ...c, flipped: false } : c))
          setFlipped([])
        }, 800)
      }
    }
  }

  if (!started || finished) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="flex items-center justify-between mb-8">
            <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
            <h1 className="text-2xl font-bold text-white">🃏 神経衰弱</h1>
            <div />
          </div>

          {finished && (
            <div className="bg-slate-800 rounded-2xl p-6 text-center mb-6 border border-green-500/30">
              <div className="text-4xl mb-2">🎉</div>
              <div className="text-xl font-bold text-white mb-1">クリア！</div>
              <div className="text-slate-400 text-sm">{moves}手 / {elapsed}秒</div>
            </div>
          )}

          <div className="bg-slate-800 rounded-2xl p-6 mb-6">
            <p className="text-slate-300 text-sm mb-3">ペア数</p>
            <div className="grid grid-cols-3 gap-2">
              {[6, 8, 12].map(n => (
                <button
                  key={n}
                  onClick={() => setPairs(n)}
                  className={`py-2 rounded-xl font-semibold transition-all ${
                    pairs === n ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {n}ペア
                </button>
              ))}
            </div>
          </div>

          <button onClick={start} className="w-full bg-green-500 hover:bg-green-400 text-white font-bold py-4 rounded-2xl text-lg">
            スタート
          </button>
        </div>
      </div>
    )
  }

  const cols = pairs <= 8 ? 4 : 6

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-6 px-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setStarted(false)} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <div className="flex gap-4 text-sm">
            <span className="text-slate-300">{moves}手</span>
            <span className="text-slate-300">{elapsed}秒</span>
            <span className="text-green-400">{cards.filter(c => c.matched).length / 2}/{pairs}ペア</span>
          </div>
        </div>

        <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {cards.map(card => (
            <button
              key={card.id}
              onClick={() => handleFlip(card.id)}
              className={`aspect-square rounded-xl text-2xl font-bold transition-all ${
                card.matched
                  ? 'bg-green-700 opacity-50'
                  : card.flipped
                  ? 'bg-blue-500'
                  : 'bg-slate-700 hover:bg-slate-600'
              }`}
            >
              {card.flipped || card.matched ? card.emoji : '?'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
