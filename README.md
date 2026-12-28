## 開発環境の起動（Node.js 22）

```sh
source ~/.nvm/nvm.sh
nvm use 22
npm ci
npm run dev
```

## 編集する場所

| 変更したい内容 | 編集先 |
| --- | --- |
| 名前・所属・自己紹介 | [src/data/profile.ts](src/data/profile.ts) の `name`・`role`・`bio` |
| メール・GitHub・LinkedIn | [src/data/profile.ts](src/data/profile.ts) の `email`・`github`・`linkedin` |
| 学歴・スキル | [src/data/profile.ts](src/data/profile.ts) の `education`・`skills` |
| 経歴 | [src/data/experience.ts](src/data/experience.ts) の `experience` |
| 研究・プロジェクト | [src/data/projects.ts](src/data/projects.ts) の `projects`。追加時は新しい `id` を指定 |
| 各研究のリンク先・表示名 | 同じ項目の `link`・`linkLabel`。URLが空なら非表示、表示名が空なら「リンク」 |
| 写真・アイコン | [public/profile.JPEG](public/profile.JPEG)・[public/favicon.svg](public/favicon.svg) |
| 見出し・ボタンの日本語訳 | [src/i18n/ja.ts](src/i18n/ja.ts) |
| 配色・レイアウト | [src/styles/globals.css](src/styles/globals.css)・[src/styles/nature.css](src/styles/nature.css) |
| マーモットのモデル・表示 | [public/models/Marmot.vrm](public/models/Marmot.vrm)・[src/styles/marmot.css](src/styles/marmot.css) |
| マーモットの返事 | [src/components/MarmotCompanion.tsx](src/components/MarmotCompanion.tsx) の `replies` |
| 初期タイトル・説明・JavaScript無効時の連絡先 | [index.html](index.html) |

日英の文章は同じ項目の `ja`（日本語）と `en`（英語）を編集します。学歴・経歴・研究は配列の上から順に表示されます。
