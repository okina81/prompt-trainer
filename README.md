# PromptTrainer

AIがプロンプトを評価してくれる学習Webアプリ。

## セットアップ

### 1. 依存関係をインストール

```bash
npm install
```

### 2. 環境変数を設定

`.env.example` をコピーして `.env` を作成：

```bash
cp .env.example .env
```

アプリは2つのモードで動作します。

**クラウドモード（推奨）** — アカウント（マジックリンク）＋クラウド保存＋APIキーをサーバー（Edge Function）で保持。`.env` に Supabase の値を設定します：

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

> セットアップ手順は [SUPABASE_SETUP.md](SUPABASE_SETUP.md) を参照。

**ローカルモード（フォールバック）** — Supabase 未設定のとき、従来どおり localStorage 保存で動作。APIキーをブラウザで直接使うため個人・開発用途のみ：

```
VITE_ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxx
```

> APIキーは https://console.anthropic.com で取得できます。

### 3. 開発サーバーを起動

```bash
npm run dev
```

ブラウザで http://localhost:5173 を開いてください。

## 本番ビルド

```bash
npm run build
npm run preview
```

## 機能

- **学習パス** — お題を順序付きコースで学び、習熟度を可視化
- **お題に挑戦** — 初級・中級・上級の3レベル
- **AI評価** — 5軸でスコアリング＋フィードバック
- **解説・模範解答** — 各お題に「効くポイント」の解説とプロンプト例
- **スコア履歴** — 成長グラフで上達を可視化
- **ランキング** — ニックネームで記録を登録
- **カスタムお題** — 独自のお題を作成して練習
- **アカウント** — マジックリンクでログインし、記録をどの端末でも共有（クラウドモード）

## 技術スタック

- React 18 + Vite + TypeScript
- Zustand（状態管理）
- Recharts（グラフ）
- Supabase（認証・Postgres・Edge Functions）※クラウドモード
- Anthropic API（評価。クラウドモードでは Edge Function 経由でサーバー保持）

## 注意事項

- **クラウドモード**: APIキーは Edge Function（サーバー）が保持し、ブラウザには出ません。データは Supabase に保存され、RLS で保護されます。
- **ローカルモード**: APIキーはフロントエンドで直接使用され、データは localStorage に保存されます。個人・開発用途のみ推奨。
