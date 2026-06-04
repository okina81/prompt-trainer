import { useStore } from '../store';
import { Challenge, ChallengeProgress, LearningPath } from '../types';
import { LEARNING_PATHS } from '../data/paths';
import { DEFAULT_CHALLENGES } from '../data/challenges';

const LEVEL_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  beginner: { color: 'var(--accent-light)', bg: 'var(--accent-bg)', label: '初級' },
  intermediate: { color: 'var(--teal)', bg: 'var(--teal-bg)', label: '中級' },
  advanced: { color: 'var(--amber)', bg: 'var(--amber-bg)', label: '上級' },
  custom: { color: 'var(--coral)', bg: 'var(--coral-bg)', label: 'カスタム' },
};

function ChallengeCard({
  challenge,
  index,
  progress,
  stepNumber,
}: {
  challenge: Challenge;
  index: number;
  progress?: ChallengeProgress;
  stepNumber?: number;
}) {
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {stepNumber !== undefined && (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              fontSize: '12px',
              fontWeight: 700,
              color: progress?.mastered ? 'var(--green)' : 'var(--text-muted)',
              background: progress?.mastered ? 'var(--green-bg)' : 'var(--bg-hover)',
            }}>
              {progress?.mastered ? '✓' : stepNumber}
            </span>
          )}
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
          {progress && progress.attempts > 0 && (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '3px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: 600,
              color: progress.mastered ? 'var(--green)' : 'var(--text-secondary)',
              background: progress.mastered ? 'var(--green-bg)' : 'var(--bg-hover)',
            }}>
              {progress.mastered ? 'マスター' : `ベスト ${progress.bestScore}`}
            </span>
          )}
        </div>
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

function PathSection({ path, index }: { path: LearningPath; index: number }) {
  const { getPathProgress, getProgress } = useStore();
  const prog = getPathProgress(path);
  const challenges = path.challengeIds
    .map((id) => DEFAULT_CHALLENGES.find((c) => c.id === id))
    .filter((c): c is Challenge => Boolean(c));

  return (
    <section className="fade-up" style={{ marginBottom: '48px' }}>
     <div style={{ opacity: path.comingSoon ? 0.55 : 1 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '8px' }}>
        <span style={{ fontSize: '26px', lineHeight: 1 }}>{path.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '22px',
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}>
              {path.title}
            </h2>
            {path.comingSoon && (
              <span style={{
                padding: '2px 10px',
                borderRadius: '999px',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--text-muted)',
                background: 'var(--bg-hover)',
              }}>
                準備中
              </span>
            )}
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, marginTop: '4px' }}>
            {path.description}
          </p>
        </div>
      </div>

      {!path.comingSoon && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '16px 0 20px' }}>
            <div style={{
              flex: 1,
              height: '6px',
              borderRadius: '999px',
              background: 'var(--bg-hover)',
              overflow: 'hidden',
            }}>
              <div style={{
                width: `${prog.percent}%`,
                height: '100%',
                borderRadius: '999px',
                background: 'linear-gradient(90deg, var(--accent), var(--teal))',
                animation: 'barGrow 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              }} />
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {prog.mastered}/{prog.total} マスター
            </span>
          </div>

          <div style={{ display: 'grid', gap: '16px' }}>
            {challenges.map((c, i) => (
              <ChallengeCard
                key={c.id}
                challenge={c}
                index={index + i}
                stepNumber={i + 1}
                progress={getProgress(c.id)}
              />
            ))}
          </div>
        </>
      )}
     </div>
    </section>
  );
}

export default function HomePage() {
  const { customChallenges, getProgress } = useStore();

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 24px 60px' }}>
      <div className="fade-up" style={{ marginBottom: '56px' }}>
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
          <span style={{ fontSize: '12px', color: 'var(--accent-light)', fontWeight: 500 }}>AI人材のための学習ハブ</span>
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(36px, 6vw, 60px)',
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          marginBottom: '20px',
        }}>
          AIを使いこなす力を<br />
          <span style={{
            background: 'linear-gradient(135deg, var(--accent-light), var(--teal))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            コースで学ぶ
          </span>
        </h1>

        <p style={{
          fontSize: '17px',
          color: 'var(--text-secondary)',
          maxWidth: '520px',
          lineHeight: 1.7,
        }}>
          コースに沿ってお題に挑戦し、AIが5軸でスコアリング。<br />
          ステップを着実にマスターして、実践力を積み上げよう。
        </p>
      </div>

      {LEARNING_PATHS.map((path, i) => (
        <PathSection key={path.id} path={path} index={i} />
      ))}

      {customChallenges.length > 0 && (
        <section className="fade-up" style={{ marginBottom: '48px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
            <span style={{ fontSize: '26px', lineHeight: 1 }}>🛠️</span>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '22px',
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}>
              カスタムお題
            </h2>
          </div>
          <div style={{ display: 'grid', gap: '16px' }}>
            {customChallenges.map((c, i) => (
              <ChallengeCard key={c.id} challenge={c} index={i} progress={getProgress(c.id)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
