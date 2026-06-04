import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

// Shown in cloud mode when the user is not signed in. Sends a magic link.
export default function AuthGate() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || loading) return;
    setLoading(true);
    setError(null);
    const { error } = await signIn(email.trim());
    setLoading(false);
    if (error) setError(error);
    else setSent(true);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
    }}>
      <div className="fade-up" style={{
        width: '100%',
        maxWidth: '420px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        padding: '40px',
        textAlign: 'center',
      }}>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontSize: '24px',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          marginBottom: '8px',
        }}>
          Prompt<span style={{ color: 'var(--accent)' }}>Trainer</span>
        </div>

        {sent ? (
          <>
            <p style={{ fontSize: '15px', color: 'var(--text-primary)', lineHeight: 1.7, marginTop: '20px' }}>
              <strong>{email}</strong> にログインリンクを送信しました。
            </p>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.7, marginTop: '12px' }}>
              メール内のリンクを開くとログインが完了します。
            </p>
            <button
              onClick={() => { setSent(false); setEmail(''); }}
              style={{
                marginTop: '24px',
                color: 'var(--accent-light)',
                fontSize: '13px',
                background: 'none',
              }}
            >
              別のメールで送り直す
            </button>
          </>
        ) : (
          <>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, margin: '12px 0 28px' }}>
              メールアドレスでログインして、<br />
              学習の記録をどの端末でも引き継ぎましょう。
            </p>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="you@example.com"
              autoFocus
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-strong)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                fontSize: '15px',
                outline: 'none',
                marginBottom: '12px',
              }}
            />
            {error && (
              <p style={{ fontSize: '13px', color: 'var(--coral)', marginBottom: '12px' }}>{error}</p>
            )}
            <button
              onClick={handleSubmit}
              disabled={!email.trim() || loading}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: email.trim() && !loading ? 'var(--accent)' : 'var(--bg-elevated)',
                color: email.trim() && !loading ? 'white' : 'var(--text-muted)',
                fontSize: '15px',
                fontWeight: 600,
                cursor: email.trim() && !loading ? 'pointer' : 'not-allowed',
              }}
            >
              {loading ? '送信中...' : 'ログインリンクを送信'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
