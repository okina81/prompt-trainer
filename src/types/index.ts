export interface Challenge {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'custom';
  levelLabel: string;
  title: string;
  scenario: string;
  criteria: string[];
  systemPrompt: string;
  isCustom?: boolean;
}

export interface EvaluationResult {
  scores: number[];
  feedback: string;
  tips: string[];
}

export interface HistoryEntry {
  id: string;
  challengeId: string;
  challengeTitle: string;
  prompt: string;
  result: EvaluationResult;
  totalScore: number;
  timestamp: number;
}

export interface LeaderboardEntry {
  id: string;
  nickname: string;
  challengeId: string;
  challengeTitle: string;
  totalScore: number;
  timestamp: number;
}

export type Page = 'home' | 'challenge' | 'history' | 'leaderboard' | 'custom';
