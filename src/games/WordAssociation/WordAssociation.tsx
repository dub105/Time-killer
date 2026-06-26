import { useState } from 'react'
import { useLocalStorage } from '../../hooks/useLocalStorage'

interface WordPuzzle {
  hints: string[]
  answer: string
  options: string[]
  category: string
}

const PUZZLES: WordPuzzle[] = [
  { hints: ['丸い', '黄色い', '空にある', '昼間輝く'], answer: '太陽', options: ['太陽', '月', '星', '雲'], category: '自然' },
  { hints: ['冷たい', '白い', '冬に降る', '溶ける'], answer: '雪', options: ['雪', '雨', '霧', '氷'], category: '自然' },
  { hints: ['4本足', '鳴き声はニャー', 'ひげがある', 'ペット'], answer: '猫', options: ['猫', '犬', 'ウサギ', 'ネズミ'], category: '動物' },
  { hints: ['甘い', '赤い', '小さい', 'ケーキに乗る'], answer: 'いちご', options: ['いちご', 'りんご', 'トマト', 'さくらんぼ'], category: '食べ物' },
  { hints: ['切れる', '台所で使う', '金属製', '料理道具'], answer: '包丁', options: ['包丁', 'フォーク', 'スプーン', 'ハサミ'], category: '道具' },
  { hints: ['読む', '紙でできている', '文字がある', '図書館にある'], answer: '本', options: ['本', '新聞', '雑誌', 'ノート'], category: '文具' },
  { hints: ['泳ぐ', 'えら', 'うろこ', '川や海に住む'], answer: '魚', options: ['魚', 'カメ', 'カエル', 'クジラ'], category: '動物' },
  { hints: ['円形', '金属', '買い物で使う', '財布に入れる'], answer: 'コイン', options: ['コイン', '紙幣', 'カード', 'チェック'], category: '日常' },
  { hints: ['空を飛ぶ', '羽がある', '鳴く', '巣を作る'], answer: '鳥', options: ['鳥', 'コウモリ', '蝶', 'トンボ'], category: '動物' },
  { hints: ['暗い', '光る', '夜空にある', '無数に輝く'], answer: '星', options: ['星', '月', '宇宙船', '花火'], category: '自然' },
  { hints: ['熱い', '茶色', '苦い', '朝に飲む'], answer: 'コーヒー', options: ['コーヒー', '紅茶', 'ホットチョコレート', '緑茶'], category: '飲み物' },
  { hints: ['四角い', 'ガラス', '画面がある', 'どこでも持ち歩く'], answer: 'スマートフォン', options: ['スマートフォン', 'タブレット', 'カメラ', '電卓'], category: 'テクノロジー' },
  { hints: ['ハーブ', '緑色', '料理に使う', '香りが強い'], answer: 'バジル', options: ['バジル', 'パセリ', 'ミント', 'ローズマリー'], category: '食べ物' },
  { hints: ['青い', '広い', '深い', '波がある'], answer: '海', options: ['海', '湖', '川', 'プール'], category: '自然' },
  { hints: ['脚がある', '座る', '木製', '4本足'], answer: '椅子', options: ['椅子', 'テーブル', 'ベンチ', 'ソファ'], category: '家具' },
]

export default function WordAssociation({ onBack }: { onBack: () => void }) {
  const [puzzles] = useState(() => [...PUZZLES].sort(() => Math.random() - 0.5))
  const [current, setCurrent] = useState(0)
  const [revealedHints, setRevealedHints] = useState(1)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [highScore, setHighScore] = useLocalStorage('wordassoc-high', 0)

  const puzzle = puzzles[current]
  const maxPoints = puzzle.hints.length - revealedHints + 1

  const handleReveal = () => {
    if (revealedHints < puzzle.hints.length) setRevealedHints(r => r + 1)
  }

  const handleSelect = (opt: string) => {
    if (selected !== null) return
    setSelected(opt)
    if (opt === puzzle.answer) {
      setScore(s => s + maxPoints)
    }
  }

  const handleNext = () => {
    if (current + 1 >= puzzles.length) {
      setHighScore(h => Math.max(h, score))
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      setRevealedHints(1)
      setSelected(null)
    }
  }

  if (finished) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="text-5xl mb-4">💭</div>
          <h2 className="text-3xl font-bold text-white mb-2">{score}点</h2>
          <p className="text-slate-400 mb-2">最大: {puzzles.reduce((sum, p) => sum + p.hints.length, 0)}点</p>
          <p className="text-amber-400 text-sm mb-8">ベスト: {Math.max(highScore, score)}点</p>
          <div className="flex gap-3">
            <button onClick={onBack} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-xl">ホーム</button>
            <button onClick={() => { setCurrent(0); setRevealedHints(1); setSelected(null); setScore(0); setFinished(false) }}
              className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-3 rounded-xl">もう一度</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="text-slate-400 hover:text-white">← 戻る</button>
          <span className="text-slate-400 text-sm">{current + 1} / {puzzles.length}</span>
          <span className="text-cyan-400 font-bold">{score}点</span>
        </div>

        <div className="bg-slate-800 rounded-2xl p-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-cyan-400 font-semibold">{puzzle.category}</span>
            <span className="text-xs text-slate-400">ヒント {revealedHints}/{puzzle.hints.length}</span>
          </div>
          <div className="space-y-2">
            {puzzle.hints.slice(0, revealedHints).map((hint, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 text-xs flex items-center justify-center">{i + 1}</span>
                <span className="text-white">{hint}</span>
              </div>
            ))}
          </div>
        </div>

        {selected === null && (
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-400">正解で <span className="text-cyan-400 font-bold">+{maxPoints}点</span></span>
            {revealedHints < puzzle.hints.length && (
              <button onClick={handleReveal} className="text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1 rounded-lg">
                ヒントを追加（-1点）
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-4">
          {puzzle.options.map((opt, i) => {
            let style = 'bg-slate-800 hover:bg-slate-700 border-slate-600 text-white'
            if (selected !== null) {
              if (opt === puzzle.answer) style = 'bg-green-600 border-green-500 text-white'
              else if (opt === selected) style = 'bg-red-600 border-red-500 text-white'
              else style = 'bg-slate-800 border-slate-600 text-slate-400'
            }
            return (
              <button key={i} onClick={() => handleSelect(opt)}
                className={`border rounded-xl px-4 py-3 font-semibold transition-all ${style}`}>
                {opt}
              </button>
            )
          })}
        </div>

        {selected !== null && (
          <button onClick={handleNext} className="w-full bg-cyan-500 hover:bg-cyan-400 text-white font-bold py-3 rounded-xl">
            {current + 1 >= puzzles.length ? '結果を見る' : '次へ →'}
          </button>
        )}
      </div>
    </div>
  )
}
