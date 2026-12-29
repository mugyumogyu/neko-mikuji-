/*
  ねこみくじの猫の名前と絵。
  名前を変えるときは、下の name だけ書き換えてください。
  id はそのままで大丈夫です。

  poses は、その猫の絵の配列です。
  おみくじを引くたびに、この中から1枚が選ばれます。
  ホームの一覧には、配列の先頭の絵を出します。

  special は、超大吉と極大吉のときの特別な絵とタイトルです。
  超大吉では chodaikichi、極大吉では gokudaikichi を出します。

  6匹とも、ポーズ違いの絵が3枚ずつ入っています。
  例:
    poses: [
      "avatars/jiru-1.webp",
      "avatars/jiru-2.webp",
      "avatars/jiru-3.webp"
    ]

  ジル     … グレーの子猫のイラスト
  シルバ   … 胸に銀色の毛並みがあるグレーの猫のイラスト
  ハチ     … ハチワレのイラスト
  マッシュ … がっしりした白い猫のイラスト
  シフォン … 琥珀色の目の白い猫のイラスト
  ニジ     … オッドアイの白い子猫のイラスト
*/
window.NEKO_CATS = [
  {
    id: "kijitora",
    name: "ジル",
    poses: [
      "avatars/jiru-1.webp",
      "avatars/jiru-2.webp",
      "avatars/jiru-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/jiru-chodaikichi.webp",
        title: "ジルざキングオブポップス"
      },
      gokudaikichi: {
        src: "special/jiru-gokudaikichi.webp",
        title: "ジルざレインボースネーク"
      }
    },
    note: "グレーがかったキジトラの子猫"
  },
  {
    id: "kuro",
    name: "シルバ",
    poses: [
      "avatars/silva-1.webp",
      "avatars/silva-2.webp",
      "avatars/silva-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/silva-chodaikichi.webp",
        title: "シルバざ金黒ワイルド"
      },
      gokudaikichi: {
        src: "special/silva-gokudaikichi.webp",
        title: "大聖天使シルバレインボー"
      }
    },
    note: "胸に銀色の毛並みがあるグレーの猫"
  },
  {
    id: "hachiware",
    name: "ハチ",
    poses: [
      "avatars/hachi-1.webp",
      "avatars/hachi-2.webp",
      "avatars/hachi-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/hachi-chodaikichi.webp",
        title: "ゴールデンミツハチ"
      },
      gokudaikichi: {
        src: "special/hachi-gokudaikichi.webp",
        title: "虹をお散歩ハチ"
      }
    },
    note: "白い鼻づらのハチワレ"
  },
  {
    id: "mashu",
    name: "マッシュ",
    poses: [
      "avatars/mash-1.webp",
      "avatars/mash-2.webp",
      "avatars/mash-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/mash-chodaikichi.webp",
        title: "ギガントスーパーゼウスマッシュ"
      },
      gokudaikichi: {
        src: "special/mash-gokudaikichi.webp",
        title: "マッシュザレインボー仮面"
      }
    },
    note: "がっしりした、オッドアイの白い猫"
  },
  {
    id: "chiffon",
    name: "シフォン",
    poses: [
      "avatars/chiffon-1.webp",
      "avatars/chiffon-2.webp",
      "avatars/chiffon-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/chiffon-chodaikichi.webp",
        title: "シフォンざゴールデン歌舞伎"
      },
      gokudaikichi: {
        src: "special/chiffon-gokudaikichi.webp",
        title: "シフォンラブリーレインボーユニコーン"
      }
    },
    note: "琥珀色の目の白い猫"
  },
  {
    id: "niji",
    name: "ニジ",
    poses: [
      "avatars/niji-1.webp",
      "avatars/niji-2.webp",
      "avatars/niji-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/niji-chodaikichi.webp",
        title: "シューティングスターニジ"
      },
      gokudaikichi: {
        src: "special/niji-gokudaikichi.webp",
        title: "ニジ・虹・レインボーゴロニャンver."
      }
    },
    note: "灰色の模様とオッドアイの白い子猫"
  }
];
