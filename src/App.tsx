import { useEffect, useState } from 'react';
import Nav from './components/Nav';
import AuthGate from './components/AuthGate';
import HomePage from './pages/HomePage';
import ChallengePage from './pages/ChallengePage';
import HistoryPage from './pages/HistoryPage';
import LeaderboardPage from './pages/LeaderboardPage';
import CustomPage from './pages/CustomPage';
import { useStore } from './store';
import { useAuth } from './hooks/useAuth';
import { isCloud } from './lib/supabase';

function MigrationBanner() {
  const { needsMigration, migrateLocalData } = useStore();
  const [show, setShow] = useState(needsMigration());
  const [busy, setBusy] = useState(false);
  if (!show) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '60px',
      left: 0,
      right: 0,
      zIndex: 90,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      flexWrap: 'wrap',
      padding: '10px 24px',
      background: 'var(--accent-bg)',
      borderBottom: '1px solid rgba(124, 109, 250, 0.2)',
      fontSize: '13px',
      color: 'var(--text-secondary)',
    }}>
      <span>この端末に保存された学習データをアカウントへ移行しますか？</span>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          onClick={async () => { setBusy(true); await migrateLocalData(); setShow(false); }}
          disabled={busy}
          style={{
            padding: '5px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent)',
            color: 'white',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {busy ? '移行中...' : '移行する'}
        </button>
        <button
          onClick={() => { localStorage.setItem('pt_migrated', '1'); setShow(false); }}
          style={{
            padding: '5px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'transparent',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            fontSize: '13px',
          }}
        >
          後で
        </button>
      </div>
    </div>
  );
}

function MainApp() {
  const { currentPage } = useStore();

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <HomePage />;
      case 'challenge': return <ChallengePage />;
      case 'history': return <HistoryPage />;
      case 'leaderboard': return <LeaderboardPage />;
      case 'custom': return <CustomPage />;
    }
  };

  return (
    <>
      <Nav />
      {isCloud && <MigrationBanner />}
      <main>{renderPage()}</main>
    </>
  );
}

export default function App() {
  const { session, loading } = useAuth();
  const loadCloudData = useStore((s) => s.loadCloudData);
  const resetCloudData = useStore((s) => s.resetCloudData);

  // Sync cloud data with auth state.
  useEffect(() => {
    if (!isCloud) return;
    if (session) loadCloudData();
    else resetCloudData();
  }, [session, loadCloudData, resetCloudData]);

  // Local mode: render the app exactly as before.
  if (!isCloud) return <MainApp />;

  // Cloud mode: gate behind auth.
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{
          width: '24px', height: '24px',
          border: '2px solid var(--border-strong)', borderTopColor: 'var(--accent)',
          borderRadius: '50%', animation: 'spin 0.7s linear infinite',
        }} />
      </div>
    );
  }
  if (!session) return <AuthGate />;
  return <MainApp />;
}
