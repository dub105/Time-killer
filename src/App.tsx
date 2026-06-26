import { useState } from 'react'
import { GameId, GameInfo } from './types'
import { useLocalStorage } from './hooks/useLocalStorage'
import Game2048 from './games/Game2048/Game2048'
import Sudoku from './games/Sudoku/Sudoku'
import MathChallenge from './games/MathChallenge/MathChallenge'
import MemoryCard from './games/MemoryCard/MemoryCard'
import TriviaQuiz from './games/TriviaQuiz/TriviaQuiz'
import Nonogram from './games/Nonogram/Nonogram'
import Minesweeper from './games/Minesweeper/Minesweeper'
import Puzzle15 from './games/Puzzle15/Puzzle15'
import LightsOut from './games/LightsOut/LightsOut'
import HanoiTower from './games/HanoiTower/HanoiTower'
import WordleJP from './games/WordleJP/WordleJP'
import KanjiQuiz from './games/KanjiQuiz/KanjiQuiz'
import WordAssociation from './games/WordAssociation/WordAssociation'

const GAMES: GameInfo[] = [
  { id: 'game2048', title: '2048', description: 'タイルをスライドして2048を作ろう', icon: '🔢', category: 'puzzle', difficulty: 2 },
  { id: 'sudoku', title: '数独', description: '9×9マスに1〜9を埋めるパズル', icon: '🧩', category: 'puzzle', difficulty: 3 },
  { id: 'mathChallenge', title: '計算チャレンジ', description: '制限時間内に暗算で答えよう', icon: '🧮', category: 'puzzle', difficulty: 2 },
  { id: 'memoryCard', title: '神経衰弱', description: 'カードのペアを記憶して揃えよう', icon: '🃏', category: 'memory', difficulty: 2 },
  { id: 'triviaQuiz', title: '雑学クイズ', description: '4択クイズで知識を試そう', icon: '❓', category: 'quiz', difficulty: 2 },
  { id: 'nonogram', title: 'ノノグラム', description: '数字ヒントで絵を完成させよう', icon: '🖼️', category: 'puzzle', difficulty: 3 },
  { id: 'minesweeper', title: 'マインスイーパー', description: '地雷を避けてマスを開けよう', icon: '💣', category: 'puzzle', difficulty: 3 },
  { id: 'puzzle15', title: '15パズル', description: 'タイルを並べ替えて完成させよう', icon: '🔀', category: 'puzzle', difficulty: 2 },
  { id: 'lightsOut', title: 'ライツアウト', description: '全てのライトを消そう', icon: '💡', category: 'puzzle', difficulty: 3 },
  { id: 'hanoiTower', title: 'ハノイの塔', description: '円盤を最小手順で移動させよう', icon: '🗼', category: 'puzzle', difficulty: 2 },
  { id: 'wordleJP', title: 'ワードル', description: '5文字の言葉を6回以内に当てよう', icon: '📝', category: 'quiz', difficulty: 2 },
  { id: 'kanjiQuiz', title: '漢字クイズ', description: '漢字の読み・意味を答えよう', icon: '漢', category: 'quiz', difficulty: 2 },
  { id: 'wordAssociation', title: '連想ワード', description: 'ヒントから共通する言葉を当てよう', icon: '💭', category: 'quiz', difficulty: 2 },
]

const CATEGORY_LABELS = {
  puzzle: 'パズル',
  quiz: 'クイズ',
  memory: '記憶',
}

const CATEGORY_COLORS = {
  puzzle: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  quiz: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  memory: 'bg-green-500/20 text-green-300 border-green-500/30',
}

function GameComponent({ gameId, onBack }: { gameId: GameId; onBack: () => void }) {
  const props = { onBack }
  switch (gameId) {
    case 'game2048': return <Game2048 {...props} />
    case 'sudoku': return <Sudoku {...props} />
    case 'mathChallenge': return <MathChallenge {...props} />
    case 'memoryCard': return <MemoryCard {...props} />
    case 'triviaQuiz': return <TriviaQuiz {...props} />
    case 'nonogram': return <Nonogram {...props} />
    case 'minesweeper': return <Minesweeper {...props} />
    case 'puzzle15': return <Puzzle15 {...props} />
    case 'lightsOut': return <LightsOut {...props} />
    case 'hanoiTower': return <HanoiTower {...props} />
    case 'wordleJP': return <WordleJP {...props} />
    case 'kanjiQuiz': return <KanjiQuiz {...props} />
    case 'wordAssociation': return <WordAssociation {...props} />
  }
}

export default function App() {
  const [activeGame, setActiveGame] = useState<GameId | null>(null)
  const [highScores] = useLocalStorage<Record<string, number>>('highScores', {})
  const [filter, setFilter] = useState<'all' | 'puzzle' | 'quiz' | 'memory'>('all')

  if (activeGame) {
    return <GameComponent gameId={activeGame} onBack={() => setActiveGame(null)} />
  }

  const filtered = filter === 'all' ? GAMES : GAMES.filter(g => g.category === filter)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="sticky top-0 z-10 bg-slate-900/80 backdrop-blur border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">🎮 Time Killer</h1>
            <p className="text-slate-400 text-sm">パズル・クイズ・記憶ゲーム集</p>
          </div>
          <div className="text-right text-sm text-slate-400">
            {GAMES.length} ゲーム収録
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex gap-2 mb-6 flex-wrap">
          {(['all', 'puzzle', 'quiz', 'memory'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                filter === cat
                  ? 'bg-white text-slate-900 border-white'
                  : 'bg-transparent text-slate-300 border-slate-600 hover:border-slate-400'
              }`}
            >
              {cat === 'all' ? 'すべて' : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(game => (
            <button
              key={game.id}
              onClick={() => setActiveGame(game.id)}
              className="text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-500 rounded-2xl p-5 transition-all hover:scale-[1.02] hover:shadow-xl group"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{game.icon}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[game.category]}`}>
                  {CATEGORY_LABELS[game.category]}
                </span>
              </div>
              <h2 className="text-lg font-bold text-white group-hover:text-blue-300 transition-colors mb-1">
                {game.title}
              </h2>
              <p className="text-slate-400 text-sm mb-3">{game.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5">
                  {[1, 2, 3].map(n => (
                    <span key={n} className={`w-2 h-2 rounded-full ${n <= game.difficulty ? 'bg-amber-400' : 'bg-slate-600'}`} />
                  ))}
                </div>
                {highScores[game.id] !== undefined && (
                  <span className="text-xs text-slate-400">
                    Best: <span className="text-amber-400 font-semibold">{highScores[game.id]}</span>
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      </main>
    </div>
  )
}
