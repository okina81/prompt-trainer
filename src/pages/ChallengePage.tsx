import { useState } from 'react';
import { useStore } from '../store';
import { useEvaluate } from '../hooks/useEvaluate';
import { EvaluationResult, HistoryEntry, LeaderboardEntry } from '../types';

const LEVEL_STYLES: Record<string, { color: string; bg: string }> = {
  beginner: { color: 'var(--accent-light)', bg: 'var(--accent-bg)' },
  intermediate: { color: 'var(--teal)', bg: 'var(--teal-bg)' },
  advanced: { color: 'var(--amber)', bg: 'var(--amber-bg)' },
  custom: { color: 'var(--coral)', bg: 'var(--coral-bg)' },
};

// Render text with **bold** segments emphasized; preserves line breaks via pre-wrap on the container.
function renderRich(text: string) {
  return text.split('**').map((seg, i) =>
    i % 2 === 1 ? <strong key={i} style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{seg}</strong> : <span key={i}>{seg}</span>
  );
}

function getRank(score: number) {
  if (score >= 90) return { label: '達人', color: 'var(--amber)' };
  if (score >= 75) return { label: '上手', color: 'var(--teal)' };
  if (score >= 55) return { label: '修行中', color: 'var(--accent-light)' };
  return { label: '入門', color: 'var(--text-secondary)' };
}

