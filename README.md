# Yuki Teramoto — Portfolio

武蔵野大学データサイエンス学部・寺本祐希のポートフォリオサイトです。
Notionで公開していたポートフォリオをもとに、静的サイトとして作り直しました。

## 構成

- `index.html` — ページ本体（雑誌風エディトリアル構成。表紙＋章立て：About / Goal / Skills / Works / Job & Hobby / Links）
- `style.css` — デザイン（エディトリアル／雑誌風。紙色＋明朝タイポグラフィ、レスポンシブ・印刷対応）
- `app.js` — スクロールアニメーション、スキルバー、年号の自動更新

外部ライブラリやビルドは不要で、ファイルをそのまま開けば表示できます。

## 公開方法（GitHub Pages）

1. このリポジトリの **Settings → Pages** を開く
2. Source を **Deploy from a branch**、Branch を **main / (root)** に設定する
3. 数分後に `https://teramoto1127.github.io/portfolio/` で公開されます

## 内容の更新

- 作品の追加：`index.html` の `My Opus` セクションにカードを1つ追加する
- スキルの変更：`My skill set` セクションの数値と `data-level` を合わせる
