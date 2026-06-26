import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

interface Question {
  q: string
  options: string[]
  answer: number
  category: string
}

const QUESTIONS: Question[] = [
  { q: '日本で一番高い山は？', options: ['富士山', '北岳', '奥穂高岳', '槍ヶ岳'], answer: 0, category: '地理' },
  { q: '水の化学式は？', options: ['CO₂', 'H₂O', 'NaCl', 'O₂'], answer: 1, category: '科学' },
  { q: '1年は何日？', options: ['354日', '360日', '365日', '366日'], answer: 2, category: '常識' },
  { q: '円周率πの小数第1位は？', options: ['1', '2', '3', '4'], answer: 3, category: '数学' },
  { q: '世界で一番大きい国（面積）は？', options: ['中国', 'カナダ', 'アメリカ', 'ロシア'], answer: 3, category: '地理' },
  { q: '光の速さは？', options: ['約3万km/秒', '約30万km/秒', '約300万km/秒', '約3億km/秒'], answer: 1, category: '科学' },
  { q: '日本の首都は？', options: ['大阪', '名古屋', '東京', '京都'], answer: 2, category: '地理' },
  { q: 'モナリザを描いた画家は？', options: ['ミケランジェロ', 'ラファエロ', 'ボッティチェリ', 'レオナルド・ダ・ヴィンチ'], answer: 3, category: '芸術' },
  { q: '人間の体で最も大きい臓器は？', options: ['心臓', '肝臓', '肺', '皮膚'], answer: 3, category: '科学' },
  { q: '素数でないのはどれ？', options: ['2', '3', '9', '11'], answer: 2, category: '数学' },
  { q: '太陽系で最大の惑星は？', options: ['土星', '天王星', '木星', '海王星'], answer: 2, category: '科学' },
  { q: 'シェイクスピアの作品は？', options: ['ドン・キホーテ', 'ハムレット', '神曲', '変身'], answer: 1, category: '文学' },
  { q: '1オクターブは何音？', options: ['5音', '7音', '8音', '12音'], answer: 2, category: '音楽' },
  { q: '日本語のひらがなは何文字？', options: ['46文字', '48文字', '50文字', '52文字'], answer: 0, category: '言語' },
  { q: 'ダイヤモンドの主成分は？', options: ['ケイ素', '炭素', 'アルミニウム', '鉄'], answer: 1, category: '科学' },
  { q: '正三角形の内角の和は？', options: ['90度', '120度', '180度', '360度'], answer: 2, category: '数学' },
  { q: 'オリンピックのマークは何色の輪？', options: ['3色', '4色', '5色', '6色'], answer: 2, category: '常識' },
  { q: '最初のコンピューターゲームとされるのは？', options: ['パックマン', 'テトリス', 'ポン', 'スペースインベーダー'], answer: 2, category: 'テクノロジー' },
  { q: '血液型の種類（ABO式）は？', options: ['3種類', '4種類', '5種類', '6種類'], answer: 1, category: '科学' },
  { q: '江戸幕府を開いたのは？', options: ['豊臣秀吉', '足利尊氏', '徳川家康', '織田信長'], answer: 2, category: '歴史' },
]

export default function TriviaQuiz({ onBack }: { onBack: () => void }) {
  const [questions] = useState(() => [...QUESTIONS].sort(() => Math.random() - 0.5))
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [highScore, setHighScore] = useLocalStorage('trivia-high', 0)

  const q = questions[current]
  const total = questions.length

  const handleSelect = (i: number) => {
    if (selected !== null) return
    setSelected(i)
    if (i === q.answer) setScore(s => s + 1)
  }

  const handleNext = () => {
    if (current + 1 >= total) {
      setHighScore(h => Math.max(h, score + (selected === q.answer ? 0 : 0)))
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
          <div className="text-5xl mb-4">{score >= total * 0.8 ? '🏆' : score >= total * 0.5 ? '👍' : '😅'}</div>
          <h2 className="text-3xl font-bold text-white mb-2">{score} / {total}</h2>
          <p className="text-slate-400 mb-2">
            {score >= total * 0.8 ? '素晴らしい！' : score >= total * 0.5 ? 'なかなかです！' : 'もっと頑張ろう！'}
          </p>
          <p className="text-amber-400 text-sm mb-8">ベスト: {Math.max(highScore, score)}</p>
          <div className="flex gap-3">
            <button onClick={onBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl">
              ホーム
            </button>
            <button onClick={() => { setCurrent(0); setSelected(null); setScore(0); setFinished(false) }} className="flex-1 bg-purple-500 hover:bg-purple-400 text-white font-bold py-3 rounded-xl">
              もう一度
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-slate-400 hover:text-white transition-colors">← 戻る</button>
          <span className="text-slate-400 text-sm">{current + 1} / {total}</span>
          <span className="text-purple-400 font-bold">{score}点</span>
        </div>

        <div className="w-full bg-slate-700 rounded-full h-2 mb-6">
          <div className="bg-purple-500 h-2 rounded-full transition-all" style={{ width: `${(current / total) * 100}%` }} />
        </div>

        <div className="bg-slate-800 rounded-2xl p-6 mb-4">
          <span className="text-xs text-purple-400 font-semibold mb-2 block">{q.category}</span>
          <p className="text-xl font-bold text-white">{q.q}</p>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-6">
          {q.options.map((opt, i) => {
            let style = 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
            if (selected !== null) {
              if (i === q.answer) style = 'bg-green-600 border-green-500 text-white'
              else if (i === selected) style = 'bg-red-600 border-red-500 text-white'
              else style = 'bg-slate-800 border-slate-600 text-slate-400'
            }
            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                className={`border rounded-xl px-5 py-4 text-left font-medium transition-all ${style}`}
              >
                <span className="text-sm opacity-60 mr-2">{['A', 'B', 'C', 'D'][i]}.</span>
                {opt}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <button onClick={handleNext} className="w-full bg-purple-500 hover:bg-purple-400 text-white font-bold py-3 rounded-xl">
            {current + 1 >= total ? '結果を見る' : '次の問題 →'}
          </button>
        )}
      </div>
    </div>
  )
}
