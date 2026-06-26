import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

interface KanjiQuestion {
  kanji: string
  reading: string
  meaning: string
  options: string[]
  type: 'reading' | 'meaning'
}

const KANJI_DATA = [
  { kanji: '山', reading: 'やま', meaning: '山・丘' },
  { kanji: '川', reading: 'かわ', meaning: '川・河' },
  { kanji: '火', reading: 'ひ', meaning: '火・炎' },
  { kanji: '水', reading: 'みず', meaning: '水・液体' },
  { kanji: '木', reading: 'き', meaning: '木・樹木' },
  { kanji: '日', reading: 'ひ', meaning: '日・太陽' },
  { kanji: '月', reading: 'つき', meaning: '月・衛星' },
  { kanji: '星', reading: 'ほし', meaning: '星・星空' },
  { kanji: '空', reading: 'そら', meaning: '空・天空' },
  { kanji: '海', reading: 'うみ', meaning: '海・大海' },
  { kanji: '花', reading: 'はな', meaning: '花・植物' },
  { kanji: '鳥', reading: 'とり', meaning: '鳥・飛ぶ動物' },
  { kanji: '魚', reading: 'さかな', meaning: '魚・水中動物' },
  { kanji: '猫', reading: 'ねこ', meaning: '猫・ペット' },
  { kanji: '犬', reading: 'いぬ', meaning: '犬・ペット' },
  { kanji: '雨', reading: 'あめ', meaning: '雨・降水' },
  { kanji: '雪', reading: 'ゆき', meaning: '雪・白い結晶' },
  { kanji: '風', reading: 'かぜ', meaning: '風・大気の動き' },
  { kanji: '光', reading: 'ひかり', meaning: '光・明かり' },
  { kanji: '音', reading: 'おと', meaning: '音・サウンド' },
  { kanji: '心', reading: 'こころ', meaning: '心・精神' },
  { kanji: '手', reading: 'て', meaning: '手・腕の先' },
  { kanji: '目', reading: 'め', meaning: '目・視覚器官' },
  { kanji: '耳', reading: 'みみ', meaning: '耳・聴覚器官' },
  { kanji: '口', reading: 'くち', meaning: '口・発声器官' },
  { kanji: '足', reading: 'あし', meaning: '足・脚' },
  { kanji: '力', reading: 'ちから', meaning: '力・エネルギー' },
  { kanji: '金', reading: 'きん', meaning: '金・貴金属' },
  { kanji: '石', reading: 'いし', meaning: '石・岩' },
  { kanji: '土', reading: 'つち', meaning: '土・大地' },
]

function buildQuestions(): KanjiQuestion[] {
  const shuffled = [...KANJI_DATA].sort(() => Math.random() - 0.5).slice(0, 10)
  return shuffled.map(item => {
    const type: 'reading' | 'meaning' = Math.random() < 0.5 ? 'reading' : 'meaning'
    const others = KANJI_DATA.filter(k => k !== item).sort(() => Math.random() - 0.5).slice(0, 3)
    const correctAnswer = type === 'reading' ? item.reading : item.meaning
    const wrongAnswers = others.map(k => type === 'reading' ? k.reading : k.meaning)
    const options = [...wrongAnswers, correctAnswer].sort(() => Math.random() - 0.5)
    return { ...item, options, type }
  })
}

export default function KanjiQuiz({ onBack }: { onBack: () => void }) {
  const [questions] = useState(buildQuestions)
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [highScore, setHighScore] = useLocalStorage('kanji-high', 0)

  const q = questions[current]

  const handleSelect = (opt: string) => {
    if (selected !== null) return
    setSelected(opt)
    const correct = q.type === 'reading' ? q.reading : q.meaning
    if (opt === correct) setScore(s => s + 1)
  }

  const handleNext = () => {
    if (current + 1 >= questions.length) {
      setHighScore(h => Math.max(h, score + (selected === (q.type === 'reading' ? q.reading : q.meaning) ? 0 : 0)))
      setHighScore(h => Math.max(h, score))
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
    }
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="text-5xl mb-4">漢</div>
          <h2 className="text-3xl font-bold text-white mb-2">{score} / {questions.length}</h2>
          <p className="text-amber-400 text-sm mb-8">ベスト: {Math.max(highScore, score)} 問</p>
          <div className="flex gap-3">
            <button onClick={onBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl">ホーム</button>
            <button onClick={() => { setCurrent(0); setSelected(null); setScore(0); setFinished(false) }} className="flex-1 bg-amber-500 hover:bg-amber-400 text-white font-bold py-3 rounded-xl">もう一度</button>
          </div>
        </div>
      </div>
    )
  }

  const correct = q.type === 'reading' ? q.reading : q.meaning

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-slate-400 hover:text-white">← 戻る</button>
          <span className="text-slate-400 text-sm">{current + 1} / {questions.length}</span>
          <span className="text-amber-400 font-bold">{score}点</span>
        </div>

        <div className="w-full bg-slate-700 rounded-full h-2 mb-6">
          <div className="bg-amber-500 h-2 rounded-full transition-all" style={{ width: `${(current / questions.length) * 100}%` }} />
        </div>

        <div className="bg-slate-800 rounded-2xl p-8 text-center mb-4">
          <div className="text-7xl font-bold text-white mb-4">{q.kanji}</div>
          <p className="text-slate-400 text-sm">
            {q.type === 'reading' ? 'この漢字の読み方は？' : 'この漢字の意味は？'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {q.options.map((opt, i) => {
            let style = 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
            if (selected !== null) {
              if (opt === correct) style = 'bg-green-600 border-green-500 text-white'
              else if (opt === selected) style = 'bg-red-600 border-red-500 text-white'
              else style = 'bg-slate-800 border-slate-600 text-slate-400'
            }
            return (
              <button key={i} onClick={() => handleSelect(opt)}
                className={`border rounded-xl px-4 py-3 font-medium text-sm transition-all ${style}`}>
                {opt}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <button onClick={handleNext} className="w-full bg-amber-500 hover:bg-amber-400 text-white font-bold py-3 rounded-xl">
            {current + 1 >= questions.length ? '結果を見る' : '次へ →'}
          </button>
        )}
      </div>
    </div>
  )
}
