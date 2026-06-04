import { create } from 'zustand';
import { Challenge, ChallengeProgress, HistoryEntry, LeaderboardEntry, LearningPath, Page } from '../types';
import { DEFAULT_CHALLENGES } from '../data/challenges';

export const MASTERY_THRESHOLD = 80;

interface AppStore {
  // Navigation
  currentPage: Page;
  setPage: (page: Page) => void;

  // Active challenge
  activeChallenge: Challenge | null;
  setActiveChallenge: (c: Challenge | null) => void;

  // Custom challenges
  customChallenges: Challenge[];
  addCustomChallenge: (c: Challenge) => void;
  removeCustomChallenge: (id: string) => void;

  // All challenges
  allChallenges: () => Challenge[];

  // Progress (derived from history)
  getProgress: (challengeId: string) => ChallengeProgress;
  getPathProgress: (path: LearningPath) => { mastered: number; total: number; percent: number };

  // History
  history: HistoryEntry[];
  addHistory: (entry: HistoryEntry) => void;
  clearHistory: () => void;

  // Leaderboard
  leaderboard: LeaderboardEntry[];
  addLeaderboardEntry: (entry: LeaderboardEntry) => void;

  // Nickname
  nickname: string;
  setNickname: (name: string) => void;
}

const loadFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const saveToStorage = <T>(key: string, value: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

export const useStore = create<AppStore>((set, get) => ({
  currentPage: 'home',
  setPage: (page) => set({ currentPage: page }),

  activeChallenge: null,
  setActiveChallenge: (c) => set({ activeChallenge: c }),

  customChallenges: loadFromStorage<Challenge[]>('pt_custom_challenges', []),
  addCustomChallenge: (c) => {
    const updated = [...get().customChallenges, c];
    saveToStorage('pt_custom_challenges', updated);
    set({ customChallenges: updated });
  },
  removeCustomChallenge: (id) => {
    const updated = get().customChallenges.filter((c) => c.id !== id);
    saveToStorage('pt_custom_challenges', updated);
    set({ customChallenges: updated });
  },

  allChallenges: () => [...DEFAULT_CHALLENGES, ...get().customChallenges],

  getProgress: (challengeId) => {
    const entries = get().history.filter((h) => h.challengeId === challengeId);
    const bestScore = entries.reduce((max, e) => Math.max(max, e.totalScore), 0);
    return {
      bestScore,
      attempts: entries.length,
      mastered: bestScore >= MASTERY_THRESHOLD,
    };
  },

  getPathProgress: (path) => {
    const total = path.challengeIds.length;
    const mastered = path.challengeIds.filter((id) => get().getProgress(id).mastered).length;
    return { mastered, total, percent: total === 0 ? 0 : Math.round((mastered / total) * 100) };
  },

  history: loadFromStorage<HistoryEntry[]>('pt_history', []),
  addHistory: (entry) => {
    const updated = [entry, ...get().history].slice(0, 100);
    saveToStorage('pt_history', updated);
    set({ history: updated });
  },
  clearHistory: () => {
    saveToStorage('pt_history', []);
    set({ history: [] });
  },

  leaderboard: loadFromStorage<LeaderboardEntry[]>('pt_leaderboard', []),
  addLeaderboardEntry: (entry) => {
    const updated = [...get().leaderboard, entry]
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 100);
    saveToStorage('pt_leaderboard', updated);
    set({ leaderboard: updated });
  },

  nickname: loadFromStorage<string>('pt_nickname', ''),
  setNickname: (name) => {
    saveToStorage('pt_nickname', name);
    set({ nickname: name });
  },
}));
