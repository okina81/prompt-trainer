import { useStore } from '../store';
import { Page } from '../types';
import { useAuth } from '../hooks/useAuth';
import { isCloud } from '../lib/supabase';

const NAV_ITEMS: { label: string; page: Page; icon: string }[] = [
  { label: 'ホーム', page: 'home', icon: '⌂' },
  { label: '履歴', page: 'history', icon: '◷' },
  { label: 'ランキング', page: 'leaderboard', icon: '◈' },
  { label: 'お題作成', page: 'custom', icon: '✦' },
];

export default function Nav() {
  const { currentPage, setPage } = useStore();
  const { user, signOut } = useAuth();

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      height: '60px',
      background: 'rgba(10, 10, 15, 0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
    }}>
      <button
        onClick={() => setPage('home')}
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: '18px',
          fontWeight: 800,
          color: 'var(--text-primary)',
          letterSpacing: '-0.02em',
        }}
      >
        Prompt<span style={{ color: 'var(--accent)' }}>Trainer</span>
      </button>

      <div style={{ display: 'flex', gap: '4px' }}>
        {NAV_ITEMS.map(({ label, page, icon }) => (
          <button
            key={page}
            onClick={() => setPage(page)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              fontWeight: currentPage === page ? 500 : 400,
              color: currentPage === page ? 'var(--text-primary)' : 'var(--text-secondary)',
              background: currentPage === page ? 'var(--bg-elevated)' : 'transparent',
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: '14px' }}>{icon}</span>
            <span>{label}</span>
          </button>
        ))}

        {isCloud && user && (
          <button
            onClick={() => signOut()}
            title={user.email ?? undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              marginLeft: '4px',
              borderRadius: 'var(--radius-md)',
              fontSize: '13px',
              color: 'var(--text-secondary)',
              background: 'transparent',
              borderLeft: '1px solid var(--border)',
            }}
          >
            <span style={{ fontSize: '14px' }}>⏻</span>
            <span>ログアウト</span>
          </button>
        )}
      </div>
    </nav>
  );
}
