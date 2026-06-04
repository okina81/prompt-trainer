import { useState } from 'react';
import { useStore } from '../store';
import { Challenge } from '../types';

const LEVEL_OPTIONS = [
  { value: 'beginner', label: '初級', color: 'var(--accent-light)', bg: 'var(--accent-bg)' },
  { value: 'intermediate', label: '中級', color: 'var(--teal)', bg: 'var(--teal-bg)' },
  { value: 'advanced', label: '上級', color: 'var(--amber)', bg: 'var(--amber-bg)' },
  { value: 'custom', label: 'カスタム', color: 'var(--coral)', bg: 'var(--coral-bg)' },
] as const;

function generateSystemPrompt(title: string, scenario: string, criteria: string[]): string {
  const criteriaList = criteria
    .map((c, i) => `${i + 1}. ${c}（存在するか・具体的に書かれているか）`)
    .join('\n');
  return `あなたはプロンプトエンジニアリングの専門家です。ユーザーが書いたプロンプトを評価してください。
お題：「${title}」
シナリオ：${scenario}
評価観点（各20点満点）：
${criteriaList}

必ず以下のJSON形式のみで返答してください（前置きや説明は一切不要）：
{"scores":[20,18,15,12,10],"feedback":"全体的なフィードバック文（100字以内）","tips":["改善ヒント1","改善ヒント2","改善ヒント3"]}`;
}

export default function CustomPage() {
  const { customChallenges, addCustomChallenge, removeCustomChallenge, setActiveChallenge, setPage } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [level, setLevel] = useState<Challenge['level']>('custom');
  const [title, setTitle] = useState('');
  const [scenario, setScenario] = useState('');
  const [criteria, setCriteria] = useState(['', '', '', '', '']);
  const [saved, setSaved] = useState(false);

  const handleCriterion = (i: number, val: string) => {
    const updated = [...criteria];
    updated[i] = val;
    setCriteria(updated);
  };

  const handleSave = () => {
    const filled = criteria.filter((c) => c.trim());
    if (!title.trim() || !scenario.trim() || filled.length < 2) return;

    const challenge: Challenge = {
      id: `custom-${crypto.randomUUID()}`,
      level,
      levelLabel: LEVEL_OPTIONS.find((o) => o.value === level)?.label || 'カスタム',
      title: title.trim(),
      scenario: scenario.trim(),
      criteria: filled,
      systemPrompt: generateSystemPrompt(title.trim(), scenario.trim(), filled),
      isCustom: true,
    };
    addCustomChallenge(challenge);
    setSaved(true);
    setTitle('');
    setScenario('');
    setCriteria(['', '', '', '', '']);
    setShowForm(false);
    setTimeout(() => setSaved(false), 3000);
  };

  const isValid = title.trim() && scenario.trim() && criteria.filter((c) => c.trim()).length >= 2;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '100px 24px 80px' }}>
      <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '32px', fontWeight: 800, marginBottom: '6px' }}>
            お題を作る
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            オリジナルのお題を作成して練習しよう
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '10px 20px',
            borderRadius: 'var(--radius-md)',
            background: showForm ? 'var(--bg-elevated)' : 'var(--accent)',
            border: showForm ? '1px solid var(--border)' : 'none',
            color: showForm ? 'var(--text-secondary)' : 'white',
            fontSize: '14px',
            fontWeight: 600,
          }}
        >
          {showForm ? 'キャンセル' : '＋ 新規作成'}
        </button>
      </div>

      {saved && (
        <div className="fade-up" style={{
          padding: '12px 20px',
          background: 'var(--teal-bg)',
          border: '1px solid rgba(45, 212, 191, 0.2)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--teal)',
          fontSize: '14px',
          marginBottom: '20px',
        }}>
          ✓ お題を保存しました
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="fade-up" style={{
          padding: '28px',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
          marginBottom: '32px',
        }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, marginBottom: '24px' }}>
            新しいお題
          </h2>

          {/* Level */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', display: 'block', marginBottom: '10px' }}>
              難易度
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {LEVEL_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setLevel(opt.value)}
                  style={{
                    padding: '6px 16px',
                    borderRadius: '999px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: level === opt.value ? opt.color : 'var(--text-muted)',
                    background: level === opt.value ? opt.bg : 'var(--bg-elevated)',
                    border: `1px solid ${level === opt.value ? 'transparent' : 'var(--border)'}`,
                    transition: 'all 0.15s',
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
              タイトル
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="例：プレスリリースを書いてもらう"
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                fontSize: '15px',
                outline: 'none',
              }}
            />
          </div>

          {/* Scenario */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
              シナリオ
            </label>
            <textarea
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              placeholder="どんな状況でAIに何をさせるか、具体的に説明してください..."
              style={{
                width: '100%',
                minHeight: '100px',
                padding: '12px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                fontSize: '14px',
                lineHeight: 1.7,
                resize: 'vertical',
                outline: 'none',
              }}
            />
          </div>

          {/* Criteria */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
              評価観点（最低2つ、最大5つ）
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {criteria.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: c.trim() ? 'var(--accent-bg)' : 'var(--bg-elevated)',
                    color: c.trim() ? 'var(--accent-light)' : 'var(--text-muted)',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                  }}>
                    {i + 1}
                  </span>
                  <input
                    value={c}
                    onChange={(e) => handleCriterion(i, e.target.value)}
                    placeholder={`観点 ${i + 1}${i < 2 ? ' (必須)' : ' (任意)'}`}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!isValid}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              background: isValid ? 'var(--accent)' : 'var(--bg-elevated)',
              color: isValid ? 'white' : 'var(--text-muted)',
              fontSize: '15px',
              fontWeight: 600,
              cursor: isValid ? 'pointer' : 'not-allowed',
              transition: 'all 0.15s',
            }}
          >
            保存する
          </button>
        </div>
      )}

      {/* Custom list */}
      {customChallenges.length === 0 && !showForm ? (
        <div className="fade-up" style={{
          padding: '80px 24px',
          textAlign: 'center',
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)',
        }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>✦</p>
          <p style={{ color: 'var(--text-secondary)' }}>カスタムお題がまだありません</p>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>「新規作成」で独自のお題を作れます</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {customChallenges.map((c, i) => (
            <div key={c.id} className={`fade-up fade-up-delay-${Math.min(i + 1, 5)}`} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '20px 24px',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{
                    padding: '2px 10px',
                    borderRadius: '999px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--coral)',
                    background: 'var(--coral-bg)',
                  }}>
                    {c.levelLabel}
                  </span>
                </div>
                <p style={{ fontSize: '15px', fontWeight: 500, marginBottom: '4px' }}>{c.title}</p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {c.scenario.slice(0, 50)}...
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => { setActiveChallenge(c); setPage('challenge'); }}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--accent)',
                    color: 'white',
                    fontSize: '13px',
                    fontWeight: 600,
                  }}
                >
                  挑戦
                </button>
                <button
                  onClick={() => { if (confirm(`「${c.title}」を削除しますか？`)) removeCustomChallenge(c.id); }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-muted)',
                    fontSize: '13px',
                  }}
                >
                  削除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