export default function ChallengePage() {
  const { activeChallenge, setPage, addHistory, addLeaderboardEntry, nickname, setNickname } = useStore();
  const { evaluate, loading } = useEvaluate();
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [phase, setPhase] = useState<'write' | 'result'>('write');
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [nicknameInput, setNicknameInput] = useState(nickname);
  const [submitted, setSubmitted] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!activeChallenge) {
    return (
      <div style={{ padding: '100px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>お題を選んでください</p>
        <button
          onClick={() => setPage('home')}
          style={{ marginTop: '16px', color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          ホームに戻る →
        </button>
      </div>
    );
  }

  const style = LEVEL_STYLES[activeChallenge.level];
  const totalScore = result ? Math.min(100, result.scores.reduce((a, b) => a + b, 0)) : 0;
  const rank = getRank(totalScore);

  const handleEvaluate = async () => {
    const r = await evaluate(activeChallenge.systemPrompt, prompt);
    if (!r) return;
    setResult(r);
    setPhase('result');

    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      challengeId: activeChallenge.id,
      challengeTitle: activeChallenge.title,
      prompt,
      result: r,
      totalScore: Math.min(100, r.scores.reduce((a, b) => a + b, 0)),
      timestamp: Date.now(),
    };
    addHistory(entry);
  };

  const handleLeaderboardSubmit = () => {
    if (!nicknameInput.trim()) return;
    setNickname(nicknameInput);
    const entry: LeaderboardEntry = {
      id: crypto.randomUUID(),
      nickname: nicknameInput,
      challengeId: activeChallenge.id,
      challengeTitle: activeChallenge.title,
      totalScore,
      timestamp: Date.now(),
    };
    addLeaderboardEntry(entry);
    setSubmitted(true);
    setShowLeaderboardModal(false);
  };

  const barColors = ['var(--accent)', 'var(--teal)', 'var(--amber)', 'var(--coral)', 'var(--green)'];

  return (
    <div style={{ maxWidth: '720px', margin: '0 auto', padding: '100px 24px 80px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }} className="fade-up">
        <button
          onClick={() => setPage('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            color: 'var(--text-secondary)',
            fontSize: '16px',
          }}
        >
          ←
        </button>
        <span style={{
          padding: '4px 12px',
          borderRadius: '999px',
          fontSize: '12px',
          fontWeight: 600,
          color: style.color,
          background: style.bg,
        }}>
          {activeChallenge.levelLabel}
        </span>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '20px',
          fontWeight: 700,
        }}>
          {activeChallenge.title}
        </h1>
      </div>

      {phase === 'write' ? (
        <>
          {/* Scenario */}
          <div className="fade-up fade-up-delay-1" style={{
            padding: '20px 24px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '24px',
          }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 500, letterSpacing: '0.05em' }}>
              シナリオ
            </p>
            <p style={{ fontSize: '15px', lineHeight: 1.8, color: 'var(--text-primary)' }}>
              {activeChallenge.scenario}
            </p>
          </div>

          {/* Criteria */}
          <div className="fade-up fade-up-delay-2" style={{ marginBottom: '24px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', fontWeight: 500, letterSpacing: '0.05em' }}>
              評価観点
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {activeChallenge.criteria.map((c, i) => (
                <span key={c} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  fontSize: '13px',
                  color: 'var(--text-secondary)',
                }}>
                  <span style={{ color: barColors[i], fontSize: '10px' }}>●</span>
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Prompt input */}
          <div className="fade-up fade-up-delay-3">
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              プロンプトを書いてください
            </p>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="ここにプロンプトを入力..."
              style={{
                width: '100%',
                minHeight: '160px',
                padding: '16px',
                background: 'var(--bg-surface)',
                border: `1px solid ${prompt ? 'var(--border-strong)' : 'var(--border)'}`,
                borderRadius: 'var(--radius-lg)',
                color: 'var(--text-primary)',
                fontSize: '15px',
                lineHeight: 1.7,
                resize: 'vertical',
                outline: 'none',
                transition: 'border-color 0.15s',
              }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent)'; }}
              onBlur={(e) => { e.target.style.borderColor = prompt ? 'var(--border-strong)' : 'var(--border)'; }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {prompt.length} 文字
              </span>
              <button
                onClick={handleEvaluate}
                disabled={prompt.trim().length < 6 || loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 24px',
                  borderRadius: 'var(--radius-md)',
                  background: prompt.trim().length >= 6 && !loading ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: prompt.trim().length >= 6 && !loading ? 'white' : 'var(--text-muted)',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  cursor: prompt.trim().length >= 6 && !loading ? 'pointer' : 'not-allowed',
                }}
              >
                {loading ? (
                  <>
                    <span style={{ display: 'inline-block', width: '14px', height: '14px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }}></span>
                    評価中...
                  </>
                ) : '評価する →'}
              </button>
            </div>
          </div>
        </>
      ) : (
        /* Results */
        <div className="fade-up">
          {/* Score header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '28px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '20px',
          }}>
            <div>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>総合スコア</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '64px',
                  fontWeight: 800,
                  lineHeight: 1,
                  color: rank.color,
                }}>
                  {totalScore}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '18px' }}>/100</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{
                display: 'inline-block',
                padding: '8px 20px',
                borderRadius: '999px',
                fontSize: '16px',
                fontWeight: 700,
                color: rank.color,
                background: 'var(--bg-elevated)',
                fontFamily: 'var(--font-display)',
              }}>
                {rank.label}
              </span>
            </div>
          </div>

          {/* Score bars */}
          <div style={{
            padding: '24px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '16px',
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {result!.scores.map((score, i) => {
                const pct = Math.min(100, Math.round((score / 20) * 100));
                return (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {activeChallenge.criteria[i]}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {Math.min(20, score)}<span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>/20</span>
                      </span>
                    </div>
                    <div style={{
                      height: '6px',
                      background: 'var(--bg-elevated)',
                      borderRadius: '999px',
                      overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${pct}%`,
                        background: barColors[i],
                        borderRadius: '999px',
                        animation: 'barGrow 0.8s cubic-bezier(0.16, 1, 0.3, 1) both',
                        animationDelay: `${i * 0.1}s`,
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feedback */}
          <div style={{
            padding: '20px 24px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '16px',
          }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', marginBottom: '10px' }}>
              フィードバック
            </p>
            <p style={{ fontSize: '15px', lineHeight: 1.8, color: 'var(--text-primary)' }}>
              {result!.feedback}
            </p>
          </div>

          {/* Tips */}
          <div style={{
            padding: '20px 24px',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '24px',
          }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', marginBottom: '12px' }}>
              改善のヒント
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {result!.tips.map((tip, i) => (
                <div key={i} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <span style={{
                    flexShrink: 0,
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: 'var(--accent-bg)',
                    color: 'var(--accent-light)',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '2px',
                  }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{tip}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Learning content: explanation + model answer */}
          {(activeChallenge.explanation || activeChallenge.modelAnswer) && (
            <div style={{
              padding: '20px 24px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '24px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em' }}>
                  解説 &amp; 模範解答
                </p>
                {!showAnswer && (
                  <button
                    onClick={() => setShowAnswer(true)}
                    style={{
                      padding: '6px 16px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--accent-bg)',
                      border: '1px solid rgba(124, 109, 250, 0.2)',
                      color: 'var(--accent-light)',
                      fontSize: '13px',
                      fontWeight: 600,
                    }}
                  >
                    答えを見る
                  </button>
                )}
              </div>

              {!showAnswer ? (
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: '12px' }}>
                  まずは自分で書いてから開くのがおすすめ。模範解答と解説で「効くポイント」を確認できます。
                </p>
              ) : (
                <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {activeChallenge.explanation && (
                    <div>
                      <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                        💡 解説
                      </p>
                      <div style={{ fontSize: '14px', lineHeight: 1.85, color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>
                        {renderRich(activeChallenge.explanation)}
                      </div>
                    </div>
                  )}

                  {activeChallenge.modelAnswer && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                          ✨ 模範解答（プロンプト例）
                        </p>
                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(activeChallenge.modelAnswer || '');
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                          }}
                          style={{
                            padding: '4px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'var(--bg-elevated)',
                            border: '1px solid var(--border)',
                            color: copied ? 'var(--teal)' : 'var(--text-secondary)',
                            fontSize: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {copied ? '✓ コピー済み' : 'コピー'}
                        </button>
                      </div>
                      <pre style={{
                        fontSize: '13px',
                        lineHeight: 1.7,
                        color: 'var(--text-primary)',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        fontFamily: 'var(--font-body)',
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '16px',
                        margin: 0,
                      }}>
                        {activeChallenge.modelAnswer}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => { setPhase('write'); setResult(null); setPrompt(''); setSubmitted(false); setShowAnswer(false); setCopied(false); }}
              style={{
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
                fontSize: '14px',
              }}
            >
              書き直す
            </button>
            <button
              onClick={() => setPage('home')}
              style={{
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
                fontSize: '14px',
              }}
            >
              別のお題へ
            </button>
            {!submitted && (
              <button
                onClick={() => setShowLeaderboardModal(true)}
                style={{
                  marginLeft: 'auto',
                  padding: '10px 24px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--accent)',
                  color: 'white',
                  fontSize: '14px',
                  fontWeight: 600,
                }}
              >
                ランキングに登録 →
              </button>
            )}
            {submitted && (
              <span style={{
                marginLeft: 'auto',
                padding: '10px 20px',
                fontSize: '14px',
                color: 'var(--teal)',
              }}>
                ✓ ランキング登録済み
              </span>
            )}
          </div>
        </div>
      )}

      {/* Leaderboard modal */}
      {showLeaderboardModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200,
          padding: '24px',
        }}>
          <div style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-xl)',
            padding: '32px',
            width: '100%',
            maxWidth: '400px',
          }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, marginBottom: '8px' }}>
              ランキングに登録
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
              スコア <strong style={{ color: rank.color }}>{totalScore}点</strong> で登録します
            </p>
            <input
              value={nicknameInput}
              onChange={(e) => setNicknameInput(e.target.value)}
              placeholder="ニックネームを入力..."
              maxLength={20}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                fontSize: '15px',
                marginBottom: '16px',
                outline: 'none',
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleLeaderboardSubmit()}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowLeaderboardModal(false)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                  fontSize: '14px',
                }}
              >
                キャンセル
              </button>
              <button
                onClick={handleLeaderboardSubmit}
                disabled={!nicknameInput.trim()}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: 'var(--radius-md)',
                  background: nicknameInput.trim() ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: nicknameInput.trim() ? 'white' : 'var(--text-muted)',
                  fontSize: '14px',
                  fontWeight: 600,
                }}
              >
                登録する
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
