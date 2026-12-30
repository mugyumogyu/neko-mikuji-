(function () {
  "use strict";

  var drawPanel = document.getElementById("draw-panel");
  var resultPanel = document.getElementById("result-panel");
  var drawBtn = document.getElementById("draw-btn");
  var againBtn = document.getElementById("again-btn");
  var shareBtn = document.getElementById("share-btn");
  var shareStatus = document.getElementById("share-status");
  var drawHint = document.getElementById("draw-hint");
  var loadError = document.getElementById("load-error");
  var catRing = document.getElementById("cat-ring");
  var catBubbleTimer = 0;
  var catIdleTimer = 0;
  var CAT_RING_ORDER = ["mashu", "niji", "chiffon", "kuro", "hachiware", "kijitora", "mocha"];
  var CAT_INTRO = {
    mashu: "がっしり頼れる、白いねこ",
    niji: "オッドアイの白い子猫",
    chiffon: "琥珀色の目の白いねこ",
    kuro: "胸に銀色の毛並みがあるねこ",
    hachiware: "ハチワレのねこ",
    kijitora: "グレーの子猫",
    mocha: "黄緑の目とカラフルな首輪のねこ"
  };
  var slip = document.getElementById("slip");
  var slipTilt = document.getElementById("slip-tilt");
  var resultStage = document.getElementById("result-stage");
  var rankEl = document.getElementById("result-rank");
  var themeEl = document.getElementById("result-theme");
  var verseEl = document.getElementById("result-verse");
  var linesEl = document.getElementById("result-lines");
  var colorEl = document.getElementById("result-color");
  var itemEl = document.getElementById("result-item");
  var nameEl = document.getElementById("result-name");
  var photoEl = document.getElementById("result-photo");
  var giverRow = document.getElementById("giver-row");
  var specialArt = document.getElementById("special-art");
  var specialPhoto = document.getElementById("special-photo");
  var specialTitle = document.getElementById("special-title");
  var specialName = document.getElementById("special-name");
  var secretBadge = document.getElementById("secret-badge");
  var starsEl = document.getElementById("result-stars");
  var dateEl = document.getElementById("result-date");
  var LINE_ICONS = {
    願望: "✦",
    仕事: "◆",
    恋愛: "♥",
    健康: "❀",
    金運: "●",
    待ち人: "☾",
    動物運: "♣"
  };
  var gachaEl = document.getElementById("gacha");
  var gachaLever = document.getElementById("gacha-lever");
  var gachaEgg = document.getElementById("gacha-egg");
  var eggBtn = document.getElementById("egg-btn");
  var soundToggle = document.getElementById("sound-toggle");
  var sakiFlash = document.getElementById("saki-flash");
  var revealEl = document.getElementById("reveal");
  var revealBanner = document.getElementById("reveal-banner");
  var revealCanvas = document.getElementById("reveal-canvas");
  var cardCanvas = document.getElementById("card-canvas");
  var danmakuEl = document.getElementById("danmaku");

  var drawing = false;
  var ready = false;
  var lastFortune = null;
  var fortunes = null;
  var cats = Array.isArray(window.NEKO_CATS) ? window.NEKO_CATS : [];
  var recent = { verses: [], lines: {}, items: [], colors: [], cats: [], poses: {} };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealTimers = [];
  var pendingFortune = null;
  var skipArmed = false;
  var particleFrame = 0;
  var particles = [];
  var cardFrame = 0;
  var cardBits = [];
  var danmakuTimer = 0;
  var danmakuStopAt = 0;
  var danmakuLive = 0;
  var danmakuRank = "";
  var danmakuName = "";
  var danmakuPeak = false;
  var danmakuMode = "";
  var danmakuVariant = 0;
  var danmakuScene = "";
  var danmakuCatId = "";
  var danmakuLiveTexts = {};
  var skippedReveal = false;
  var tiltFrame = 0;
  var tiltOn = false;
  var tiltTargetX = 0;
  var tiltTargetY = 0;
  var tiltX = 0;
  var tiltY = 0;
  var tiltPointerAt = 0;
  var debug = { rank: "", catId: "", variant: 0, tenjo: null, active: false };
  var PITY_KEY = "neko-mikuji-pity-v1";
  var PITY_EVERY = 30;
  var pityStored = 0;
  var pitySession = null;
  var yokokuShown = false;
  var yokokuTimers = [];
  try {
    pityStored = Math.max(0, parseInt(window.localStorage.getItem(PITY_KEY) || "0", 10) || 0);
  } catch (err) {
    pityStored = 0;
  }
  var soundOn = true;
  var audioCtx = null;
  var masterGain = null;
  var compressor = null;
  var silentAudio = document.getElementById("ios-silent");
  var MASTER_LEVEL = 0.65;
  var BGM_LEVEL = 0.15;
  var BGM_DUCK = 0.045;
  var bgmGain = null;
  var bgmBuffer = null;
  var bgmSource = null;
  var bgmLoading = false;
  var bgmMode = "full";
  var bgmOffset = 0;
  var bgmStartedAt = 0;
  var bgmLoopTimer = 0;
  var liveNodes = [];
  var tensionNodes = [];
  var lastPopAt = 0;
  var gachaPhase = "";
  var eggOpened = false;
  var leverStartY = 0;
  var leverDragging = false;
  try {
    soundOn = window.localStorage.getItem("neko-mikuji-sound") !== "off";
  } catch (err) {
    soundOn = true;
  }

  var CAT_ALIASES = {
    niji: "niji",
    ニジ: "niji",
    chiffon: "chiffon",
    シフォン: "chiffon",
    mashu: "mashu",
    mash: "mashu",
    マッシュ: "mashu",
    kijitora: "kijitora",
    jiru: "kijitora",
    ジル: "kijitora",
    kuro: "kuro",
    silva: "kuro",
    シルバ: "kuro",
    hachiware: "hachiware",
    hachi: "hachiware",
    ハチ: "hachiware",
    mocha: "mocha",
    モカ: "mocha"
  };

  var RANK_NAMES = ["極大吉", "超大吉", "大吉", "中吉", "吉", "小吉", "凶", "大凶"];
  debug = readDebug();
  if (debug.tenjo != null) pitySession = debug.tenjo;

  var DANMAKU_RARE = [
    "キタキタキター！！",
    "キタコレ！！",
    "きたぁぁぁぁぁぁぁ",
    "ｷﾀﾜｧ*ﾟヽ(ﾟ∀ﾟ)ﾉﾟ*ｧ",
    "神引き！！！",
    "大勝利",
    "うおおおおおおおお",
    "88888888888",
    "88888888",
    "888",
    "2222222",
    "22222222222",
    "222",
    "ﾆｬﾝﾆｬﾝ2222",
    "にゃんにゃん222",
    "77777777",
    "7777777777777",
    "777",
    "スリーセブンきた",
    "天才か？",
    "強運すぎんだろ",
    "スクショ不可避",
    "これは拡散案件",
    "うらやましい",
    "わいもあやかりたい",
    "おめでとう！！！！"
  ];

  var DANMAKU_GOKU = [
    "キターーー",
    "キタキタキター！！",
    "きたぁぁぁぁぁぁぁ",
    "神回",
    "神回きた",
    "神引き！！！",
    "虎横…じゃなくて虹横",
    "虹横きた",
    "虹色きたぁぁぁ",
    "レインボーきた！！",
    "虹の祝福きた",
    "画面が虹色だ",
    "世界が虹色になった",
    "虹の向こう側から来た",
    "8888888",
    "88888888",
    "88888888888",
    "うおおおお",
    "うおおおおおおおお",
    "今年勝ち確",
    "今年の運全部使った",
    "自慢していいぞ",
    "これは自慢案件",
    "竹の子も引く",
    "竹の子まで沸いてる",
    "確率1.5%を引いた",
    "なんかもうやばい",
    "派手すぎて笑う",
    "会場が揺れてる",
    "サーバー落ちるぞ",
    "伝説を目撃した",
    "こんなの初めて見た",
    "全人類が祝福してる",
    "リアルラックえぐい",
    "伝説の始まり",
    "猫神降臨",
    "後光が見える",
    "目がああああ",
    "もう一回見たい",
    "歴史的瞬間",
    "記念カキコ",
    "スクショ不可避",
    "これは保存案件",
    "これは拡散案件",
    "拝んでおこう",
    "ありがたやありがたや",
    "全信全霊で拝む",
    "宝くじ買ってこい",
    "今日は穴馬全部当たる",
    "引き強すぎて草",
    "うらやましい",
    "わいもあやかりたい",
    "幸せになれよ",
    "おめでとう！！！！",
    "祝",
    "{name}様ありがとう！！",
    "{name}一生推す",
    "{name}かわいすぎんだろ",
    "ネコ様ァァァ",
    "にゃーん！！",
    "尊い",
    "ここすき",
    "泣いた",
    "天才か？",
    "強運すぎんだろ",
    "運使い果たしたな",
    "ノーカンの奴",
    "大勝利",
    "スリーセブンきた",
    "77777777",
    "7777777777777",
    "2222222",
    "22222222222",
    "にゃんにゃん222"
  ];

  var DANMAKU_CHO = [
    "キターーー",
    "金きたぁぁぁ",
    "金枠！？",
    "金枠きた",
    "金缶確定",
    "ゴールドきたこれ",
    "まぶしい……",
    "金色まぶしすぎ",
    "金ピカきた",
    "金運爆上げ",
    "お財布が喜んでる",
    "神引き！！！",
    "大勝利",
    "うおおおお",
    "今年勝ち確",
    "自慢していいぞ",
    "竹の子も引く",
    "まぶしすぎて草",
    "金色の雨だ",
    "これは当たりだ",
    "今日いい日すぎる",
    "運がいい日だ",
    "スクショ不可避",
    "これは保存案件",
    "うらやましい",
    "わいもあやかりたい",
    "おめでとう！！！！",
    "祝",
    "おめでたいにゃ",
    "にゃーん！！",
    "{name}様ありがとう！！",
    "{name}一生推す",
    "ネコ様ァァァ",
    "拝んでおこう",
    "ありがたやありがたや",
    "記念カキコ",
    "歴史的瞬間",
    "もう一回見たい",
    "リアルラックえぐい",
    "天才か？",
    "強運すぎんだろ",
    "引き強すぎて草",
    "草生える",
    "ここすき",
    "素晴らしい",
    "幸せになれよ",
    "77777777",
    "7777777777777",
    "スリーセブンきた",
    "2222222",
    "22222222222",
    "8888888",
    "888",
    "にゃんにゃん222",
    "ｷﾀﾜｧ*ﾟヽ(ﾟ∀ﾟ)ﾉﾟ*ｧ"
  ];

  var DANMAKU_DAI = [
    "いいね！",
    "やるやん",
    "おめでとう",
    "大吉きた",
    "なかなかやるやん",
    "えらい",
    "ゆるされた",
    "にゃー",
    "いい引き",
    "今日いい日",
    "大吉は正義",
    "これは嬉しい",
    "にっこりした",
    "今日の勝ち",
    "悪くない悪くない",
    "ちゃんと当たった",
    "期待していい日",
    "ご利益ありそう",
    "猫がうなずいた",
    "幸先いいね",
    "この調子",
    "また明日も引こ",
    "ほっこりした",
    "やさしい結果",
    "今日は味方されてる",
    "小さくガッツポーズ",
    "うん、いい感じ",
    "当たり寄りの当たり",
    "気分あがる",
    "ランチ豪華にしていい",
    "帰り道スキップしていい",
    "猫に報告したい",
    "スクショしとこ",
    "自慢ほどではないが嬉しい",
    "わーい",
    "よきよき",
    "今日の自分えらい",
    "運がこっち向いた",
    "にやり",
    "これはアリ",
    "満足です",
    "また明日につながる",
    "2222222",
    "22222222222",
    "222",
    "ﾆｬﾝﾆｬﾝ2222",
    "にゃんにゃん222",
    "77777777",
    "888"
  ];

  var DANMAKU_MID = [
    "ワロタ",
    "わろた",
    "小動物かわいい",
    "ほのぼの",
    "まったり",
    "ゆるくいこ",
    "今日はこんなもん",
    "普通がいちばん",
    "まあまあだね",
    "悪くない",
    "可もなく不可もなく",
    "にゃーん",
    "ねこが欠伸した",
    "お茶でも飲も",
    "深呼吸しよ",
    "焦らなくていい",
    "今日はゆっくり",
    "小さな幸せ拾お",
    "道草していい日",
    "おやつ食べていい",
    "昼寝案件",
    "肩の力ぬいて",
    "ぼちぼちでええ",
    "平常運転",
    "いつも通りでOK",
    "穏やかで草",
    "草",
    "わかる",
    "それな",
    "うんうん",
    "ふむふむ",
    "猫がまばたきした",
    "ひげが揺れた",
    "しっぽがゆれた",
    "今日の猫、機嫌悪くない",
    "やさしい結果だ",
    "明日に続こう",
    "無理しないでね",
    "水分とってね",
    "あったかくしてね",
    "帰り道気をつけて",
    "小さくガッツ",
    "にこっとした",
    "まあ良し",
    "及第点",
    "今日はこれで十分",
    "のんびりいこう",
    "風が気持ちいい",
    "雲がゆっくり",
    "猫と目が合った",
    "222",
    "にゃんにゃん222"
  ];

  var DANMAKU_KYO = [
    "どんまい",
    "どんまい…",
    "ちゃんちゃん",
    "ちゃんちゃん♪",
    "猫が慰めてくれる",
    "猫が頭なでてくれる",
    "まあそういう日もある",
    "明日がある",
    "切り替えよ",
    "深呼吸",
    "お茶飲も",
    "今日は早めに休も",
    "無理しなくていい",
    "落ち込みすぎないで",
    "猫が隣にいる",
    "ひげ袋あったかい",
    "そっと寄り添う猫",
    "これは通過点",
    "次がある",
    "気にしない気にしない",
    "笑い話にしよう",
    "ネタにはなる",
    "まあ草",
    "苦笑い",
    "あるある",
    "そういう日",
    "運は波",
    "いったん休憩",
    "甘いもの食べよ",
    "お風呂入ろ",
    "早く寝よ",
    "明日の自分に任せた",
    "猫がウインクした気がする",
    "慰めのゴロゴロ",
    "大丈夫、猫がいる",
    "今日は守りでいこう",
    "慎重にいこう",
    "忘れ物に注意",
    "足元見て歩こ",
    "焦ると危ない",
    "いったん立ち止まれ",
    "水飲んで落ち着こ",
    "ちゃんちゃん、また明日",
    "どんまい、猫がいるし",
    "慰められ待ち",
    "トントンしてくれる",
    "今日は静かにいこう",
    "小さな不運は流そう"
  ];

  var DANMAKU_DAIKYO = [
    "えっ",
    "えっえっえっ",
    "うそだろ",
    "うそでしょ",
    "大凶引くの逸材",
    "大凶きた…",
    "大凶か…",
    "これはまずい",
    "画面が重い",
    "空気が止まった",
    "ざわ…ざわ…",
    "嫌な予感",
    "白い玉、渋い",
    "さえない色だ",
    "これはハズレか？",
    "終わった…",
    "今日終わった",
    "運、置いてきた",
    "引き弱すぎ",
    "逆神引き",
    "これはネタになる",
    "ある意味レア",
    "大凶を引く才能",
    "逸材すぎる",
    "逆にすごい",
    "確率の裏側",
    "笑えない",
    "苦笑いしか出ない",
    "猫も目をそらした",
    "会場が静まり返った",
    "コメントが止まる",
    "沈黙",
    "……",
    "ま、まさか",
    "見間違いであってくれ",
    "もう一回引きたい",
    "ノーカンで",
    "これはノーカン案件",
    "どんまい",
    "どんまい…",
    "ちゃんちゃん…？",
    "まだ何かある？",
    "このあとどうなる",
    "ざわつく",
    "嫌な汗",
    "心臓に悪い",
    "白玉、信じるか",
    "まだ決まったわけじゃない"
  ];

  var DANMAKU_SECRET = [
    "まさかのシークレット！！",
    "えっ大凶じゃないの？",
    "シークレットきたぁぁぁ",
    "大凶は当たりだった",
    "どんでん返し",
    "逆転勝利",
    "うそだろ",
    "隠しキャラきた",
    "レアすぎて草",
    "一番当たりじゃん",
    "大凶引いてよかった…",
    "{name}の素顔だ",
    "これは自慢できる",
    "スクショ不可避",
    "シークレットレア！！",
    "白銀きた",
    "パールの光だ",
    "白い光きた",
    "化けた！！",
    "化けすぎ",
    "伏線回収",
    "フラグ回収",
    "さっきの大凶は演出",
    "やられた",
    "まんまと引っかかった",
    "最高の裏切り",
    "これは神演出",
    "鳥肌たった",
    "鳥肌もん",
    "脳汁ドバドバ",
    "先バレの意味わかった",
    "鳴った理由これか",
    "当たりじゃん",
    "むしろ大当たり",
    "シークレットは正義",
    "白銀の祝福",
    "パールまぶしい",
    "これは保存案件",
    "これは拡散案件",
    "自慢していいぞ",
    "今年勝ち確まである",
    "うおおおお",
    "キターーー",
    "神回",
    "歴史的瞬間",
    "記念カキコ",
    "もう一回見たい",
    "泣いた",
    "尊い",
    "{name}の本気だ",
    "{name}覚醒した",
    "猫神のいたずら",
    "大凶最高",
    "大凶ありがとう",
    "2222222",
    "22222222222",
    "8888888",
    "88888888",
    "77777777",
    "にゃんにゃん222"
  ];

  var DANMAKU_SAKI = [
    "鳴ったぁ！！",
    "鳴った！！",
    "先バレきた",
    "先バレきたぁぁ",
    "脳汁ドバドバ",
    "脳汁が止まらない",
    "キターーー",
    "この音は！？",
    "確定演出か？",
    "激熱",
    "激アツ",
    "熱い熱い",
    "鳥肌たった",
    "手が震える",
    "心臓バクバク",
    "くるぞくるぞ",
    "何か来る",
    "これは来る",
    "期待していい",
    "音が違う",
    "いつもと違う",
    "特別な音だ",
    "キィンってきた",
    "甲高い音きた",
    "画面が光った",
    "フラッシュきた",
    "振動した",
    "スマホが震えた",
    "うおおおお",
    "やばい",
    "やばいやばい",
    "落ち着け自分",
    "落ち着けない",
    "神回の予感",
    "虹の予感",
    "金の予感",
    "シークレットの予感",
    "8888888",
    "77777777",
    "2222222",
    "にゃんにゃん222",
    "スクショ準備"
  ];

  var DANMAKU_EGG = {
    "極大吉": [
      "虹きたぁぁ",
      "虹きた！！",
      "虹色の玉だ",
      "レインボー玉",
      "これは虹だ",
      "虹確定演出？",
      "玉が虹色",
      "まぶしすぎる玉",
      "虹のカプセル",
      "キターーー",
      "神回の玉",
      "今年勝ち確の玉",
      "うおおおお",
      "やばい玉きた",
      "伝説の玉",
      "スクショ不可避",
      "手が震える",
      "割れ割れ",
      "早く割って",
      "拝んでから割る",
      "8888888",
      "77777777",
      "2222222",
      "にゃんにゃん222",
      "虹横の玉",
      "派手すぎ",
      "画面が虹",
      "これは自慢できる玉",
      "虹のカプセルきた",
      "玉が七色",
      "伝説を引く玉",
      "こんな玉初めて",
      "会場が沸いた",
      "虹玉、割るしかない",
      "今日の主役の玉",
      "虹きた、間違いない",
      "まぶしくて目がやられる",
      "記念に残す玉",
      "これは神回の入口",
      "竹の子も見てる玉"
    ],
    "超大吉": [
      "金枠！？",
      "金の玉きた",
      "金色の玉だ",
      "ゴールドカプセル",
      "まぶしい玉",
      "金ピカの玉",
      "これは金だ",
      "金確定？",
      "キターーー",
      "うおおおお",
      "今年勝ち確かも",
      "自慢できる玉",
      "割れ割れ",
      "早く割って",
      "拝んでから割る",
      "77777777",
      "2222222",
      "8888888",
      "にゃんにゃん222",
      "金色まぶしすぎ",
      "お財布が反応した",
      "金運の玉",
      "これは当たり玉",
      "手が伸びる",
      "神引きの予感",
      "スクショ準備",
      "金の光",
      "まぶしっ",
      "金のカプセルきた",
      "玉が金色",
      "これは金枠の玉",
      "まぶしくて草",
      "金運が先に来た",
      "今日の金玉",
      "金色の当たり玉",
      "お財布が震えた",
      "金玉、割るしかない",
      "まぶしいけど見る",
      "金の予感が当たった",
      "これは保存したい玉"
    ],
    "大吉": [
      "紫きた",
      "紫の玉だ",
      "紫カプセル",
      "いい色の玉",
      "これは期待",
      "紫は当たり寄り",
      "やるやんの色",
      "割れ割れ",
      "早く割って",
      "いい引きの予感",
      "今日いい日かも",
      "にゃー",
      "2222222",
      "222",
      "にゃんにゃん222",
      "紫、好き",
      "上品な玉",
      "期待していい色",
      "悪くない玉",
      "わくわく",
      "ちょっと熱い",
      "これはアリ",
      "おめでとうの予感",
      "大吉の色か？",
      "紫きたこれ",
      "いい感じの玉",
      "手が伸びる",
      "わーい",
      "紫のカプセルきた",
      "玉が紫",
      "大吉っぽい色",
      "期待して割ろ",
      "紫玉、いいね",
      "今日は紫の日",
      "上品に割ろ",
      "紫きた、悪くない",
      "わくわくが止まらない",
      "これは嬉しい色",
      "紫の当たり寄り",
      "にっこりできる玉"
    ],
    "中吉": [
      "赤きた",
      "赤い玉だ",
      "赤カプセル",
      "元気な色",
      "まあまあ熱い",
      "中吉の色か？",
      "割れ割れ",
      "早く割って",
      "悪くない色",
      "ほどほどに期待",
      "にゃーん",
      "赤でも落ち着ける",
      "赤いから安心",
      "普通にいい色",
      "今日はこれで十分かも",
      "ぼちぼち",
      "穏やかに割ろ",
      "赤、好き",
      "元気もらえそう",
      "いい感じ",
      "うん、悪くない",
      "期待しすぎない",
      "でもちょっと嬉しい",
      "赤玉きた",
      "ほっこり色",
      "今日の色は赤",
      "小さくガッツ",
      "よし割ろう",
      "赤のカプセルきた",
      "玉が赤",
      "中吉っぽい色",
      "元気な玉",
      "赤玉、悪くない",
      "今日は赤の日",
      "ほどよく期待",
      "赤いから前向き",
      "赤きた、よし",
      "穏やかに期待",
      "これは普通に嬉しい",
      "赤玉を割ろう"
    ],
    "吉": [
      "緑きた",
      "緑の玉だ",
      "緑カプセル",
      "落ち着いた色",
      "吉の色か？",
      "穏やかな玉",
      "割れ割れ",
      "早く割って",
      "悪くない",
      "普通がいちばん",
      "にゃーん",
      "緑、好き",
      "安心する色",
      "まったり玉",
      "今日はこんなもんかも",
      "ぼちぼち",
      "深呼吸して割ろ",
      "やさしい色",
      "ほのぼの玉",
      "小動物かわいい色",
      "緑でひと安心",
      "まあ良し",
      "及第点の色",
      "のんびり割ろ",
      "緑玉きた",
      "今日の色は緑",
      "うんうん",
      "よし割ろう",
      "緑のカプセルきた",
      "玉が緑",
      "吉っぽい色",
      "落ち着いて割ろ",
      "緑玉、悪くない",
      "今日は緑の日",
      "まったり期待",
      "緑きた、よし",
      "安心できる玉",
      "ゆっくり割ろう",
      "緑は穏やか",
      "今日の緑玉"
    ],
    "小吉": [
      "黄色きた",
      "黄色い玉だ",
      "黄カプセル",
      "小さな当たり色",
      "小吉の色か？",
      "ひかえめな玉",
      "割れ割れ",
      "早く割って",
      "小さく嬉しい",
      "おやつ色",
      "にゃーん",
      "黄色、好き",
      "やさしい黄色",
      "まったり玉",
      "今日はゆっくり",
      "ぼちぼち",
      "お茶してから割ろ",
      "ほのぼの玉",
      "小動物かわいい",
      "ワロタ",
      "まあ良し",
      "小さな幸せ色",
      "のんびり割ろ",
      "黄玉きた",
      "今日の色は黄色",
      "ふむふむ",
      "よし割ろう",
      "控えめに期待",
      "黄のカプセルきた",
      "玉が黄色",
      "小吉っぽい色",
      "小さく期待",
      "黄玉、悪くない",
      "今日は黄色の日",
      "おやつ前に割ろ",
      "黄色きた、よし",
      "ひかえめに嬉しい",
      "ゆっくり割ろう",
      "黄色は優しい",
      "今日の黄玉"
    ],
    "凶": [
      "青か…",
      "青い玉だ",
      "青カプセル",
      "ちょっと渋い",
      "凶の色か？",
      "冷静な色",
      "割れ割れ…？",
      "割っていいのか",
      "どんまいの予感",
      "ちゃんちゃんの予感",
      "にゃーん…",
      "青、落ち着こ",
      "深呼吸",
      "まあそういう日",
      "明日がある色",
      "慎重に割ろ",
      "猫が慰めてくれそう",
      "苦笑いの玉",
      "あるあるの色",
      "いったん落ち着こ",
      "青玉きた",
      "今日の色は青",
      "ふむ…",
      "気にしない気にしない",
      "お茶飲んでから割ろ",
      "足元注意の色",
      "守りでいこう",
      "よし、受け止める",
      "青のカプセルきた",
      "玉が青",
      "凶っぽい色",
      "落ち着いて割ろ",
      "青玉、受け止める",
      "今日は青の日",
      "深呼吸して割ろ",
      "青きた、まあね",
      "慎重に割ろう",
      "青は冷静",
      "今日の青玉",
      "どんまいの準備"
    ],
    "大凶": [
      "白か…",
      "白い玉だ",
      "灰色っぽい",
      "さえない玉",
      "渋い色",
      "大凶の色か？",
      "えっ",
      "うそだろ",
      "これはまずい色",
      "空気が重い",
      "ざわ…",
      "嫌な予感",
      "割っていいのか",
      "まだ決まったわけじゃない",
      "白玉、信じるか",
      "猫も黙った",
      "会場が静か",
      "苦笑い",
      "ある意味レアな色",
      "大凶引くの逸材か",
      "ノーカン希望",
      "見間違いであってくれ",
      "白玉きた",
      "今日の色は白",
      "……",
      "このあとどうなる",
      "まだ何かある？",
      "どきどきする",
      "白のカプセルきた",
      "玉が白い",
      "大凶っぽい色",
      "ざわつきながら割ろ",
      "白玉、まだ信じる",
      "今日は白の日",
      "えっ、白玉",
      "さえないけど割る",
      "白きた、まさか",
      "この白、怪しい",
      "今日の白玉",
      "まだ終わってないかも"
    ]
  };

  var DANMAKU_GHOST = [
    "おばけきたぁぁ",
    "うらめしや〜",
    "化け猫だ…",
    "ひゅーどろどろ",
    "夕方に観るやつ",
    "大凶が一番当たり",
    "ひとだま飛んでる",
    "夜の神社みたい",
    "背筋がゾクッ",
    "おばけかわいい",
    "提灯ゆれてる",
    "幽霊なのに尊い"
  ];

  var DANMAKU_MOCHA_SECRET = [
    "ゲーミング光りすぎ",
    "RGBモカ",
    "カプチーノ飲みたい",
    "羊になった…",
    "メカモカきた",
    "モカが光ってる",
    "カプチーノフラッシュ",
    "ゲーミングすぎる",
    "羊モカ尊い",
    "ラテアートが動いた"
  ];

  var DANMAKU_CAT = {
    kijitora: [
      "ジルきた",
      "ジルだ",
      "グレーの子猫ジル",
      "ジルかわいすぎ",
      "ジルのひげ",
      "ジルがこっち見た",
      "ジルの肉球",
      "子猫ジル尊い",
      "ジルに会えた",
      "ジル今日も小さい",
      "ジルのしっぽ",
      "ジルがまばたきした",
      "ジル推せる",
      "ジル一生推す",
      "ジル様",
      "ジルきたぁぁ",
      "グレーのもふ",
      "ジルの耳ぴこ",
      "ジルがすり寄った",
      "ジル今日の担当",
      "ジルに決めた",
      "ジルの目がきれい",
      "ジル、がんばれ",
      "ジルありがとう",
      "ジルのあくび",
      "ジルが伸びした",
      "ジルの足音",
      "ジルと目が合った",
      "ジル、今日もかわいい",
      "ジルの小さな手",
      "ジルが箱座り",
      "ジルのお腹",
      "ジル、こっちおいで",
      "ジルの寝癖",
      "ジルが首をかしげた",
      "ジル、今日もよろしく",
      "ジルのくしゃみ",
      "ジルがしっぽ巻いた",
      "ジル、待ってた",
      "ジルのにゃー"
    ],
    kuro: [
      "シルバきた",
      "シルバだ",
      "シルバの銀の胸毛",
      "シルバの背中の羽",
      "シルバに羽がある",
      "シルバの翼",
      "シルバかわいすぎ",
      "シルバ推せる",
      "シルバ一生推す",
      "シルバ様",
      "シルバきたぁぁ",
      "シルバの銀色",
      "シルバがこっち見た",
      "シルバの肉球",
      "シルバ今日の担当",
      "シルバに決めた",
      "シルバの目がきれい",
      "シルバ、がんばれ",
      "シルバありがとう",
      "シルバのひげ",
      "シルバがまばたきした",
      "シルバのしっぽ",
      "シルバが羽をたたんだ",
      "シルバの羽、見えた",
      "シルバ尊い",
      "シルバに会えた",
      "シルバの胸、銀色",
      "シルバがすり寄った",
      "シルバ、今日もかわいい",
      "シルバの小さな手",
      "シルバが箱座り",
      "シルバのお腹",
      "シルバ、こっちおいで",
      "シルバが首をかしげた",
      "シルバ、今日もよろしく",
      "シルバのあくび",
      "シルバが伸びした",
      "シルバと目が合った",
      "シルバ、待ってた",
      "シルバのにゃー"
    ],
    hachiware: [
      "ハチきた",
      "ハチだ",
      "ハチのタキシード",
      "ハチワレのハチ",
      "ハチかわいすぎ",
      "ハチ推せる",
      "ハチ一生推す",
      "ハチ様",
      "ハチきたぁぁ",
      "ハチの白い胸",
      "ハチがこっち見た",
      "ハチの肉球",
      "ハチ今日の担当",
      "ハチに決めた",
      "ハチの目がきれい",
      "ハチ、がんばれ",
      "ハチありがとう",
      "ハチのひげ",
      "ハチがまばたきした",
      "ハチのしっぽ",
      "ハチ尊い",
      "ハチに会えた",
      "ハチの八割れ模様",
      "ハチがすり寄った",
      "ハチ、今日もかわいい",
      "ハチの小さな手",
      "ハチが箱座り",
      "ハチのお腹",
      "ハチ、こっちおいで",
      "ハチが首をかしげた",
      "ハチ、今日もよろしく",
      "ハチのあくび",
      "ハチが伸びした",
      "ハチと目が合った",
      "ハチ、待ってた",
      "ハチのにゃー",
      "タキシードハチ",
      "ハチの正装",
      "ハチ、きちんとしてる",
      "ハチの白いお顔"
    ],
    mocha: [
      "モカきた",
      "モカだ",
      "モカちゃん",
      "茶白のモカ",
      "カフェラテ色",
      "コーヒー系猫",
      "モカかわいすぎ",
      "モカ推せる",
      "モカ一生推す",
      "モカ様",
      "モカきたぁぁ",
      "モカがこっち見た",
      "モカの肉球",
      "モカ今日の担当",
      "モカに決めた",
      "モカの目がきれい",
      "黄緑の目",
      "カラフルな首輪",
      "モカ、がんばれ",
      "モカありがとう",
      "モカのひげ",
      "モカがまばたきした",
      "モカのしっぽ",
      "モカ尊い",
      "モカに会えた",
      "茶白かわいい",
      "モカがすり寄った",
      "モカ、今日もかわいい",
      "モカの小さな手",
      "モカが箱座り",
      "モカのお腹",
      "モカ、こっちおいで",
      "モカが首をかしげた",
      "モカ、今日もよろしく",
      "モカのあくび",
      "モカが伸びした",
      "モカと目が合った",
      "モカ、待ってた",
      "モカのにゃー",
      "ラテアートみたい",
      "モカの首輪がきれい"
    ],
    mashu: [
      "マッシュきた",
      "マッシュだ",
      "ワイルドマッシュ",
      "マッシュがっしり",
      "マッシュの白い毛",
      "マッシュかわいすぎ",
      "マッシュ推せる",
      "マッシュ一生推す",
      "マッシュ様",
      "マッシュきたぁぁ",
      "マッシュがこっち見た",
      "マッシュの肉球",
      "マッシュ今日の担当",
      "マッシュに決めた",
      "マッシュの目がきれい",
      "マッシュ、がんばれ",
      "マッシュありがとう",
      "マッシュのひげ",
      "マッシュがまばたきした",
      "マッシュのしっぽ",
      "マッシュ尊い",
      "マッシュに会えた",
      "マッシュ、たくましい",
      "マッシュがすり寄った",
      "マッシュ、今日もかわいい",
      "マッシュの大きな手",
      "マッシュが箱座り",
      "マッシュのお腹",
      "マッシュ、こっちおいで",
      "マッシュが首をかしげた",
      "マッシュ、今日もよろしく",
      "マッシュのあくび",
      "マッシュが伸びした",
      "マッシュと目が合った",
      "マッシュ、待ってた",
      "マッシュのにゃー",
      "白いワイルド",
      "マッシュの迫力",
      "マッシュ、頼れる",
      "マッシュのふみふみ"
    ],
    chiffon: [
      "シフォンきた",
      "シフォンだ",
      "白い女の子シフォン",
      "シフォンの白い毛",
      "シフォンの琥珀の目",
      "シフォンかわいすぎ",
      "シフォン推せる",
      "シフォン一生推す",
      "シフォン様",
      "シフォンきたぁぁ",
      "シフォンがこっち見た",
      "シフォンの肉球",
      "シフォン今日の担当",
      "シフォンに決めた",
      "シフォンの目がきれい",
      "シフォン、がんばれ",
      "シフォンありがとう",
      "シフォンのひげ",
      "シフォンがまばたきした",
      "シフォンのしっぽ",
      "シフォン尊い",
      "シフォンに会えた",
      "真っ白シフォン",
      "シフォンがすり寄った",
      "シフォン、今日もかわいい",
      "シフォンの小さな手",
      "シフォンが箱座り",
      "シフォンのお腹",
      "シフォン、こっちおいで",
      "シフォンが首をかしげた",
      "シフォン、今日もよろしく",
      "シフォンのあくび",
      "シフォンが伸びした",
      "シフォンと目が合った",
      "シフォン、待ってた",
      "シフォンのにゃー",
      "白いシフォン",
      "シフォンのお嬢様感",
      "シフォン、ふわふわ",
      "シフォンのまつげ"
    ],
    niji: [
      "ニジきた",
      "ニジだ",
      "オッドアイのニジ",
      "ニジの左右の目",
      "ニジの子猫感",
      "ニジかわいすぎ",
      "ニジ推せる",
      "ニジ一生推す",
      "ニジ様",
      "ニジきたぁぁ",
      "ニジがこっち見た",
      "ニジの肉球",
      "ニジ今日の担当",
      "ニジに決めた",
      "ニジの目がきれい",
      "ニジ、がんばれ",
      "ニジありがとう",
      "ニジのひげ",
      "ニジがまばたきした",
      "ニジのしっぽ",
      "ニジ尊い",
      "ニジに会えた",
      "白い子猫ニジ",
      "ニジがすり寄った",
      "ニジ、今日もかわいい",
      "ニジの小さな手",
      "ニジが箱座り",
      "ニジのお腹",
      "ニジ、こっちおいで",
      "ニジが首をかしげた",
      "ニジ、今日もよろしく",
      "ニジのあくび",
      "ニジが伸びした",
      "ニジと目が合った",
      "ニジ、待ってた",
      "ニジのにゃー",
      "ニジのオッドアイ",
      "ニジ、ちょっと不思議",
      "ニジの目、左右で違う",
      "ニジ、まだ小さい"
    ]
  };

  var DANMAKU_222 = ["2222222", "22222222222", "222", "ﾆｬﾝﾆｬﾝ2222", "にゃんにゃん222", "222222"];
  var DANMAKU_777 = ["77777777", "7777777777777", "777", "スリーセブンきた", "77777"];
  var DANMAKU_888 = ["88888888888", "88888888", "888", "8888888"];

  function readDebug() {
    var params = new URLSearchParams(window.location.search);
    var rank = params.get("rank") || "";
    var catKey = params.get("cat") || "";
    var catId = CAT_ALIASES[catKey] || "";
    var variant = parseInt(params.get("v") || "", 10);
    var testRank = params.get("testRank") || "";
    var testCat = CAT_ALIASES[params.get("testCat") || ""] || "";
    var testVariant = parseInt(params.get("testV") || "", 10);
    if (RANK_NAMES.indexOf(testRank) === -1) testRank = "";
    if (!testVariant || testVariant < 1) testVariant = 0;
    var tenjoRaw = params.get("tenjo");
    var tenjo = tenjoRaw == null || tenjoRaw === "" ? null : parseInt(tenjoRaw, 10);
    if (RANK_NAMES.indexOf(rank) === -1) rank = "";
    if (!variant || variant < 1) variant = 0;
    if (tenjo == null || isNaN(tenjo) || tenjo < 0) tenjo = null;
    else tenjo = Math.min(tenjo, 9999);
    var skipPack = params.get("skippack") === "1";
    return { rank: rank, catId: catId, variant: variant, tenjo: tenjo, testRank: testRank, testCat: testCat, testVariant: testVariant, skipPack: skipPack, active: Boolean(rank || catId) };
  }

  function pityCount() {
    return pitySession != null ? pitySession : pityStored;
  }

  function pityRemaining() {
    var mod = pityCount() % PITY_EVERY;
    return mod === 0 ? PITY_EVERY : PITY_EVERY - mod;
  }

  function nextIsPity() {
    return pityCount() % PITY_EVERY === PITY_EVERY - 1;
  }

  function savePity(value) {
    pityStored = Math.max(0, value | 0);
    try {
      window.localStorage.setItem(PITY_KEY, String(pityStored));
    } catch (err) {}
  }

  function updatePityUi() {
    var label = document.getElementById("pity-label");
    var fill = document.getElementById("pity-fill");
    var readyBanner = document.getElementById("pity-ready");
    var left = pityRemaining();
    var progress = ((PITY_EVERY - left) / PITY_EVERY) * 100;
    if (label) label.textContent = "天井まであと " + left + " 回";
    if (fill) fill.style.width = progress + "%";
    var waiting = nextIsPity() && !drawPanel.hidden && !drawing && !debug.rank;
    if (readyBanner) readyBanner.hidden = !waiting;
    document.body.classList.toggle("is-tenjo-ready", waiting);
  }

  function clearYokokuTimers() {
    yokokuTimers.forEach(function (id) {
      window.clearTimeout(id);
    });
    yokokuTimers = [];
  }

  function yokokuLater(fn, ms) {
    yokokuTimers.push(window.setTimeout(fn, ms));
  }

  function spawnYokokuComments() {
    if (!danmakuEl || reduceMotion) return;
    ["天井きたぁ", "録画準備しろ", "次は確定", "画面録画スタンバイ"].forEach(function (text, index) {
      yokokuLater(function () {
        var el = document.createElement("span");
        el.className = "danmaku-item is-gold";
        el.textContent = text;
        el.style.top = 14 + index * 12 + "%";
        el.style.animationDuration = "2.4s";
        danmakuEl.appendChild(el);
        yokokuLater(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 2400);
      }, index * 220);
    });
  }

  function playYokokuSfx() {
    unlockAudio();
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    tone("sawtooth", 220, now, 0.18, 0.08, 440);
    tone("square", 330, now + 0.16, 0.16, 0.07, 660);
    tone("sine", 880, now + 0.32, 0.28, 0.1, 1320);
    tone("triangle", 523, now + 0.5, 0.4, 0.08, 784);
  }

  function playYokoku() {
    var box = document.getElementById("tenjo-yokoku");
    if (!box || drawPanel.hidden || !nextIsPity()) return;
    clearYokokuTimers();
    yokokuShown = true;
    box.hidden = false;
    box.classList.remove("is-confirm");
    document.body.classList.add("is-tenjo-yokoku");
    playYokokuSfx();
    spawnYokokuComments();
    yokokuLater(function () {
      box.classList.add("is-confirm");
    }, reduceMotion ? 200 : 900);
    yokokuLater(function () {
      box.hidden = true;
      document.body.classList.remove("is-tenjo-yokoku");
    }, reduceMotion ? 1400 : 3200);
  }

  function maybePlayYokoku() {
    updatePityUi();
    if (!debug.rank && !drawing && nextIsPity() && !drawPanel.hidden && !yokokuShown) playYokoku();
  }

  function showTenjoStamp() {
    var stamp = document.getElementById("tenjo-stamp");
    if (!stamp) return;
    stamp.hidden = false;
    stamp.classList.remove("is-on");
    void stamp.offsetWidth;
    stamp.classList.add("is-on");
    window.setTimeout(function () {
      stamp.hidden = true;
      stamp.classList.remove("is-on");
    }, 1100);
  }

  function pickPityRank() {
    var roll = randomInt(100);
    if (roll < 50) return findRank("超大吉");
    if (roll < 65) return findRank("極大吉");
    return findRank("大凶");
  }

  function noteRealDraw() {
    if (debug.rank) return false;
    var guaranteed = nextIsPity();
    var next = pityCount() + 1;
    if (pitySession != null) pitySession = next;
    savePity(Math.max(pityStored, next));
    yokokuShown = false;
    updatePityUi();
    return guaranteed;
  }

  function randomInt(max) {
    if (max <= 0) return 0;
    if (window.crypto && window.crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function pickWeighted(list) {
    var total = 0;
    var i;
    for (i = 0; i < list.length; i += 1) total += list[i].weight;
    var n = randomInt(total);
    for (i = 0; i < list.length; i += 1) {
      n -= list[i].weight;
      if (n < 0) return list[i];
    }
    return list[list.length - 1];
  }

  function remember(list, value, limit) {
    list.push(value);
    if (list.length > limit) list.shift();
  }

  function pickFresh(list, recentList, limit) {
    var pool = list.filter(function (item) {
      return recentList.indexOf(item) === -1;
    });
    if (!pool.length) pool = list.slice();
    var choice = pool[randomInt(pool.length)];
    remember(recentList, choice, limit);
    return choice;
  }

  function catPoses(cat) {
    if (cat && Array.isArray(cat.poses)) {
      return cat.poses.filter(function (src) {
        return typeof src === "string" && src;
      });
    }
    return [];
  }

  function validSpecial(entry) {
    if (!entry || typeof entry.src !== "string" || typeof entry.title !== "string") return null;
    if (entry.src.indexOf("special/") !== 0 || entry.src.indexOf("..") !== -1) return null;
    return entry;
  }

  function specialVariants(cat, rankName) {
    var key =
      rankName === "超大吉"
        ? "chodaikichi"
        : rankName === "極大吉"
          ? "gokudaikichi"
          : rankName === "大凶"
            ? "daikyo"
            : "";
    var raw = key && cat && cat.special ? cat.special[key] : null;
    var list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    return list.map(validSpecial).filter(Boolean);
  }

  function specialEntry(cat, rankName, variant) {
    var list = specialVariants(cat, rankName);
    var index = Number(variant);
    if (!list.length) return null;
    if (index >= 1 && index <= list.length) return list[index - 1];
    return list[randomInt(list.length)];
  }

  function homePose(cat) {
    var poses = catPoses(cat);
    return poses.length ? poses[0] : "";
  }

  function pickPose(cat) {
    var poses = catPoses(cat);
    if (!poses.length) return "";
    if (!recent.poses[cat.id]) recent.poses[cat.id] = [];
    return pickFresh(poses, recent.poses[cat.id], Math.max(1, poses.length - 1));
  }

  function findRank(name) {
    var i;
    for (i = 0; i < fortunes.ranks.length; i += 1) {
      if (fortunes.ranks[i].name === name) return fortunes.ranks[i];
    }
    return null;
  }

  function findCat(id) {
    var i;
    for (i = 0; i < cats.length; i += 1) {
      if (cats[i].id === id) return cats[i];
    }
    return null;
  }

  function formatDate(date) {
    var week = ["日", "月", "火", "水", "木", "金", "土"];
    return (
      date.getFullYear() +
      "年" +
      (date.getMonth() + 1) +
      "月" +
      date.getDate() +
      "日（" +
      week[date.getDay()] +
      "）"
    );
  }

  function playMeow() {
    unlockAudio();
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    tone("sine", 680, now, 0.09, 0.07, 920);
    tone("triangle", 520, now + 0.07, 0.12, 0.05, 340);
  }

  function hideCatBubble() {
    if (!catRing) return;
    var bubble = catRing.querySelector(".cat-bubble");
    if (bubble) bubble.remove();
  }

  function showCatBubble(button, cat) {
    hideCatBubble();
    var bubble = document.createElement("p");
    bubble.className = "cat-bubble";
    bubble.textContent = cat.name + "「" + (CAT_INTRO[cat.id] || "よろしくにゃ") + "」";
    button.appendChild(bubble);
    if (catBubbleTimer) window.clearTimeout(catBubbleTimer);
    catBubbleTimer = window.setTimeout(hideCatBubble, 2200);
  }

  function catsReact(kind) {
    if (!catRing) return;
    catRing.classList.remove("is-look", "is-cheer");
    if (kind === "step" || kind === "cheer") {
      void catRing.offsetWidth;
      catRing.classList.add(kind === "cheer" ? "is-cheer" : "is-look");
      window.setTimeout(function () {
        catRing.classList.remove("is-look", "is-cheer");
      }, kind === "cheer" ? 1400 : 700);
    }
  }

  function scheduleCatIdle() {
    if (catIdleTimer) window.clearTimeout(catIdleTimer);
    if (!catRing || reduceMotion) return;
    catIdleTimer = window.setTimeout(function () {
      var buttons = catRing.querySelectorAll(".home-cat");
      if (buttons.length) {
        var pick = buttons[randomInt(buttons.length)];
        var trick = randomInt(3) === 0 ? "is-hop" : randomInt(2) === 0 ? "is-blink" : "is-flick";
        pick.classList.remove("is-hop", "is-blink", "is-flick");
        void pick.offsetWidth;
        pick.classList.add(trick);
        window.setTimeout(function () {
          pick.classList.remove(trick);
        }, 520);
      }
      scheduleCatIdle();
    }, 1600 + randomInt(1800));
  }

  function renderKittenRow() {
    if (!catRing) return;
    catRing.replaceChildren();
    CAT_RING_ORDER.forEach(function (id, index) {
      var cat = null;
      cats.forEach(function (item) {
        if (item.id === id) cat = item;
      });
      if (!cat) return;
      var button = document.createElement("button");
      var img = document.createElement("img");
      button.type = "button";
      button.className = "home-cat";
      button.style.setProperty("--i", String(index));
      button.setAttribute("aria-label", cat.name);
      img.src = homePose(cat);
      img.alt = "";
      img.width = 64;
      img.height = 64;
      button.appendChild(img);
      button.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
      });
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        playMeow();
        showCatBubble(button, cat);
      });
      catRing.appendChild(button);
    });
    scheduleCatIdle();
  }

  function setDrawing(on) {
    drawing = on;
    drawBtn.disabled = on || !ready;
    againBtn.disabled = on || !ready;
    document.body.classList.toggle("is-drawing", on);
    if (gachaLever) gachaLever.disabled = on || !ready;
    if (!on) drawHint.textContent = "手を下ろしてね！";
    else if (!document.body.classList.contains("is-reveal") && gachaPhase !== "egg" && gachaPhase !== "crack") {
      drawHint.textContent = "手が動いています…";
    }
  }

  function rankLabel(fortune) {
    return fortune.rank === "大凶" ? "大凶（シークレット）" : fortune.rank;
  }

  function rarityStars(rank) {
    if (rank === "極大吉" || rank === "大凶") return "★★★★★";
    if (rank === "超大吉") return "★★★★";
    if (rank === "大吉") return "★★★";
    if (rank === "中吉" || rank === "吉") return "★★";
    return "★";
  }

  function renderFortune(fortune) {
    slip.setAttribute("data-theme", fortune.theme);
    slip.setAttribute("data-rank", fortune.rank);
    slip.classList.remove("is-gacha-gold", "is-gacha-rainbow", "is-gacha-purple", "is-gacha-secret", "is-special", "is-holo", "is-ghost-secret", "is-fullart");
    slip.classList.add("is-holo");
    if (fortune.theme === "gold") slip.classList.add("is-gacha-gold");
    if (fortune.theme === "rainbow") slip.classList.add("is-gacha-rainbow");
    if (fortune.theme === "purple") slip.classList.add("is-gacha-purple");
    if (fortune.theme === "secret") slip.classList.add("is-gacha-secret");
    if (fortune.special) slip.classList.add("is-special", "is-fullart");
    rankEl.textContent = fortune.rank;
    if (starsEl) starsEl.textContent = rarityStars(fortune.rank);
    themeEl.textContent = fortune.colorName + "の運勢";
    verseEl.textContent = fortune.verse;
    colorEl.textContent = fortune.color;
    itemEl.textContent = fortune.item;
    nameEl.textContent = fortune.cat.name;
    photoEl.classList.add("is-illustration");
    dateEl.textContent = fortune.dateLabel;
    dateEl.dateTime = fortune.dateIso;
    if (fortune.special) {
      giverRow.hidden = true;
      photoEl.removeAttribute("src");
      photoEl.alt = "";
      specialArt.hidden = false;
      specialPhoto.src = fortune.special.src;
      specialPhoto.alt = fortune.special.title;
      specialTitle.textContent = fortune.special.title;
      specialName.textContent = fortune.cat.name;
      if (secretBadge) secretBadge.hidden = fortune.rank !== "大凶";
      slip.classList.toggle("is-ghost-secret", fortune.rank === "大凶" && fortune.variant === 3);
    } else {
      giverRow.hidden = false;
      photoEl.src = fortune.pose;
      photoEl.alt = fortune.cat.name;
      specialArt.hidden = true;
      specialPhoto.removeAttribute("src");
      specialPhoto.alt = "";
      specialTitle.textContent = "";
      specialName.textContent = "";
      if (secretBadge) secretBadge.hidden = true;
      slip.classList.remove("is-ghost-secret");
    }
    linesEl.replaceChildren();
    fortune.lines.forEach(function (line) {
      var row = document.createElement("div");
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      var icon = document.createElement("span");
      icon.className = "line-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = LINE_ICONS[line.category] || "・";
      dt.appendChild(icon);
      dt.appendChild(document.createTextNode(line.category));
      dd.textContent = line.text;
      row.appendChild(dt);
      row.appendChild(dd);
      linesEl.appendChild(row);
    });
  }

  function drawFortune(pity) {
    var forcedRank = debug.rank || debug.testRank;
    var rank = (forcedRank && findRank(forcedRank)) || (pity ? pickPityRank() : pickWeighted(fortunes.ranks));
    var forcedCat = debug.catId || debug.testCat;
    var cat = forcedCat && !pity ? findCat(forcedCat) : null;
    if (!cat) {
      var catPool = pity
        ? cats.slice()
        : cats.filter(function (item) {
            return recent.cats.indexOf(item.id) === -1;
          });
      if (!catPool.length) catPool = cats.slice();
      cat = catPool[randomInt(catPool.length)];
      remember(recent.cats, cat.id, Math.max(1, cats.length - 1));
    }

    if (!recent.lines[rank.name]) recent.lines[rank.name] = {};
    var lines = fortunes.categories.map(function (category) {
      if (!recent.lines[rank.name][category]) recent.lines[rank.name][category] = [];
      return {
        category: category,
        text: pickFresh(rank.lines[category], recent.lines[rank.name][category], 4)
      };
    });

    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    var special = specialEntry(cat, rank.name, debug.variant || debug.testVariant);
    var variant = 0;
    if (special) {
      specialVariants(cat, rank.name).forEach(function (entry, index) {
        if (entry.src === special.src) variant = index + 1;
      });
    }

    return {
      rank: rank.name,
      theme: rank.name === "大凶" ? "secret" : rank.theme,
      colorName: rank.colorName,
      verse: pickFresh(rank.verses, recent.verses, 8),
      cat: cat,
      pose: pickPose(cat),
      special: special,
      variant: variant,
      pity: Boolean(pity),
      lines: lines,
      color: pickFresh(fortunes.colors, recent.colors, 6),
      item: pickFresh(fortunes.items, recent.items, 8),
      dateLabel: formatDate(now),
      dateIso: now.getFullYear() + "-" + month + "-" + day
    };
  }

  function clearRevealTimers() {
    revealTimers.forEach(function (id) {
      window.clearTimeout(id);
    });
    revealTimers = [];
  }

  function later(fn, ms) {
    revealTimers.push(window.setTimeout(fn, ms));
  }

  function stopParticles() {
    if (particleFrame) window.cancelAnimationFrame(particleFrame);
    particleFrame = 0;
    particles = [];
    if (revealCanvas) {
      var ctx = revealCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, revealCanvas.width, revealCanvas.height);
    }
  }

  function drawStar(ctx, r) {
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.6);
    ctx.lineTo(r * 0.45, -r * 0.45);
    ctx.lineTo(r * 1.6, 0);
    ctx.lineTo(r * 0.45, r * 0.45);
    ctx.lineTo(0, r * 1.6);
    ctx.lineTo(-r * 0.45, r * 0.45);
    ctx.lineTo(-r * 1.6, 0);
    ctx.lineTo(-r * 0.45, -r * 0.45);
    ctx.closePath();
    ctx.fill();
  }

  function startParticles(kind) {
    stopParticles();
    if (!revealCanvas || reduceMotion) return;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var width = window.innerWidth;
    var height = window.innerHeight;
    revealCanvas.width = Math.floor(width * ratio);
    revealCanvas.height = Math.floor(height * ratio);
    revealCanvas.style.width = width + "px";
    revealCanvas.style.height = height + "px";
    var ctx = revealCanvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var colors =
      kind === "rainbow"
        ? ["#ff6b9d", "#ffd166", "#7ddea0", "#6ec6ff", "#c9a0ff", "#ffffff"]
        : kind === "secret"
          ? ["#ffffff", "#f4f1ea", "#d9dee8", "#c5ccd8", "#eef3ff", "#f7fbff"]
          : ["#ffe08a", "#fff6d2", "#f0c14a", "#ffffff", "#e0b03a"];
    var count = kind === "rainbow" ? 64 : kind === "secret" ? 48 : 42;
    var i;
    var cx = width / 2;
    var cy = height * 0.42;
    particles = [];
    for (i = 0; i < count; i += 1) {
      var depth = 0.45 + Math.random() * 1.1;
      var angle = Math.random() * Math.PI * 2;
      var speed = (1.6 + Math.random() * 4.2) * depth;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: (1.4 + Math.random() * 3.4) * depth,
        depth: depth,
        rot: Math.random() * Math.PI,
        vr: -0.12 + Math.random() * 0.24,
        color: colors[i % colors.length],
        star: kind === "secret" ? i % 4 === 0 : i % 3 === 0,
        feather: kind === "secret" && i % 3 !== 0,
        life: 1
      });
    }
    function tick() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(function (p) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045 * p.depth;
        p.vx *= 0.992;
        p.rot += p.vr;
        p.life -= 0.004;
        if (p.life <= 0 || p.y > height + 20) {
          p.x = Math.random() * width;
          p.y = -12;
          p.vx = -0.6 + Math.random() * 1.2;
          p.vy = 1.1 + Math.random() * 2.2;
          p.life = 1;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0.25, Math.min(1, p.depth * 0.75));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.depth < 0.7) ctx.filter = "blur(1.2px)";
        if (p.feather) {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 0.55, p.r * 1.7, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.star) drawStar(ctx, p.r);
        else ctx.fillRect(-p.r, -p.r * 0.42, p.r * 2, p.r * 0.84);
        ctx.restore();
      });
      particleFrame = window.requestAnimationFrame(tick);
    }
    particleFrame = window.requestAnimationFrame(tick);
  }

  function stopCardBits() {
    if (cardFrame) window.cancelAnimationFrame(cardFrame);
    cardFrame = 0;
    cardBits = [];
    if (cardCanvas) {
      var ctx = cardCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, cardCanvas.width, cardCanvas.height);
    }
  }

  function startCardBits(kind) {
    stopCardBits();
    if (!cardCanvas || reduceMotion || !resultStage) return;
    var rect = resultStage.getBoundingClientRect();
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var width = Math.max(1, Math.floor(rect.width));
    var height = Math.max(1, Math.floor(rect.height));
    cardCanvas.width = Math.floor(width * ratio);
    cardCanvas.height = Math.floor(height * ratio);
    cardCanvas.style.width = width + "px";
    cardCanvas.style.height = height + "px";
    var ctx = cardCanvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var colors =
      kind === "rainbow"
        ? ["#ff6b9d", "#ffd166", "#7ddea0", "#6ec6ff", "#c9a0ff", "#ffffff"]
        : kind === "secret"
          ? ["#ffffff", "#e7edf6", "#cfd6e2", "#f7fbff"]
          : ["#ffe08a", "#fff6d2", "#f0c14a", "#ffffff"];
    var count = kind === "rainbow" ? 28 : kind === "secret" ? 22 : 18;
    var i;
    cardBits = [];
    for (i = 0; i < count; i += 1) {
      cardBits.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random() * 0.04,
        color: colors[i % colors.length]
      });
    }
    function tick() {
      ctx.clearRect(0, 0, width, height);
      cardBits.forEach(function (bit) {
        bit.phase += bit.speed;
        var glow = 0.25 + (Math.sin(bit.phase) + 1) * 0.35;
        ctx.save();
        ctx.globalAlpha = glow;
        ctx.translate(bit.x, bit.y + Math.sin(bit.phase) * 4);
        ctx.fillStyle = bit.color;
        drawStar(ctx, bit.r);
        ctx.restore();
      });
      cardFrame = window.requestAnimationFrame(tick);
    }
    cardFrame = window.requestAnimationFrame(tick);
  }

  function mentionsRank(text) {
    var value = String(text || "");
    var i;
    if (value.indexOf("SECRET") !== -1 || value.indexOf("シークレット") !== -1) return true;
    for (i = 0; i < RANK_NAMES.length; i += 1) {
      if (value.indexOf(RANK_NAMES[i]) !== -1) return true;
    }
    return false;
  }

  function danmakuPool() {
    var catPool = DANMAKU_CAT[danmakuCatId] || [];
    var pool;
    if (danmakuScene === "saki") pool = DANMAKU_SAKI;
    else if (danmakuScene === "egg") pool = DANMAKU_EGG[danmakuRank] || DANMAKU_MID;
    else if (danmakuRank === "極大吉") pool = DANMAKU_GOKU;
    else if (danmakuRank === "超大吉") pool = DANMAKU_CHO;
    else if (danmakuRank === "大吉") pool = DANMAKU_DAI;
    else if (danmakuRank === "中吉" || danmakuRank === "吉" || danmakuRank === "小吉") pool = DANMAKU_MID;
    else if (danmakuRank === "凶") pool = DANMAKU_KYO;
    else if (danmakuRank === "大凶") pool = danmakuMode === "secret" ? DANMAKU_SECRET : DANMAKU_DAIKYO;
    else pool = [];
    if (danmakuCatId === "mocha" && danmakuRank === "大凶" && danmakuMode === "secret") {
      catPool = catPool.concat(DANMAKU_MOCHA_SECRET);
    }
    if (danmakuRank === "大凶" && danmakuMode === "secret" && danmakuVariant === 3) {
      pool = pool.concat(DANMAKU_GHOST);
    }
    pool = catPool.length ? pool.concat(catPool) : pool;
    if (danmakuScene !== "result") {
      pool = pool.filter(function (text) { return !mentionsRank(text); });
    }
    return pool;
  }

  function pickDanmakuText(pool) {
    var roll = randomInt(100);
    var rare = danmakuRank === "極大吉" || danmakuRank === "超大吉";
    var secret = danmakuRank === "大凶" && danmakuMode === "secret";
    var hype = danmakuScene === "saki" || danmakuScene === "egg" && (rare || danmakuRank === "大凶");
    var choice = "";
    var attempt;
    if ((rare || hype) && roll < 16) choice = DANMAKU_777[randomInt(DANMAKU_777.length)];
    else if ((rare || secret || hype || danmakuRank === "大吉") && roll < 32) choice = DANMAKU_222[randomInt(DANMAKU_222.length)];
    else if ((rare || secret || danmakuScene === "saki") && roll < 44) choice = DANMAKU_888[randomInt(DANMAKU_888.length)];
    else if (danmakuCatId && DANMAKU_CAT[danmakuCatId] && roll < 58) {
      choice = DANMAKU_CAT[danmakuCatId][randomInt(DANMAKU_CAT[danmakuCatId].length)];
    } else choice = pool[randomInt(pool.length)];
    for (attempt = 0; attempt < 8 && danmakuLiveTexts[choice]; attempt += 1) {
      choice = pool[randomInt(pool.length)];
    }
    return choice;
  }

  function danmakuCap() {
    var narrow = window.innerWidth < 420;
    if (danmakuScene === "saki") return narrow ? 14 : 18;
    if (danmakuScene === "egg") return narrow ? 10 : 14;
    if (danmakuRank === "極大吉") return narrow ? 40 : 52;
    if (danmakuRank === "超大吉") return narrow ? 16 : 22;
    if (danmakuRank === "大吉") return 10;
    if (danmakuRank === "大凶") return danmakuMode === "secret" ? (narrow ? 16 : 22) : 8;
    if (danmakuRank === "凶") return 8;
    if (danmakuRank === "中吉" || danmakuRank === "吉" || danmakuRank === "小吉") return 7;
    return 0;
  }

  function clearDanmaku() {
    if (danmakuTimer) window.clearTimeout(danmakuTimer);
    danmakuTimer = 0;
    danmakuStopAt = 0;
    danmakuLive = 0;
    danmakuPeak = false;
    danmakuMode = "";
    danmakuRank = "";
    danmakuScene = "";
    danmakuCatId = "";
    danmakuLiveTexts = {};
    if (danmakuEl) danmakuEl.replaceChildren();
  }

  function spawnDanmaku() {
    if (!danmakuEl || reduceMotion || !danmakuRank) return;
    var pool = danmakuPool();
    if (!pool.length) return;
    var cap = danmakuCap();
    if (danmakuLive >= cap) return;
    var text = pickDanmakuText(pool).replace("{name}", danmakuName);
    if (!text || danmakuLiveTexts[text]) return;
    var item = document.createElement("span");
    var hype = danmakuRank === "極大吉" || danmakuScene === "saki" || (danmakuRank === "大凶" && danmakuMode === "secret");
    var big = hype ? randomInt(6) === 0 : randomInt(11) === 0;
    var lanes = big ? 1 : hype ? 10 : danmakuRank === "超大吉" ? 8 : 6;
    var lane = big ? 0 : randomInt(lanes);
    var top = big ? 36 + randomInt(18) : 6 + lane * (78 / lanes) + randomInt(4);
    var duration = big ? 3.6 + Math.random() * 1.1 : 2.2 + Math.random() * 1.8;
    var size = big ? 1.45 + Math.random() * 0.55 : 0.78 + Math.random() * 0.5;
    item.className = "danmaku-item";
    if (danmakuRank === "超大吉" && randomInt(3) === 0) item.classList.add("is-gold");
    if (danmakuRank === "極大吉" && randomInt(3) !== 0) item.classList.add("is-rainbow");
    if (danmakuRank === "大凶" && danmakuMode === "secret" && randomInt(3) !== 0) item.classList.add("is-silver");
    if ((danmakuRank === "大凶" && danmakuMode !== "secret") || danmakuRank === "凶") item.classList.add("is-gloom");
    if (danmakuScene === "egg" && danmakuRank === "大吉") item.classList.add("is-purple");
    if (danmakuScene === "egg" && danmakuRank === "中吉") item.classList.add("is-red");
    if (danmakuScene === "egg" && danmakuRank === "吉") item.classList.add("is-green");
    if (danmakuScene === "egg" && danmakuRank === "小吉") item.classList.add("is-yellow");
    if (danmakuScene === "egg" && danmakuRank === "凶") item.classList.add("is-blue");
    if (danmakuScene === "saki" && randomInt(2) === 0) item.classList.add("is-pink");
    if (big) item.classList.add("is-big");
    item.textContent = text;
    item.style.top = top + "%";
    item.style.fontSize = size + "rem";
    item.style.animationDuration = duration + "s";
    danmakuLiveTexts[text] = (danmakuLiveTexts[text] || 0) + 1;
    item.addEventListener("animationend", function () {
      if (item.parentNode) item.parentNode.removeChild(item);
      danmakuLive = Math.max(0, danmakuLive - 1);
      danmakuLiveTexts[text] = Math.max(0, (danmakuLiveTexts[text] || 1) - 1);
      if (!danmakuLiveTexts[text]) delete danmakuLiveTexts[text];
    });
    danmakuEl.appendChild(item);
    danmakuLive += 1;
    playDanmakuPop();
  }

  function danmakuDelay() {
    if (danmakuScene === "saki") return 70;
    if (danmakuScene === "egg") return 140;
    if (danmakuRank === "極大吉") return danmakuPeak ? 36 : 120;
    if (danmakuRank === "超大吉") return 95;
    if (danmakuRank === "大凶") return danmakuMode === "secret" ? 95 : 220;
    if (danmakuRank === "大吉") return 260;
    if (danmakuRank === "凶") return 340;
    return 380;
  }

  function pumpDanmaku() {
    if (!danmakuRank || reduceMotion) return;
    if (Date.now() > danmakuStopAt) {
      danmakuRank = "";
      return;
    }
    var burst = danmakuRank === "極大吉" && danmakuPeak && danmakuScene === "result" ? 4 : danmakuScene === "saki" ? 2 : 1;
    var i;
    for (i = 0; i < burst; i += 1) spawnDanmaku();
    danmakuTimer = window.setTimeout(pumpDanmaku, danmakuDelay());
  }

  function startDanmaku(fortune, holdMs, scene, mode) {
    clearDanmaku();
    danmakuRank = fortune.rank;
    danmakuName = fortune.cat.name;
    danmakuCatId = fortune.cat.id;
    danmakuVariant = fortune.variant || 0;
    danmakuScene = scene || "result";
    danmakuPeak = fortune.rank !== "極大吉";
    danmakuMode = mode || (fortune.rank === "大凶" && danmakuScene === "result" ? "gloom" : "");
    if (reduceMotion || !danmakuPool().length) {
      danmakuRank = "";
      return;
    }
    danmakuStopAt = Date.now() + holdMs;
    pumpDanmaku();
  }

  function burstSakibareComments() {
    if (!pendingFortune || reduceMotion) return;
    startDanmaku(pendingFortune, 1500, "saki");
  }

  function stopTilt() {
    tiltOn = false;
    if (tiltFrame) window.cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    tiltX = 0;
    tiltY = 0;
    tiltTargetX = 0;
    tiltTargetY = 0;
    if (slipTilt) slipTilt.style.transform = "";
    if (slip) {
      slip.style.setProperty("--shine-x", "50%");
      slip.style.setProperty("--shine-y", "38%");
    }
  }

  function tickTilt(now) {
    if (!tiltOn || !slipTilt) return;
    var idle = Date.now() - tiltPointerAt > 900;
    if (idle) {
      tiltTargetY = Math.sin(now / 700) * 7;
      tiltTargetX = Math.cos(now / 900) * 4;
    }
    tiltX += (tiltTargetX - tiltX) * 0.12;
    tiltY += (tiltTargetY - tiltY) * 0.12;
    slipTilt.style.transform =
      "rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg)";
    if (slip) {
      slip.style.setProperty("--shine-x", (50 + tiltY * 3.1).toFixed(1) + "%");
      slip.style.setProperty("--shine-y", (40 - tiltX * 3.2).toFixed(1) + "%");
    }
    tiltFrame = window.requestAnimationFrame(tickTilt);
  }

  function startTilt() {
    stopTilt();
    if (reduceMotion || !slipTilt) return;
    tiltOn = true;
    tiltPointerAt = 0;
    tiltFrame = window.requestAnimationFrame(tickTilt);
  }

  function onPointerTilt(event) {
    if (!tiltOn || !slip) return;
    var rect = slip.getBoundingClientRect();
    var px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    var py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    tiltTargetY = px * 16;
    tiltTargetX = -py * 12;
    tiltPointerAt = Date.now();
  }

  function onOrient(event) {
    if (!tiltOn || Date.now() - tiltPointerAt < 900) return;
    if (typeof event.gamma !== "number" || typeof event.beta !== "number") return;
    tiltTargetY = Math.max(-14, Math.min(14, event.gamma * 0.45));
    tiltTargetX = Math.max(-10, Math.min(10, (event.beta - 45) * 0.18));
    tiltPointerAt = Date.now();
  }

  function askOrient() {
    var orient = window.DeviceOrientationEvent;
    if (!orient || typeof orient.requestPermission !== "function") return;
    orient.requestPermission().catch(function () {});
  }

  function clearRevealClasses() {
    document.body.classList.remove(
      "is-reveal",
      "reveal-gold",
      "reveal-rainbow",
      "reveal-purple",
      "is-dim",
      "is-glint",
      "is-cycle",
      "is-pause",
      "is-burst",
      "is-banner",
      "is-hard-shake",
      "is-shock",
      "reveal-secret",
      "reveal-ghost",
      "is-gloom",
      "is-crack",
      "is-secret-flip"
    );
    revealEl.hidden = true;
    revealBanner.textContent = "";
    stopParticles();
  }

  function showResult(fortune) {
    clearRevealTimers();
    clearRevealClasses();
    skipArmed = false;
    pendingFortune = null;
    lastFortune = fortune;
    renderFortune(fortune);
    setDrawing(false);
    drawPanel.hidden = true;
    resultPanel.hidden = false;
    resultPanel.classList.add("is-revealing");
    document.body.classList.add("is-result");
    document.body.classList.toggle("is-special-result", Boolean(fortune.special));
    document.body.classList.toggle("is-ghost-secret", fortune.rank === "大凶" && fortune.variant === 3);
    document.body.setAttribute("data-theme", fortune.theme);
    shareStatus.textContent = "";
    startTilt();
    if (fortune.special) {
      startCardBits(fortune.theme === "rainbow" ? "rainbow" : fortune.theme === "secret" ? "secret" : "gold");
      if (danmakuRank === "極大吉") danmakuPeak = false;
      danmakuStopAt = Date.now() + (fortune.rank === "極大吉" ? 4200 : fortune.rank === "大凶" ? 3200 : 2800);
    } else {
      stopCardBits();
    }
    againBtn.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    setBgmMode("full", 0.28);
    if (window.NekoZukan && typeof window.NekoZukan.record === "function") {
      window.NekoZukan.record(fortune);
    }
  }

  function showDraw() {
    resultPanel.hidden = true;
    resultPanel.classList.remove("is-revealing");
    document.body.classList.remove("is-result", "is-special-result", "is-ghost-secret");
    document.body.removeAttribute("data-theme");
    drawPanel.hidden = false;
    shareStatus.textContent = "";
    stopTilt();
    stopCardBits();
    resetGacha();
    maybePlayYokoku();
  }

  function finishReveal() {
    if (!pendingFortune) return;
    var fortune = pendingFortune;
    pendingFortune = null;
    var skipped = skippedReveal;
    skippedReveal = false;
    clearRevealTimers();
    clearDanmaku();
    revealOrPack(fortune, skipped);
  }

  function revealOrPack(fortune, skipped) {
    var skipPack = reduceMotion || debug.skipPack || !window.NekoPack;
    if (skipPack) {
      showResult(fortune);
      if (!skipped && fortune) {
        startDanmaku(
          fortune,
          fortune.rank === "極大吉" ? 1600 : fortune.rank === "超大吉" || fortune.rank === "大凶" ? 1200 : 900,
          "result",
          fortune.rank === "大凶" ? "secret" : ""
        );
      }
      return;
    }
    clearRevealClasses();
    if (revealEl) revealEl.hidden = true;
    window.NekoPack.play(fortune, function () {
      showResult(fortune);
      if (!skipped && fortune) {
        startDanmaku(
          fortune,
          fortune.rank === "極大吉" ? 1600 : fortune.rank === "超大吉" || fortune.rank === "大凶" ? 1200 : 900,
          "result",
          fortune.rank === "大凶" ? "secret" : ""
        );
      }
    });
  }

  function armSkip() {
    skipArmed = false;
    later(function () {
      skipArmed = true;
    }, 180);
  }

  function playReveal(fortune) {
    pendingFortune = fortune;
    setBgmMode("duck", 0.1);
    hideEgg();
    armSkip();
    startDanmaku(fortune, 8000, "reveal");
    if (reduceMotion) {
      later(finishReveal, 180);
      return;
    }

    if (fortune.theme === "gold") {
      document.body.classList.add("is-reveal", "reveal-gold", "is-dim", "is-hard-shake");
      revealEl.hidden = false;
      drawHint.textContent = "金の光が集まっています…";
      playFanfare("gold");
      later(function () {
        document.body.classList.add("is-burst");
        startParticles("gold");
      }, 700);
      later(finishReveal, 2800);
      return;
    }

    if (fortune.theme === "rainbow") {
      document.body.classList.add("is-reveal", "reveal-rainbow", "is-glint");
      revealEl.hidden = false;
      drawHint.textContent = "なにか、特別な気配がする…";
      playFanfare("rainbow");
      later(function () {
        document.body.classList.add("is-cycle", "is-dim");
      }, 700);
      later(function () {
        document.body.classList.add("is-pause");
        document.body.classList.remove("is-drawing", "is-cycle");
        drawHint.textContent = "……";
      }, 1700);
      later(function () {
        document.body.classList.remove("is-pause");
        document.body.classList.add("is-burst", "is-shock");
        drawHint.textContent = "虹の光がはじけた";
        startParticles("rainbow");
        danmakuPeak = true;
      }, 2500);
      later(finishReveal, 4500);
      return;
    }

    if (fortune.theme === "secret") {
      document.body.classList.add("is-reveal", "reveal-secret", "is-gloom", "is-dim");
      if (fortune.variant === 3) document.body.classList.add("reveal-ghost");
      revealEl.hidden = false;
      drawHint.textContent = fortune.variant === 3 ? "……夜風が、ひやりとする" : "……なんだか、さえない気配";
      playFanfare("gloom");
      later(function () {
        document.body.classList.remove("is-gloom");
        document.body.classList.add("is-crack", "is-burst", "is-secret-flip", "is-shock");
        revealBanner.textContent = "";
        drawHint.textContent = fortune.variant === 3 ? "青い火が、ふわりと浮かんだ" : "ひびの向こうから、白い光が";
        startParticles("secret");
        danmakuMode = "secret";
        playSakibare("secret");
        if (fortune.variant === 3) playGhostFlip();
      }, 1200);
      later(finishReveal, 3100);
      return;
    }

    if (fortune.theme === "purple") {
      document.body.classList.add("reveal-purple");
      drawHint.textContent = "結果が出ます…";
      playFanfare("purple");
      later(finishReveal, 1700);
      return;
    }

    drawHint.textContent = "結果が出ます…";
    playFanfare("normal");
    later(finishReveal, 1700);
  }

  function draw() {
    if (drawing || !ready) return;
    unlockAudio();
    askOrient();
    skippedReveal = false;
    eggOpened = false;
    clearRevealTimers();
    clearRevealClasses();
    clearDanmaku();
    clearYokokuTimers();
    stopTension();
    var yokoku = document.getElementById("tenjo-yokoku");
    if (yokoku) yokoku.hidden = true;
    document.body.classList.remove("is-tenjo-yokoku", "is-tenjo-ready");
    var pity = noteRealDraw();
    setDrawing(true);
    showDraw();
    var fortune = drawFortune(pity);
    if (pity) showTenjoStamp();
    playGacha(fortune);
  }

  function onSkip(event) {
    if (window.NekoPack && window.NekoPack.playing()) return;
    if (!drawing || !skipArmed || !pendingFortune) return;
    if (event.target && event.target.closest && event.target.closest("a")) return;
    event.preventDefault();
    skippedReveal = true;
    clearRevealTimers();
    clearDanmaku();
    finishReveal();
  }

  function fortuneText(fortune) {
    var lines = fortune.lines
      .map(function (line) {
        return line.category + "：" + line.text;
      })
      .join("\n");
    var specialLine = fortune.special ? "\n" + fortune.special.title : "";
    if (fortune.rank === "大凶") specialLine = "\nSECRET シークレットレア" + specialLine;
    return (
      "ねこみくじ " +
      fortune.dateLabel +
      "\n結果は「" +
      rankLabel(fortune) +
      "」\n今日引いてくれたのは" +
      fortune.cat.name +
      specialLine +
      "\n" +
      fortune.verse +
      "\n\n" +
      lines +
      "\n\nラッキーカラー：" +
      fortune.color +
      "\nラッキーアイテム：" +
      fortune.item +
      "\n#ねこみくじ\n" +
      window.location.href
    );
  }

  function copyWithArea(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(area);
        reject(err);
      }
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return copyWithArea(text);
      });
    }
    return copyWithArea(text);
  }

  function copyLink() {
    return copyText(window.location.href).then(function () {
      shareStatus.textContent = "リンクをコピーしました";
    });
  }

  function share() {
    if (!lastFortune) return;
    var text = fortuneText(lastFortune);
    var payload = {
      title: "ねこみくじ",
      text: text,
      url: window.location.href
    };

    if (navigator.share) {
      navigator.share(payload).catch(function (err) {
        if (err && err.name === "AbortError") return;
        copyLink().catch(function () {
          shareStatus.textContent = "シェアできませんでした";
        });
      });
      return;
    }

    copyLink().catch(function () {
      shareStatus.textContent = "リンクをコピーできませんでした";
    });
  }

  function catsReady() {
    return (
      cats.length > 0 &&
      cats.every(function (cat) {
        return (
          catPoses(cat).length > 0 &&
          specialVariants(cat, "超大吉").length > 0 &&
          specialVariants(cat, "極大吉").length > 0 &&
          specialVariants(cat, "大凶").length > 0
        );
      })
    );
  }

  function syncSoundToggle() {
    if (!soundToggle) return;
    soundToggle.setAttribute("aria-pressed", soundOn ? "true" : "false");
    soundToggle.setAttribute("aria-label", soundOn ? "音を消す" : "音を出す");
    soundToggle.textContent = soundOn ? "🔊" : "🔇";
  }

  function setSound(on) {
    soundOn = Boolean(on);
    try {
      window.localStorage.setItem("neko-mikuji-sound", soundOn ? "on" : "off");
    } catch (err) {}
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(soundOn ? MASTER_LEVEL : 0, audioCtx.currentTime, 0.02);
    }
    if (!soundOn) {
      cutSounds();
      stopTension();
      pauseSilentAudio();
      stopBgm(true);
    } else {
      playSilentAudio();
      startBgm();
    }
    syncSoundToggle();
  }

  function bgmTarget() {
    if (!soundOn || document.visibilityState === "hidden") return 0;
    if (bgmMode === "silent") return 0;
    if (bgmMode === "duck") return BGM_DUCK;
    return BGM_LEVEL;
  }

  function setBgmMode(mode, fade) {
    bgmMode = mode || "full";
    if (!bgmGain || !audioCtx) return;
    var now = audioCtx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setTargetAtTime(bgmTarget(), now, fade == null ? 0.16 : fade);
  }

  function ensureBgmGain() {
    if (!audioCtx || !masterGain) return;
    if (!bgmGain) {
      bgmGain = audioCtx.createGain();
      bgmGain.gain.value = 0;
      bgmGain.connect(masterGain);
    }
  }

  function stopBgm(resetOffset) {
    if (bgmLoopTimer) {
      window.clearTimeout(bgmLoopTimer);
      bgmLoopTimer = 0;
    }
    if (bgmSource && audioCtx && bgmBuffer) {
      bgmOffset = (bgmOffset + (audioCtx.currentTime - bgmStartedAt)) % bgmBuffer.duration;
    }
    if (bgmSource) {
      try { bgmSource.stop(); } catch (err) {}
      bgmSource = null;
    }
    if (resetOffset) bgmOffset = 0;
    if (bgmGain && audioCtx) {
      bgmGain.gain.cancelScheduledValues(audioCtx.currentTime);
      bgmGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.04);
    }
  }

  function scheduleBgmLoop() {
    if (!bgmBuffer || !bgmSource) return;
    var remain = bgmBuffer.duration - bgmOffset;
    bgmLoopTimer = window.setTimeout(function () {
      bgmLoopTimer = 0;
      if (!bgmSource || !soundOn || document.visibilityState === "hidden") return;
      bgmOffset = 0;
      startBgmVoice(0.06);
    }, Math.max(40, (remain - 0.06) * 1000));
  }

  function startBgmVoice(fadeIn) {
    if (!audioCtx || !bgmBuffer || !bgmGain) return;
    if (bgmLoopTimer) {
      window.clearTimeout(bgmLoopTimer);
      bgmLoopTimer = 0;
    }
    var src = audioCtx.createBufferSource();
    var voice = audioCtx.createGain();
    var now = audioCtx.currentTime;
    var fade = fadeIn || 0.04;
    src.buffer = bgmBuffer;
    src.connect(voice);
    voice.connect(bgmGain);
    voice.gain.setValueAtTime(0.0001, now);
    voice.gain.linearRampToValueAtTime(1, now + fade);
    var endAt = now + Math.max(0.08, bgmBuffer.duration - bgmOffset);
    voice.gain.setValueAtTime(1, Math.max(now + fade, endAt - 0.06));
    voice.gain.linearRampToValueAtTime(0.0001, endAt);
    src.start(now, bgmOffset);
    src.stop(endAt + 0.02);
    if (bgmSource) {
      try { bgmSource.stop(now + fade); } catch (err) {}
    }
    bgmSource = src;
    bgmStartedAt = now;
    scheduleBgmLoop();
  }

  function startBgm() {
    if (!soundOn || !audioCtx || !bgmBuffer || document.visibilityState === "hidden") return;
    ensureBgmGain();
    if (!bgmSource) startBgmVoice(0.2);
    setBgmMode(bgmMode, 0.2);
  }

  function loadBgm() {
    if (bgmBuffer || bgmLoading || !audioCtx) return;
    bgmLoading = true;
    fetch("bgm-oshogatsu.mp3")
      .then(function (res) {
        if (!res.ok) throw new Error("bgm");
        return res.arrayBuffer();
      })
      .then(function (data) {
        return audioCtx.decodeAudioData(data);
      })
      .then(function (decoded) {
        bgmBuffer = decoded;
        bgmLoading = false;
        startBgm();
      })
      .catch(function () {
        bgmLoading = false;
      });
  }

  function setPlaybackSession() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch (err) {}
  }

  function playSilentBuffer() {
    if (!audioCtx) return;
    try {
      var buffer = audioCtx.createBuffer(1, 1, audioCtx.sampleRate || 22050);
      var src = audioCtx.createBufferSource();
      src.buffer = buffer;
      src.connect(audioCtx.destination);
      src.start(0);
    } catch (err) {}
  }

  function playSilentAudio() {
    if (!silentAudio || !soundOn) return;
    try {
      silentAudio.muted = false;
      silentAudio.volume = 0.01;
      var playPromise = silentAudio.play();
      if (playPromise && playPromise.catch) playPromise.catch(function () {});
    } catch (err) {}
  }

  function pauseSilentAudio() {
    if (!silentAudio) return;
    try {
      silentAudio.pause();
    } catch (err) {}
  }

  function resumeIfNeeded() {
    if (!audioCtx) return;
    if (audioCtx.state !== "running") {
      try {
        var resumed = audioCtx.resume();
        if (resumed && resumed.catch) resumed.catch(function () {});
      } catch (err) {}
    }
  }

  function unlockAudio() {
    setPlaybackSession();
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) {
      if (!audioCtx) {
        audioCtx = new Ctx();
        compressor = audioCtx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-18, audioCtx.currentTime);
        compressor.knee.setValueAtTime(12, audioCtx.currentTime);
        compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
        compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
        compressor.release.setValueAtTime(0.18, audioCtx.currentTime);
        masterGain = audioCtx.createGain();
        masterGain.gain.value = soundOn ? MASTER_LEVEL : 0;
        masterGain.connect(compressor);
        compressor.connect(audioCtx.destination);
      }
      playSilentBuffer();
      resumeIfNeeded();
      ensureBgmGain();
      loadBgm();
      startBgm();
    }
    if (soundOn) playSilentAudio();
  }

  function trackNode(node) {
    liveNodes.push(node);
    node.onended = function () {
      liveNodes = liveNodes.filter(function (item) {
        return item !== node;
      });
    };
  }

  function cutSounds() {
    liveNodes.forEach(function (node) {
      try {
        node.stop();
      } catch (err) {}
    });
    liveNodes = [];
  }

  function canSound() {
    if (!soundOn || !audioCtx || !masterGain) return false;
    if (audioCtx.state !== "running") resumeIfNeeded();
    return audioCtx.state === "running" || audioCtx.state === "interrupted" || audioCtx.state === "suspended";
  }

  function envGain(peak, attack, hold, release, when) {
    var gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + attack);
    gain.gain.setValueAtTime(peak, when + attack + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + hold + release);
    gain.connect(masterGain);
    return gain;
  }

  function tone(type, freq, when, dur, peak, slideTo) {
    if (!canSound()) return;
    var osc = audioCtx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, when + dur);
    var gain = envGain(peak, 0.012, Math.max(0.01, dur * 0.35), Math.max(0.04, dur * 0.65), when);
    osc.connect(gain);
    osc.start(when);
    osc.stop(when + dur + 0.05);
    trackNode(osc);
  }

  function noiseBurst(when, dur, peak, hpFreq) {
    if (!canSound()) return;
    var length = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var i;
    for (i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    var src = audioCtx.createBufferSource();
    src.buffer = buffer;
    var filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = hpFreq || 400;
    var gain = envGain(peak, 0.004, dur * 0.2, dur * 0.8, when);
    src.connect(filter);
    filter.connect(gain);
    src.start(when);
    src.stop(when + dur + 0.02);
    trackNode(src);
  }

  function makeReverb() {
    var seconds = 0.42;
    var length = Math.floor(audioCtx.sampleRate * seconds);
    var buffer = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
    var ch;
    for (ch = 0; ch < 2; ch += 1) {
      var data = buffer.getChannelData(ch);
      var i;
      for (i = 0; i < length; i += 1) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
      }
    }
    var conv = audioCtx.createConvolver();
    conv.buffer = buffer;
    return conv;
  }

  function buzz(pattern) {
    if (!navigator.vibrate) return;
    try {
      navigator.vibrate(pattern);
    } catch (err) {}
  }

  function playClunk() {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    tone("sine", 92, now, 0.16, 0.55, 48);
    tone("triangle", 180, now, 0.08, 0.22, 70);
    noiseBurst(now, 0.07, 0.28, 180);
  }

  function playEggPop() {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    tone("sine", 420, now, 0.16, 0.28, 760);
    tone("triangle", 640, now + 0.02, 0.12, 0.12, 980);
  }

  function playEggBounce() {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    tone("sine", 240, now, 0.09, 0.16, 160);
  }

  function stopTension() {
    tensionNodes.forEach(function (node) {
      try {
        node.stop();
      } catch (err) {}
    });
    tensionNodes = [];
  }

  function startTension(rank, ms) {
    stopTension();
    if (!canSound() || reduceMotion) return;
    var rare = rank === "極大吉" ? 3 : rank === "超大吉" ? 2 : rank === "大吉" || rank === "大凶" ? 1 : 0;
    var startHz = 280 + rare * 70;
    var endHz = 520 + rare * 260;
    var dur = Math.max(0.4, ms / 1000);
    var now = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var wobble = audioCtx.createOscillator();
    var wobbleGain = audioCtx.createGain();
    var gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + dur);
    wobble.type = "sine";
    wobble.frequency.value = 5 + rare * 2;
    wobbleGain.gain.value = 8 + rare * 6;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045 + rare * 0.012, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    wobble.connect(wobbleGain);
    wobbleGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    wobble.start(now);
    osc.stop(now + dur + 0.02);
    wobble.stop(now + dur + 0.02);
    tensionNodes = [osc, wobble];
  }

  function playCrack() {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    noiseBurst(now, 0.12, 0.34, 900);
    tone("square", 180, now, 0.08, 0.12, 90);
    tone("sine", 720, now + 0.05, 0.18, 0.16, 1400);
    noiseBurst(now + 0.08, 0.16, 0.18, 1400);
  }

  function playFanfare(kind) {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    if (kind === "rainbow") {
      [523, 659, 784, 1046, 1318].forEach(function (freq, index) {
        tone("triangle", freq, now + index * 0.09, 0.28, 0.16);
        tone("sine", freq * 2, now + index * 0.09, 0.18, 0.06);
      });
      return;
    }
    if (kind === "gold") {
      [392, 523, 659, 784].forEach(function (freq, index) {
        tone("triangle", freq, now + index * 0.1, 0.26, 0.15);
      });
      tone("sine", 1046, now + 0.42, 0.32, 0.1);
      return;
    }
    if (kind === "gloom") {
      tone("sine", 196, now, 0.55, 0.16, 146);
      tone("triangle", 155, now + 0.08, 0.5, 0.1, 110);
      return;
    }
    if (kind === "purple") {
      tone("sine", 523, now, 0.16, 0.12);
      tone("sine", 784, now + 0.12, 0.22, 0.12);
      return;
    }
    tone("sine", 587, now, 0.14, 0.1);
    tone("sine", 880, now + 0.1, 0.18, 0.09);
  }

  function playDanmakuPop() {
    if (!canSound()) return;
    var nowMs = Date.now();
    if (nowMs - lastPopAt < 90) return;
    lastPopAt = nowMs;
    tone("sine", 880 + randomInt(220), audioCtx.currentTime, 0.045, 0.035, 1240);
  }

  function flashSakibare(max) {
    if (!sakiFlash || reduceMotion) return;
    sakiFlash.hidden = false;
    sakiFlash.classList.remove("is-on", "is-max");
    void sakiFlash.offsetWidth;
    sakiFlash.classList.add("is-on");
    if (max) sakiFlash.classList.add("is-max");
    window.setTimeout(function () {
      sakiFlash.classList.remove("is-on", "is-max");
      sakiFlash.hidden = true;
    }, max ? 460 : 320);
  }

  function playKyuiin(when, startHz, endHz, peak) {
    if (!canSound()) return;
    var dur = 0.35;
    var square = audioCtx.createOscillator();
    var saw = audioCtx.createOscillator();
    var bell = audioCtx.createOscillator();
    var shimmer = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    var bellGain = audioCtx.createGain();
    var shimmerGain = audioCtx.createGain();
    var reverb = makeReverb();
    var wet = audioCtx.createGain();
    square.type = "square";
    saw.type = "sawtooth";
    bell.type = "sine";
    shimmer.type = "triangle";
    square.frequency.setValueAtTime(startHz, when);
    square.frequency.exponentialRampToValueAtTime(endHz, when + dur);
    saw.frequency.setValueAtTime(startHz * 1.007, when);
    saw.frequency.exponentialRampToValueAtTime(endHz * 0.993, when + dur);
    bell.frequency.setValueAtTime(endHz * 1.5, when + dur * 0.62);
    shimmer.frequency.setValueAtTime(endHz * 2.01, when);
    shimmer.frequency.exponentialRampToValueAtTime(endHz * 2.4, when + dur);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + 0.018);
    gain.gain.exponentialRampToValueAtTime(peak * 0.7, when + dur);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.22);
    bellGain.gain.setValueAtTime(0.0001, when + dur * 0.55);
    bellGain.gain.exponentialRampToValueAtTime(peak * 0.55, when + dur * 0.62);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.28);
    shimmerGain.gain.setValueAtTime(0.0001, when);
    shimmerGain.gain.exponentialRampToValueAtTime(peak * 0.22, when + 0.05);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.16);
    wet.gain.value = 0.28;
    square.connect(gain);
    saw.connect(gain);
    bell.connect(bellGain);
    shimmer.connect(shimmerGain);
    gain.connect(masterGain);
    bellGain.connect(masterGain);
    shimmerGain.connect(masterGain);
    gain.connect(reverb);
    bellGain.connect(reverb);
    reverb.connect(wet);
    wet.connect(masterGain);
    square.start(when);
    saw.start(when);
    bell.start(when + dur * 0.55);
    shimmer.start(when);
    square.stop(when + dur + 0.28);
    saw.stop(when + dur + 0.28);
    bell.stop(when + dur + 0.32);
    shimmer.stop(when + dur + 0.2);
    trackNode(square);
    trackNode(saw);
    trackNode(bell);
    trackNode(shimmer);
  }

  function playPackSound(kind) {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    if (kind === "pack") {
      tone("triangle", 220, now, 0.16, 0.05, 330);
      return;
    }
    if (kind === "rip") {
      noiseBurst(now, 0.05, 0.045, 1800);
      return;
    }
    if (kind === "tear") {
      noiseBurst(now, 0.18, 0.08, 900);
      tone("sawtooth", 180, now, 0.16, 0.04, 90);
      return;
    }
    if (kind === "slide") {
      tone("sine", 420, now, 0.18, 0.05, 680);
      return;
    }
    if (kind === "flip") {
      tone("triangle", 520, now, 0.12, 0.06, 880);
      tone("sine", 980, now + 0.08, 0.16, 0.04, 1400);
      return;
    }
    if (kind === "shine") {
      tone("sine", 1200, now, 0.12, 0.03, 1800);
    }
  }

  function playGhostFlip() {
    if (!canSound()) return;
    var now = audioCtx.currentTime;
    tone("sine", 740, now, 0.22, 0.1, 980);
    tone("triangle", 180, now + 0.04, 0.55, 0.08, 90);
    tone("sine", 420, now + 0.12, 0.4, 0.06, 210);
  }

  function playSakibare(kind) {
    setBgmMode("silent", 0.03);
    later(function () {
      if (bgmMode === "silent") setBgmMode("duck", 0.12);
    }, 320);
    cutSounds();
    stopTension();
    flashSakibare(kind === "goku");
    if (kind === "goku") buzz([70, 30, 80, 30, 140]);
    else if (kind === "secret") buzz([64, 28, 120]);
    else buzz([52, 28, 100]);
    burstSakibareComments();
    if (!canSound()) return;
    var when = audioCtx.currentTime + 0.3;
    if (kind === "goku") {
      playKyuiin(when, 640, 3200, 0.42);
      playKyuiin(when + 0.2, 820, 3800, 0.46);
      return;
    }
    if (kind === "secret") {
      playKyuiin(when, 600, 3000, 0.4);
      return;
    }
    playKyuiin(when, 600, 3000, 0.36);
  }

  function hideEgg() {
    if (!gachaEgg) return;
    gachaEgg.hidden = true;
    gachaEgg.className = "gacha-egg";
    gachaEgg.removeAttribute("data-rank");
  }

  function resetGacha() {
    gachaPhase = "";
    eggOpened = false;
    stopTension();
    document.body.classList.remove("is-clunk");
    if (gachaEl) gachaEl.classList.remove("is-pulled", "is-spring");
    hideEgg();
  }

  function pullLeverVisual() {
    if (!gachaEl) return;
    gachaEl.classList.remove("is-spring");
    gachaEl.classList.add("is-pulled");
    document.body.classList.add("is-clunk");
    later(function () {
      gachaEl.classList.remove("is-pulled");
      gachaEl.classList.add("is-spring");
      document.body.classList.remove("is-clunk");
    }, 180);
    later(function () {
      if (gachaEl) gachaEl.classList.remove("is-spring");
    }, 640);
  }

  function showEgg(fortune) {
    if (!gachaEgg || !pendingFortune) return;
    gachaPhase = "egg";
    gachaEgg.hidden = false;
    gachaEgg.setAttribute("data-rank", fortune.rank);
    gachaEgg.classList.add("is-in");
    if (fortune.rank === "大吉" || fortune.rank === "大凶" || fortune.rank === "超大吉" || fortune.rank === "極大吉") {
      gachaEgg.classList.add("is-rare");
    }
    if (fortune.rank === "超大吉" || fortune.rank === "極大吉") gachaEgg.classList.add("is-hype");
    if (fortune.rank === "超大吉" || fortune.rank === "極大吉" || fortune.rank === "大凶") catsReact("cheer");
    else catsReact("step");
    drawHint.textContent = "たまごをタップ";
    startDanmaku(fortune, 4200, "egg");
    playEggPop();
    later(playEggBounce, 280);
    later(playEggBounce, 520);
    var wait = fortune.rank === "極大吉" ? 2100 : fortune.rank === "超大吉" ? 1800 : 1500;
    later(function () {
      if (gachaPhase !== "egg") return;
      gachaEgg.classList.add("is-wait");
      startTension(fortune.rank, wait);
    }, 680);
    later(openEgg, 680 + wait);
  }

  function openEgg() {
    if (gachaPhase !== "egg" || eggOpened || !pendingFortune) return;
    eggOpened = true;
    gachaPhase = "crack";
    stopTension();
    if (gachaEgg) {
      gachaEgg.classList.remove("is-wait");
      gachaEgg.classList.add("is-crack");
    }
    playCrack();
    buzz(22);
    var fortune = pendingFortune;
    later(function () {
      playReveal(fortune);
    }, reduceMotion ? 60 : 460);
  }

  function playGacha(fortune) {
    pendingFortune = fortune;
    if (window.NekoPack && typeof window.NekoPack.preload === "function") {
      window.NekoPack.preload(fortune);
    }
    gachaPhase = "pull";
    hideEgg();
    if (reduceMotion) {
      later(function () {
        playReveal(fortune);
      }, 120);
      return;
    }
    setBgmMode("duck", 0.12);
    catsReact("step");
    pullLeverVisual();
    playClunk();
    buzz(16);
    later(function () {
      if (window.NekoMeteor && typeof window.NekoMeteor.play === "function") {
        window.NekoMeteor.play(fortune, function () {
          showEgg(fortune);
        });
      } else {
        showEgg(fortune);
      }
    }, 280);
  }

  function onLeverDown(event) {
    if (drawing || !ready) return;
    unlockAudio();
    leverDragging = true;
    leverStartY = event.clientY;
    if (gachaLever.setPointerCapture && event.pointerId != null) {
      try {
        gachaLever.setPointerCapture(event.pointerId);
      } catch (err) {}
    }
  }

  function onLeverMove(event) {
    if (!leverDragging || drawing || !ready) return;
    if (event.clientY - leverStartY > 26) {
      leverDragging = false;
      draw();
    }
  }

  function onLeverUp(event) {
    if (!leverDragging) return;
    leverDragging = false;
    if (drawing || !ready) return;
    var dy = event.clientY - leverStartY;
    if (dy > 16 || Math.abs(dy) < 12) draw();
  }

  function syncAppHeight() {
    var height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--app-height", Math.round(height) + "px");
  }

  function start() {
    renderKittenRow();
    drawBtn.disabled = true;
    if (gachaLever) gachaLever.disabled = true;
    fetch("fortunes.json")
      .then(function (res) {
        if (!res.ok) throw new Error("fortunes");
        return res.json();
      })
      .then(function (data) {
        fortunes = data;
        ready = catsReady() && Array.isArray(data.ranks);
        drawBtn.disabled = !ready;
        if (gachaLever) gachaLever.disabled = !ready;
        loadError.hidden = ready;
        updatePityUi();
        if (ready && debug.active) draw();
        else if (ready) maybePlayYokoku();
      })
      .catch(function () {
        ready = false;
        drawBtn.disabled = true;
        if (gachaLever) gachaLever.disabled = true;
        loadError.hidden = false;
      });
  }

  syncAppHeight();
  window.addEventListener("resize", syncAppHeight);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncAppHeight);
    window.visualViewport.addEventListener("scroll", syncAppHeight);
  }

  drawBtn.addEventListener("click", draw);
  againBtn.addEventListener("click", function () {
    if (!debug.rank && nextIsPity()) {
      showDraw();
      window.scrollTo(0, 0);
      return;
    }
    draw();
  });
  shareBtn.addEventListener("click", share);
  document.addEventListener("pointerup", onSkip);
  ["touchstart", "pointerdown", "click"].forEach(function (type) {
    document.addEventListener(type, unlockAudio, { capture: true, passive: true });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") {
      resumeIfNeeded();
      if (soundOn) playSilentAudio();
      startBgm();
    } else {
      stopBgm(false);
    }
  });
  if (soundToggle) {
    soundToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      unlockAudio();
      setSound(!soundOn);
    });
  }
  if (gachaLever) {
    gachaLever.addEventListener("pointerdown", onLeverDown);
    gachaLever.addEventListener("pointermove", onLeverMove);
    gachaLever.addEventListener("pointerup", onLeverUp);
    gachaLever.addEventListener("pointercancel", onLeverUp);
  }
  if (eggBtn) eggBtn.addEventListener("click", openEgg);
  syncSoundToggle();
  if (slip) {
    slip.addEventListener("pointerdown", function () {
      askOrient();
    });
    slip.addEventListener("pointermove", onPointerTilt);
    slip.addEventListener("pointerleave", function () {
      tiltPointerAt = 0;
    });
    var shineArmed = false;
    slip.addEventListener("pointerdown", function () {
      shineArmed = true;
    });
    slip.addEventListener("pointermove", function () {
      if (!shineArmed) return;
      shineArmed = false;
      playPackSound("shine");
    });
  }
  window.addEventListener("deviceorientation", onOrient);
  window.NekoMikuji = {
    unlockAudio: unlockAudio,
    playFanfare: function (kind) {
      unlockAudio();
      playFanfare(kind || "gold");
    },
    playSakibare: function (kind) {
      unlockAudio();
      playSakibare(kind || "cho");
    },
    startDanmaku: startDanmaku,
    celebrateComments: function () {
      startDanmaku({ rank: "極大吉", cat: { name: "ねこ", id: "" } }, 2400, "result");
    },
    tone: function (type, freq, dur, peak, slideTo) {
      unlockAudio();
      if (!canSound()) return;
      tone(type, freq, audioCtx.currentTime, dur, peak, slideTo);
    },
    setBgmMode: setBgmMode,
    catsReact: catsReact,
    playPack: function (kind) {
      unlockAudio();
      playPackSound(kind);
    }
  };
  window.NekoPity = {
    count: function () {
      return pityCount();
    },
    merge: function (value) {
      var incoming = Math.max(0, Number(value) || 0);
      if (pitySession != null) pitySession = Math.max(pitySession, incoming);
      savePity(Math.max(pityStored, incoming));
      updatePityUi();
    }
  };
  updatePityUi();
  start();
})();
