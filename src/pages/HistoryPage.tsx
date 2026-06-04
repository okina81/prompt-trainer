import { useStore } from '../store';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

function formatDate(ts: number) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function formatDateShort(ts: number) {
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function HistoryPage() {
  const { history, clearHistory } = useStore();

  const chartData = [...history]
    .reverse()
    .slice(-20)
    .map((h, i) => ({
      index: i + 1,
      date: formatDateShort(h.timestamp),
      score: h.totalScore,
      title: h.challengeTitle,
    }));

  const best = history.length ? Math.max(...history.map((h) => h.totalScore)) : 0;
  const avg = history.length
    ? Math.round(history.reduce((sum, h) => sum + h.totalScore, 0) / history.length)
    : 0;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 24px 80px' }}>
      <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800 }}>
          スコア履歴
        </h1>
        {history.length > 0 && (
          <button
            onClick={() => { if (confirm('履歴を全て削除しますか？')) clearHistory(); }}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              color: 'var(--text-muted)',
              fontSize: '13px',
            }}
          >
            クリア
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="fade-up" style={{
          padding: '80px 24px',
          textAlign: 'center',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
        }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>📊</p>
          <p style={{ color: 'var(--text-secondary)' }}>まだ挑戦記録がありません</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>お題に挑戦するとここに履歴が表示されます</p>
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="fade-up fade-up-delay-1" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
            {[
              { label: '挑戦回数', value: `${history.length}回`, color: 'var(--accent-light)' },
              { label: '最高スコア', value: `${best}点`, color: 'var(--amber)' },
              { label: '平均スコア', value: `${avg}点`, color: 'var(--teal)' },
            ].map(({ label, value, color }) => (
              <div key={label} style={{
                padding: '20px',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
              }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</p>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, color }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="fade-up fade-up-delay-2" style={{
            padding: '24px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '24px',
          }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px', fontWeight: 500 }}>
              成長グラフ（直近20回）
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#55556a', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#55556a', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    color: 'var(--text-primary)',
                    fontSize: '13px',
                  }}
                  formatter={(value: number) => [`${value}点`, 'スコア']}
                  labelFormatter={(label) => `日付: ${label}`}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="var(--accent)"
                  strokeWidth={2}
                  dot={{ fill: 'var(--accent)', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* List */}
          <div className="fade-up fade-up-delay-3" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {history.map((entry) => {
              const score = entry.totalScore;
              const color = score >= 90 ? 'var(--amber)' : score >= 75 ? 'var(--teal)' : score >= 55 ? 'var(--accent-light)' : 'var(--text-secondary)';
              return (
                <div key={entry.id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '16px 20px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  gap: '12px',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '14px', fontWeight: 500, marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {entry.challengeTitle}
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatDate(entry.timestamp)}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '22px',
                      fontWeight: 700,
                      color,
                    }}>
                      {score}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>/100</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
