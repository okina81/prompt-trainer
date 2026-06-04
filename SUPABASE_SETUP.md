# Supabase セットアップ手順

PromptTrainer を **クラウドモード**（アカウント＋クラウド保存＋APIキーをサーバー保持）で動かすための手順です。

> この手順を完了するまでは、アプリは **ローカルモード**（従来どおり localStorage 保存、`VITE_ANTHROPIC_API_KEY` をブラウザで使用）で動作します。何も壊れません。`.env` に Supabase の値を入れた瞬間にクラウドモードへ切り替わります。

---

## 1. Supabase プロジェクトを作成

1. https://supabase.com にサインアップ（無料枠でOK）
2. 「New project」でプロジェクトを作成（リージョンは Tokyo 推奨）
3. データベースのパスワードは控えておく

## 2. テーブルを作成（SQL 実行）

1. 左メニュー **SQL Editor** を開く
2. [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) の中身を貼り付けて **Run**
3. `profiles` / `history` / `leaderboard` テーブルと RLS ポリシーが作成されます

## 3. Edge Function（APIキープロキシ）をデプロイ

ローカルに [Supabase CLI](https://supabase.com/docs/guides/cli) が必要です。

```bash
# CLI 未導入なら（npm 経由）
npm install -g supabase

# プロジェクトにログイン＆リンク（<project-ref> はダッシュボードURLの英数字）
supabase login
supabase link --project-ref <project-ref>

# Anthropic の APIキーをサーバー側シークレットとして登録
supabase secrets set ANTHROPIC_API_KEY=sk-ant-xxxxxxxx

# 関数をデプロイ
supabase functions deploy evaluate
```

> これにより、APIキーは **サーバー（Edge Function）だけが保持**し、ブラウザには一切出なくなります。

## 4. 認証（マジックリンク）を設定

1. ダッシュボード **Authentication → Providers → Email** を開く
2. **Email** を有効化（マジックリンクはデフォルトで有効）
3. **Authentication → URL Configuration** で以下を登録:
   - **Site URL**: `http://localhost:5173`
   - **Redirect URLs**: `http://localhost:5173`（本番URLがあれば追加）

## 5. 環境変数を設定

プロジェクト直下の `.env`（無ければ `.env.example` をコピー）に、ダッシュボードの **Project Settings → API** から取得した値を設定:

```
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

# クラウドモードでは未使用（ローカルモード用フォールバック）
# VITE_ANTHROPIC_API_KEY=sk-ant-xxxx
```

## 6. 起動して確認

```bash
npm install
npm run dev
```

1. http://localhost:5173 を開く → ログイン画面（マジックリンク）が表示される
2. メールアドレスを入力 → 届いたリンクからログイン
3. お題を評価 → スコアが表示される（APIキーはブラウザに出ない）
4. 履歴・ランキングが Supabase に保存され、別端末/再読込でも残る
5. 端末にローカルデータがある場合、初回ログイン時に「アカウントへ移行」を促すバナーが表示されます

---

## トラブルシューティング

- **ログインメールが届かない**: Supabase の無料SMTPはレート制限あり。Authentication → Rate Limits を確認、または独自SMTPを設定。
- **評価でエラー**: `supabase secrets list` で `ANTHROPIC_API_KEY` が登録済みか、`supabase functions deploy evaluate` が成功しているか確認。
- **ローカルモードに戻したい**: `.env` の `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` を削除（コメントアウト）すれば従来の localStorage モードに戻ります。
