/*
  ねこみくじの猫の名前と絵。
  名前を変えるときは、下の name だけ書き換えてください。
  id はそのままで大丈夫です。

  poses は、その猫の絵の配列です。
  おみくじを引くたびに、この中から1枚が選ばれます。
  ホームの一覧には、配列の先頭の絵を出します。

  special は、超大吉・極大吉・大凶のときの特別な絵とタイトルです。
  超大吉では chodaikichi、極大吉では gokudaikichi、大凶では daikyo を出します。
  daikyo は1枚でも、複数のシークレットでも書けます。複数あるときは、その中から1枚が選ばれます。

  7匹とも、ポーズ違いの絵が3枚ずつ入っています。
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
  モカ     … 黄緑の目とカラフルな首輪の茶白猫のイラスト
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
      },
      daikyo: [
        {
          src: "special/jiru-daikyo.webp",
          title: "ジルバニアファミリー"
        },
        {
          src: "special/jiru-daikyo2.webp",
          title: "カミナリに撃たれて覚醒バチバチひつじる"
        },
        {
          src: "special/jiru-daikyo3.webp",
          title: "行灯なめジル"
        }
      ]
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
      },
      daikyo: [
        {
          src: "special/silva-daikyo.webp",
          title: "無限シルバドラモン"
        },
        {
          src: "special/silva-daikyo2.webp",
          title: "覚醒羊シルバ忍者分身"
        },
        {
          src: "special/silva-daikyo3.webp",
          title: "二又の化け猫シルバ"
        }
      ]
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
      },
      daikyo: [
        {
          src: "special/hachi-daikyo.webp",
          title: "忠猫ハチ公"
        },
        {
          src: "special/hachi-daikyo2.webp",
          title: "覚醒羊ハチ雪の女王"
        },
        {
          src: "special/hachi-daikyo3.webp",
          title: "からかさおばけハチ"
        }
      ]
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
      },
      daikyo: [
        {
          src: "special/mash-daikyo.webp",
          title: "ジュエルマッシュルーム"
        },
        {
          src: "special/mash-daikyo2.webp",
          title: "目からビーム覚醒羊マッシュ"
        },
        {
          src: "special/mash-daikyo3.webp",
          title: "百鬼夜行マッシュ大将"
        }
      ]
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
      },
      daikyo: [
        {
          src: "special/chiffon-daikyo.webp",
          title: "シフォンケーキ（イチゴ）"
        },
        {
          src: "special/chiffon-daikyo2.webp",
          title: "エンドレスラブリー覚醒羊シフォン"
        },
        {
          src: "special/chiffon-daikyo3.webp",
          title: "ふわふわ幽霊シフォン"
        }
      ]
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
      },
      daikyo: [
        {
          src: "special/niji-daikyo.webp",
          title: "ブリキコタツみかんニジ"
        },
        {
          src: "special/niji-daikyo2.webp",
          title: "覚醒羊ニジ・口から波動砲ver."
        },
        {
          src: "special/niji-daikyo3.webp",
          title: "おばけ提灯ニジ"
        }
      ]
    },
    note: "灰色の模様とオッドアイの白い子猫"
  },
  {
    id: "mocha",
    name: "モカ",
    poses: [
      "avatars/mocha-1.webp",
      "avatars/mocha-2.webp",
      "avatars/mocha-3.webp"
    ],
    special: {
      chodaikichi: {
        src: "special/mocha-chodaikichi.webp",
        title: "ゴールデンモカヤマトタケル"
      },
      gokudaikichi: {
        src: "special/mocha-gokudaikichi.webp",
        title: "モカでギガレインボー勇者"
      },
      daikyo: [
        {
          src: "special/mocha-daikyo.webp",
          title: "ゲーミングメカモカ"
        },
        {
          src: "special/mocha-daikyo2.webp",
          title: "覚醒羊モカカプチーノフラッシュ"
        },
        {
          src: "special/mocha-daikyo3.webp",
          title: "ひとだまモカ"
        }
      ]
    },
    note: "黄緑の目とカラフルな首輪の茶白猫"
  }
];
