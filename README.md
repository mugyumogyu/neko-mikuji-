# ねこみくじ

ログイン不要で引ける、スマホ向けのねこみくじです。ただのお楽しみとしてお使いください。

公開ページ: https://mugyumogyu.github.io/neko-mikuji-/

このリポジトリは、GitHub Pages で配信する静的な控えです。サーバー側の処理はありません。

## 使い方

このフォルダをそのまま開けます。

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

ブラウザで `http://127.0.0.1:8000` を開いて、「おみくじを引く」を押します。

GitHub Pages では `/neko-mikuji-/` の下で動きます。画像、CSS、JavaScript は相対パスです。

## 名前の変え方

猫の名前は `cats-config.js` の `name` だけ書き換えれば変わります。絵は `poses` の配列です。引くたびに、その中から1枚が選ばれます。ホームの一覧には先頭の絵を出します。超大吉、極大吉、大凶のときは、`special` の絵とタイトルを出します。大凶はシークレットレアです。

それぞれの猫は、大凶のシークレットを複数持てます。`daikyo` を配列にすると、その中から1枚が選ばれます。2枚目の確認は `v=2` です。

確認用のURL（画面には出しません）:

- `?rank=極大吉&cat=niji`
- `?rank=超大吉&cat=chiffon`
- `?rank=大凶&cat=jiru`
- `?rank=大凶&cat=jiru&v=2`
- `?rank=大凶&cat=mash&v=2`
- `?rank=大凶&cat=niji&v=2`
- `?rank=大凶&cat=silva&v=2`
- `?rank=大凶&cat=hachi&v=2`
- `?rank=大凶&cat=chiffon&v=2`

`cat` は `niji`、`chiffon`、`mashu`、`mash`、`kijitora`、`jiru`、`kuro`、`silva`、`hachiware`、`hachi`、または猫の名前です。`rank` は 極大吉、超大吉、大吉、中吉、吉、小吉、凶、大凶 です。`v` はシークレットの番号で、`1` が1枚目、`2` が2枚目です。

## 運勢の文章

運勢の文章、順位、ラッキーアイテムは `fortunes.json` にあります。

- 順位: 極大吉、超大吉、大吉、中吉、吉、小吉、凶、大凶
- 項目: 願望、仕事、恋愛、健康、金運、待ち人、動物運
- ラッキーカラーとラッキーアイテム
- 結果のシェア、またはリンクのコピー

ユーザーデータの保存、ログイン、解析はありません。
