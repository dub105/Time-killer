export type GameId =
  | 'game2048'
  | 'sudoku'
  | 'mathChallenge'
  | 'memoryCard'
  | 'triviaQuiz'
  | 'nonogram'
  | 'minesweeper'
  | 'puzzle15'
  | 'lightsOut'
  | 'hanoiTower'
  | 'wordleJP'
  | 'kanjiQuiz'
  | 'wordAssociation'

export interface GameInfo {
  id: GameId
  title: string
  description: string
  icon: string
  category: 'puzzle' | 'quiz' | 'memory'
  difficulty: 1 | 2 | 3
}

export interface ScoreRecord {
  gameId: GameId
  score: number
  date: string
}
