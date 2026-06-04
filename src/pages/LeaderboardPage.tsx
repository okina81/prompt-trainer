import { useStore } from '../store';

const MEDALS = ['🥇', '🥈', '🥉'];

function formatDate(ts: number) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function LeaderboardPage() {
  const { leaderboard } = useStore();

  const grouped = leaderboard.reduce<Record<string, typeof leaderboard>>((acc, entry) => {
    if (!acc[entry.challengeId]) acc[entry.challengeId] = [];
    acc[entry.challengeId].push(entry);
    return acc;
  }, {});

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 24px 80px' }}>
      <div className="fade-up" style={{ marginBottom: '40px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, marginBottom: '8px' }}>
          ランキング
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          ローカルに保存された記録です。挑戦して上位を目指そう！
        </p>
      </div>

      {leaderboard.length === 0 ? (
        <div className="fade-up" style={{
          padding: '80px 24px',
          textAlign: 'center',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
        }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>🏆</p>
          <p style={{ color: 'var(--text-secondary)' }}>まだランキングデータがありません</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>評価後にニックネームを登録すると表示されます</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          {Object.entries(grouped).map(([, entries], gi) => (
            <div key={gi} className={`fade-up fade-up-delay-${Math.min(gi + 1, 5)}`}>
              <h2 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '16px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '12px',
                paddingBottom: '8px',
                borderBottom: '1px solid var(--border)',
              }}>
                {entries[0].challengeTitle}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {entries.slice(0, 10).map((entry, rank) => {
                  const score = entry.totalScore;
                  const scoreColor = score >= 90 ? 'var(--amber)' : score >= 75 ? 'var(--teal)' : 'var(--accent-light)';
                  const isTop = rank < 3;
                  return (
                    <div key={entry.id} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '14px 20px',
                      background: isTop ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                      border: `1px solid ${isTop ? 'var(--border-strong)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius-md)',
                    }}>
                      <span style={{ fontSize: isTop ? '20px' : '14px', minWidth: '28px', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {MEDALS[rank] || `${rank + 1}`}
                      </span>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '15px', fontWeight: isTop ? 600 : 400 }}>{entry.nickname}</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(entry.timestamp)}</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                        <span style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '24px',
                          fontWeight: 700,
                          color: scoreColor,
                        }}>
                          {score}
                        </span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>点</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
