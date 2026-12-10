# Yuki Teramoto — Portfolio

武蔵野大学データサイエンス学部・寺本祐希のポートフォリオサイトです。
Notionで公開していたポートフォリオをもとに、静的サイトとして作り直しました。

## デザイン

[GOOD PORTFOLIO](https://goodportfol.io/) の世界観を参考にしています。
全面レモンイエローの背景に、画面幅いっぱいの極太タイポグラフィ、
大きな角丸の白カードを狭い隙間で並べるギャラリー風レイアウト、
ピル型タグ、黒いフッターで構成しています。

## 構成

- `index.html` — ページ本体（About / Goal / Skills / Job & Hobby / Works / Links）
- `style.css` — デザイン（イエロー×黒×白、レスポンシブ・印刷対応）
- `app.js` — ヒーロータイトルの文字アニメーション、スクロール表示、スキルバー、作品フィルター

外部ライブラリやビルドは不要で、ファイルをそのまま開けば表示できます。

## 公開方法（GitHub Pages）

1. このリポジトリの **Settings → Pages** を開く
2. Source を **Deploy from a branch**、Branch を **main / (root)** に設定する
3. 数分後に `https://teramoto1127.github.io/portfolio/` で公開されます

## 内容の更新

- 作品の追加：`index.html` の Works セクションにカードを1つ追加する
- スキルの変更：Skills セクションの数値と `data-level` を合わせる
