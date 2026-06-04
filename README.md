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

`.env` を開いて Anthropic APIキーを設定：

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

- **お題に挑戦** — 初級・中級・上級の3レベル
- **AI評価** — 5軸でスコアリング＋フィードバック
- **スコア履歴** — 成長グラフで上達を可視化
- **ランキング** — ニックネームで記録を登録
- **カスタムお題** — 独自のお題を作成して練習

## 技術スタック

- React 18 + Vite + TypeScript
- Zustand（状態管理）
- Recharts（グラフ）
- Anthropic API（評価）
- localStorage（データ永続化）

## 注意事項

- APIキーはフロントエンドで直接使用されます。個人・開発用途のみ推奨。
- 本番公開する場合はバックエンドプロキシを挟んでください。
- スコア履歴・ランキングはブラウザのlocalStorageに保存されます。
