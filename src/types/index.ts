export interface Challenge {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'custom';
  levelLabel: string;
  title: string;
  scenario: string;
  criteria: string[];
  systemPrompt: string;
  isCustom?: boolean;
  explanation?: string;
  modelAnswer?: string;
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

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  icon: string;
  challengeIds: string[];
  comingSoon?: boolean;
}

export interface ChallengeProgress {
  bestScore: number;
  attempts: number;
  mastered: boolean;
}

export type Page = 'home' | 'challenge' | 'history' | 'leaderboard' | 'custom';
