import { create } from 'zustand';
import { Challenge, ChallengeProgress, HistoryEntry, LeaderboardEntry, LearningPath, Page } from '../types';
import { DEFAULT_CHALLENGES } from '../data/challenges';
import { supabase, isCloud } from '../lib/supabase';

export const MASTERY_THRESHOLD = 80;

interface AppStore {
  // Navigation
  currentPage: Page;
  setPage: (page: Page) => void;

  // Active challenge
  activeChallenge: Challenge | null;
  setActiveChallenge: (c: Challenge | null) => void;

  // Custom challenges (always local — device-local content)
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

  // Cloud lifecycle
  loadCloudData: () => Promise<void>;
  resetCloudData: () => void;
  needsMigration: () => boolean;
  migrateLocalData: () => Promise<void>;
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

// In cloud mode, history/leaderboard/nickname start empty and are filled by
// loadCloudData() after login. In local mode they hydrate from localStorage.
const initialHistory = isCloud ? [] : loadFromStorage<HistoryEntry[]>('pt_history', []);
const initialLeaderboard = isCloud ? [] : loadFromStorage<LeaderboardEntry[]>('pt_leaderboard', []);
const initialNickname = isCloud ? '' : loadFromStorage<string>('pt_nickname', '');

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

  history: initialHistory,
  addHistory: (entry) => {
    const updated = [entry, ...get().history].slice(0, 100);
    set({ history: updated });
    if (isCloud) {
      supabase!.from('history').insert({
        challenge_id: entry.challengeId,
        challenge_title: entry.challengeTitle,
        prompt: entry.prompt,
        scores: entry.result.scores,
        feedback: entry.result.feedback,
        tips: entry.result.tips,
        total_score: entry.totalScore,
      }).then(({ error }) => { if (error) console.error('history insert failed', error.message); });
    } else {
      saveToStorage('pt_history', updated);
    }
  },
  clearHistory: () => {
    set({ history: [] });
    if (isCloud) {
      supabase!.from('history').delete().not('id', 'is', null)
        .then(({ error }) => { if (error) console.error('history clear failed', error.message); });
    } else {
      saveToStorage('pt_history', []);
    }
  },

  leaderboard: initialLeaderboard,
  addLeaderboardEntry: (entry) => {
    const updated = [...get().leaderboard, entry]
      .sort((a, b) => b.totalScore - a.totalScore)
      .slice(0, 100);
    set({ leaderboard: updated });
    if (isCloud) {
      supabase!.from('leaderboard').insert({
        nickname: entry.nickname,
        challenge_id: entry.challengeId,
        challenge_title: entry.challengeTitle,
        total_score: entry.totalScore,
      }).then(({ error }) => { if (error) console.error('leaderboard insert failed', error.message); });
    } else {
      saveToStorage('pt_leaderboard', updated);
    }
  },

  nickname: initialNickname,
  setNickname: (name) => {
    set({ nickname: name });
    if (isCloud) {
      supabase!.auth.getUser().then(({ data }) => {
        const id = data.user?.id;
        if (!id) return;
        supabase!.from('profiles').upsert({ id, nickname: name, updated_at: new Date().toISOString() })
          .then(({ error }) => { if (error) console.error('profile upsert failed', error.message); });
      });
    } else {
      saveToStorage('pt_nickname', name);
    }
  },

  loadCloudData: async () => {
    if (!isCloud || !supabase) return;
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) return;

    const [historyRes, leaderboardRes, profileRes] = await Promise.all([
      supabase.from('history').select('*').order('created_at', { ascending: false }).limit(100),
      supabase.from('leaderboard').select('*').order('total_score', { ascending: false }).limit(100),
      supabase.from('profiles').select('nickname').eq('id', uid).maybeSingle(),
    ]);

    const history: HistoryEntry[] = (historyRes.data ?? []).map((r) => ({
      id: r.id,
      challengeId: r.challenge_id,
      challengeTitle: r.challenge_title,
      prompt: r.prompt,
      result: { scores: r.scores, feedback: r.feedback, tips: r.tips },
      totalScore: r.total_score,
      timestamp: new Date(r.created_at).getTime(),
    }));

    const leaderboard: LeaderboardEntry[] = (leaderboardRes.data ?? []).map((r) => ({
      id: r.id,
      nickname: r.nickname,
      challengeId: r.challenge_id,
      challengeTitle: r.challenge_title,
      totalScore: r.total_score,
      timestamp: new Date(r.created_at).getTime(),
    }));

    set({
      history,
      leaderboard,
      nickname: profileRes.data?.nickname ?? '',
    });
  },

  resetCloudData: () => set({ history: [], leaderboard: [], nickname: '' }),

  needsMigration: () => {
    if (!isCloud) return false;
    if (localStorage.getItem('pt_migrated')) return false;
    const localHistory = loadFromStorage<HistoryEntry[]>('pt_history', []);
    const localLeaderboard = loadFromStorage<LeaderboardEntry[]>('pt_leaderboard', []);
    return localHistory.length > 0 || localLeaderboard.length > 0;
  },

  migrateLocalData: async () => {
    if (!isCloud || !supabase) return;
    const localHistory = loadFromStorage<HistoryEntry[]>('pt_history', []);
    const localLeaderboard = loadFromStorage<LeaderboardEntry[]>('pt_leaderboard', []);

    if (localHistory.length > 0) {
      const rows = localHistory.map((e) => ({
        challenge_id: e.challengeId,
        challenge_title: e.challengeTitle,
        prompt: e.prompt,
        scores: e.result.scores,
        feedback: e.result.feedback,
        tips: e.result.tips,
        total_score: e.totalScore,
        created_at: new Date(e.timestamp).toISOString(),
      }));
      await supabase.from('history').insert(rows);
    }
    if (localLeaderboard.length > 0) {
      const rows = localLeaderboard.map((e) => ({
        nickname: e.nickname,
        challenge_id: e.challengeId,
        challenge_title: e.challengeTitle,
        total_score: e.totalScore,
        created_at: new Date(e.timestamp).toISOString(),
      }));
      await supabase.from('leaderboard').insert(rows);
    }

    localStorage.setItem('pt_migrated', '1');
    await get().loadCloudData();
  },
}));
