import { useStore } from '../store';
import { Challenge } from '../types';

const LEVEL_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  beginner: { color: 'var(--accent-light)', bg: 'var(--accent-bg)', label: '初級' },
  intermediate: { color: 'var(--teal)', bg: 'var(--teal-bg)', label: '中級' },
  advanced: { color: 'var(--amber)', bg: 'var(--amber-bg)', label: '上級' },
  custom: { color: 'var(--coral)', bg: 'var(--coral-bg)', label: 'カスタム' },
};

function ChallengeCard({ challenge, index }: { challenge: Challenge; index: number }) {
  const { setActiveChallenge, setPage } = useStore();
  const style = LEVEL_STYLES[challenge.level];

  const handleStart = () => {
    setActiveChallenge(challenge);
    setPage('challenge');
  };

  return (
    <button
      onClick={handleStart}
      className={`fade-up fade-up-delay-${Math.min(index + 1, 5)}`}
      style={{
        display: 'block',
        width: '100%',
        textAlign: 'left',
        padding: '24px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        cursor: 'pointer',
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = 'var(--bg-surface)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '3px 10px',
          borderRadius: '999px',
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.05em',
          color: style.color,
          background: style.bg,
        }}>
          {style.label}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '18px' }}>→</span>
      </div>
      <h3 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '17px',
        fontWeight: 600,
        marginBottom: '8px',
        color: 'var(--text-primary)',
      }}>
        {challenge.title}
      </h3>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
        {challenge.scenario.slice(0, 60)}...
      </p>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '14px' }}>
        {challenge.criteria.map((c) => (
          <span key={c} style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '4px',
            background: 'var(--bg-hover)',
            color: 'var(--text-muted)',
          }}>
            {c}
          </span>
        ))}
      </div>
    </button>
  );
}

export default function HomePage() {
  const { allChallenges } = useStore();
  const challenges = allChallenges();

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 24px 60px' }}>
      <div className="fade-up" style={{ marginBottom: '64px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 16px',
          borderRadius: '999px',
          background: 'var(--accent-bg)',
          border: '1px solid rgba(124, 109, 250, 0.2)',
          marginBottom: '24px',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent)', display: 'block', animation: 'pulse 2s infinite' }}></span>
          <span style={{ fontSize: '12px', color: 'var(--accent-light)', fontWeight: 500 }}>AI評価で学ぶ</span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(36px, 6vw, 60px)',
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          marginBottom: '20px',
        }}>
          プロンプト力を<br />
          <span style={{
            background: 'linear-gradient(135deg, var(--accent-light), var(--teal))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            科学する
          </span>
        </h1>

        <p style={{
          fontSize: '17px',
          color: 'var(--text-secondary)',
          maxWidth: '520px',
          lineHeight: 1.7,
        }}>
          お題に対してプロンプトを書き、AIが5軸でスコアリング。<br />
          成長グラフ・ランキングで上達を実感しよう。
        </p>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {challenges.map((c, i) => (
          <ChallengeCard key={c.id} challenge={c} index={i} />
        ))}
      </div>
    </div>
  );
}
