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
  var kittenRow = document.getElementById("kitten-row");
  var lead = document.getElementById("lead");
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
  var dateEl = document.getElementById("result-date");
  var omikujiBox = document.getElementById("omikuji-box");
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
  var skippedReveal = false;
  var tiltFrame = 0;
  var tiltOn = false;
  var tiltTargetX = 0;
  var tiltTargetY = 0;
  var tiltX = 0;
  var tiltY = 0;
  var tiltPointerAt = 0;
  var debug = { rank: "", catId: "", variant: 0, active: false };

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
    ハチ: "hachiware"
  };

  var RANK_NAMES = ["極大吉", "超大吉", "大吉", "中吉", "吉", "小吉", "凶", "大凶"];
  debug = readDebug();

  var DANMAKU_RARE = [
    "キタキタキター！！",
    "キタコレ！！",
    "きたぁぁぁぁぁぁぁ",
    "ｷﾀﾜｧ*ﾟヽ(ﾟ∀ﾟ)ﾉﾟ*ｧ",
    "神引き！！！",
    "大勝利",
    "うおおおおおおおお",
    "ﾌﾞﾗｳﾞｧｰｰｰｰｰ",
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
    "ﾗｰﾗｰﾗｰﾗｰ",
    "えっえっえっ",
    "天才か？",
    "強運すぎんだろ",
    "運使い果たしたな",
    "今年の運全部使った",
    "幸せになれよ",
    "にゃーん！！",
    "にゃんてこった",
    "ネコ様ァァァ",
    "{name}様ありがとう！！",
    "{name}かわいすぎんだろ",
    "{name}一生推す",
    "スクショ不可避",
    "これは拡散案件",
    "拝んでおこう 🙏",
    "ありがたやありがたや",
    "宝くじ買ってこい",
    "今日は穴馬全部当たる",
    "ノーカンの奴",
    "引き強すぎて草",
    "草生える",
    "wwwwwwwwww",
    "うらやましい",
    "わいもあやかりたい",
    "全信全霊で拝む",
    "記念カキコ",
    "歴史的瞬間",
    "泣いた",
    "ここすき",
    "素晴らしい",
    "おめでとう！！！！",
    "祝",
    "おめでたいにゃ",
    "後光が見える",
    "眠しい",
    "目がああああ",
    "もう一回見たい",
    "リアルラックえぐい",
    "伝説の始まり",
    "牛も喜んでる🐄",
    "尊い",
    "猫神降臨",
    "これは保存案件"
  ];

  var DANMAKU_GOKU = [
    "虹色きたぁぁぁ",
    "レインボーきた！！",
    "確率1.5%を引く男(女)",
    "なんかもうやばい",
    "派手すぎて笑う",
    "会場が揺れてる",
    "世界が虹色になった",
    "サーバー落ちるぞ",
    "虹の向こう側から来た",
    "全人類がお前を祝福してる",
    "伝説を目撃した",
    "こんなの初めて見た",
    "虹の祝福きた",
    "画面が虹色だ"
  ];

  var DANMAKU_CHO = [
    "金きたぁぁぁ",
    "金缶確定",
    "ゴールドきたこれ",
    "まぶしい……",
    "金運爆上げ",
    "お財布が喜んでる",
    "金色まぶしすぎ",
    "金ピカきた"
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
    "2222222",
    "22222222222",
    "222",
    "ﾆｬﾝﾆｬﾝ2222",
    "にゃんにゃん222"
  ];

  var DANMAKU_222 = ["2222222", "22222222222", "222", "ﾆｬﾝﾆｬﾝ2222", "にゃんにゃん222", "222222"];
  var DANMAKU_777 = ["77777777", "7777777777777", "777", "スリーセブンきた", "77777"];
  var DANMAKU_888 = ["88888888888", "88888888", "888"];

  var DANMAKU_KYO = ["どんまい", "大凶…", "どんまい…", "大凶か…"];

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
    "2222222",
    "8888888",
    "シークレットレア！！",
    "白銀きた",
    "パールの光だ"
  ];

  function readDebug() {
    var params = new URLSearchParams(window.location.search);
    var rank = params.get("rank") || "";
    var catKey = params.get("cat") || "";
    var catId = CAT_ALIASES[catKey] || "";
    var variant = parseInt(params.get("v") || "", 10);
    if (RANK_NAMES.indexOf(rank) === -1) rank = "";
    if (!variant || variant < 1) variant = 0;
    return { rank: rank, catId: catId, variant: variant, active: Boolean(rank || catId) };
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

  function renderKittenRow() {
    kittenRow.replaceChildren();
    cats.forEach(function (cat) {
      var figure = document.createElement("figure");
      var img = document.createElement("img");
      var caption = document.createElement("figcaption");
      img.src = homePose(cat);
      img.alt = cat.name;
      img.width = 64;
      img.height = 64;
      img.classList.add("is-illustration");
      caption.textContent = cat.name;
      figure.appendChild(img);
      figure.appendChild(caption);
      kittenRow.appendChild(figure);
    });
    if (cats.length) {
      lead.replaceChildren();
      cats.forEach(function (cat, index) {
        if (index) {
          lead.appendChild(document.createTextNode("と"));
          lead.appendChild(document.createElement("wbr"));
        }
        lead.appendChild(document.createTextNode(cat.name));
      });
      lead.appendChild(document.createTextNode("が、今日のおみくじを引くよ"));
    }
  }

  function setDrawing(on) {
    drawing = on;
    drawBtn.disabled = on || !ready;
    againBtn.disabled = on || !ready;
    document.body.classList.toggle("is-drawing", on);
    if (!on) drawHint.textContent = "今日の運勢を引いてみましょう";
    else if (!document.body.classList.contains("is-reveal")) {
      drawHint.textContent = "ねこがおみくじをふっています…";
    }
  }

  function rankLabel(fortune) {
    return fortune.rank === "大凶" ? "大凶（シークレット）" : fortune.rank;
  }

  function renderFortune(fortune) {
    slip.setAttribute("data-theme", fortune.theme);
    slip.classList.remove("is-gacha-gold", "is-gacha-rainbow", "is-gacha-purple", "is-gacha-secret", "is-special");
    if (fortune.theme === "gold") slip.classList.add("is-gacha-gold");
    if (fortune.theme === "rainbow") slip.classList.add("is-gacha-rainbow");
    if (fortune.theme === "purple") slip.classList.add("is-gacha-purple");
    if (fortune.theme === "secret") slip.classList.add("is-gacha-secret");
    if (fortune.special) slip.classList.add("is-special");
    rankEl.textContent = rankLabel(fortune);
    themeEl.textContent = fortune.colorName + "の運勢";
    verseEl.textContent = fortune.verse;
    colorEl.textContent = fortune.color;
    itemEl.textContent = fortune.item;
    nameEl.textContent = fortune.cat.name;
    photoEl.src = fortune.pose;
    photoEl.alt = fortune.cat.name;
    photoEl.classList.add("is-illustration");
    dateEl.textContent = fortune.dateLabel;
    dateEl.dateTime = fortune.dateIso;
    if (fortune.special) {
      giverRow.hidden = true;
      specialArt.hidden = false;
      specialPhoto.src = fortune.special.src;
      specialPhoto.alt = fortune.special.title;
      specialTitle.textContent = fortune.special.title;
      specialName.textContent = fortune.cat.name;
      if (secretBadge) secretBadge.hidden = fortune.rank !== "大凶";
    } else {
      giverRow.hidden = false;
      specialArt.hidden = true;
      specialPhoto.removeAttribute("src");
      specialPhoto.alt = "";
      specialTitle.textContent = "";
      specialName.textContent = "";
      if (secretBadge) secretBadge.hidden = true;
    }
    linesEl.replaceChildren();
    fortune.lines.forEach(function (line) {
      var row = document.createElement("div");
      var dt = document.createElement("dt");
      var dd = document.createElement("dd");
      dt.textContent = line.category;
      dd.textContent = line.text;
      row.appendChild(dt);
      row.appendChild(dd);
      linesEl.appendChild(row);
    });
  }

  function drawFortune() {
    var rank = (debug.rank && findRank(debug.rank)) || pickWeighted(fortunes.ranks);
    var cat = debug.catId ? findCat(debug.catId) : null;
    if (!cat) {
      var catPool = cats.filter(function (item) {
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
    var special = specialEntry(cat, rank.name, debug.variant);

    return {
      rank: rank.name,
      theme: rank.name === "大凶" ? "secret" : rank.theme,
      colorName: rank.colorName,
      verse: pickFresh(rank.verses, recent.verses, 8),
      cat: cat,
      pose: pickPose(cat),
      special: special,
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

  function pickDanmakuText(pool) {
    var roll = randomInt(100);
    var rare = danmakuRank === "極大吉" || danmakuRank === "超大吉";
    var secret = danmakuRank === "大凶" && danmakuMode === "secret";
    if (rare && roll < 14) return DANMAKU_777[randomInt(DANMAKU_777.length)];
    if ((rare || secret || danmakuRank === "大吉") && roll < 28) return DANMAKU_222[randomInt(DANMAKU_222.length)];
    if ((rare || secret) && roll < 40) return DANMAKU_888[randomInt(DANMAKU_888.length)];
    return pool[randomInt(pool.length)];
  }

  function danmakuPool(rank) {
    if (rank === "極大吉") return DANMAKU_RARE.concat(DANMAKU_GOKU);
    if (rank === "超大吉") return DANMAKU_RARE.concat(DANMAKU_CHO);
    if (rank === "大吉") return DANMAKU_DAI;
    if (rank === "大凶") return danmakuMode === "secret" ? DANMAKU_SECRET : DANMAKU_KYO;
    return [];
  }

  function danmakuCap(rank) {
    var narrow = window.innerWidth < 420;
    if (rank === "極大吉") return narrow ? 40 : 52;
    if (rank === "超大吉") return narrow ? 16 : 22;
    if (rank === "大吉") return 8;
    if (rank === "大凶") return danmakuMode === "secret" ? (narrow ? 16 : 22) : 3;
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
    if (danmakuEl) danmakuEl.replaceChildren();
  }

  function spawnDanmaku() {
    if (!danmakuEl || reduceMotion || !danmakuRank) return;
    var pool = danmakuPool(danmakuRank);
    if (!pool.length) return;
    var cap = danmakuCap(danmakuRank);
    if (danmakuLive >= cap) return;
    var text = pickDanmakuText(pool).replace("{name}", danmakuName);
    var item = document.createElement("span");
    var big =
      danmakuRank === "極大吉"
        ? randomInt(7) === 0
        : (danmakuRank === "超大吉" || (danmakuRank === "大凶" && danmakuMode === "secret")) && randomInt(9) === 0;
    var lanes = big ? 1 : danmakuRank === "極大吉" ? 11 : danmakuRank === "超大吉" || danmakuMode === "secret" ? 8 : 5;
    var lane = big ? 0 : randomInt(lanes);
    var top = big ? 38 + randomInt(16) : 6 + lane * (78 / lanes) + randomInt(4);
    var duration = big ? 3.8 + Math.random() * 0.8 : 2.5 + Math.random() * 1.1;
    var size = big ? 1.55 + Math.random() * 0.45 : 0.82 + Math.random() * 0.42;
    item.className = "danmaku-item";
    if (danmakuRank === "超大吉" && randomInt(3) === 0) item.classList.add("is-gold");
    if (danmakuRank === "極大吉" && randomInt(3) !== 0) item.classList.add("is-rainbow");
    if (danmakuRank === "大凶" && danmakuMode === "secret" && randomInt(3) !== 0) item.classList.add("is-silver");
    if (danmakuRank === "大凶" && danmakuMode !== "secret") item.classList.add("is-gloom");
    if (big) item.classList.add("is-big");
    item.textContent = text;
    item.style.top = top + "%";
    item.style.fontSize = size + "rem";
    item.style.animationDuration = duration + "s";
    item.addEventListener("animationend", function () {
      if (item.parentNode) item.parentNode.removeChild(item);
      danmakuLive = Math.max(0, danmakuLive - 1);
    });
    danmakuEl.appendChild(item);
    danmakuLive += 1;
  }

  function danmakuDelay() {
    if (danmakuRank === "極大吉") return danmakuPeak ? 36 : 120;
    if (danmakuRank === "超大吉") return 95;
    if (danmakuRank === "大凶") return danmakuMode === "secret" ? 95 : 380;
    if (danmakuRank === "大吉") return 320;
    return 420;
  }

  function pumpDanmaku() {
    if (!danmakuRank || reduceMotion) return;
    if (Date.now() > danmakuStopAt) {
      danmakuRank = "";
      return;
    }
    var burst = danmakuRank === "極大吉" && danmakuPeak ? 4 : 1;
    var i;
    for (i = 0; i < burst; i += 1) spawnDanmaku();
    danmakuTimer = window.setTimeout(pumpDanmaku, danmakuDelay());
  }

  function startDanmaku(fortune, holdMs) {
    clearDanmaku();
    if (reduceMotion || !danmakuPool(fortune.rank).length) return;
    danmakuRank = fortune.rank;
    danmakuName = fortune.cat.name;
    danmakuPeak = fortune.rank !== "極大吉";
    danmakuMode = fortune.rank === "大凶" ? "gloom" : "";
    danmakuStopAt = Date.now() + holdMs;
    pumpDanmaku();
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
    document.body.setAttribute("data-theme", fortune.theme);
    shareStatus.textContent = "";
    if (fortune.special) {
      startTilt();
      startCardBits(fortune.theme === "rainbow" ? "rainbow" : fortune.theme === "secret" ? "secret" : "gold");
      if (danmakuRank === "極大吉") danmakuPeak = false;
      danmakuStopAt = Date.now() + (fortune.rank === "極大吉" ? 4200 : fortune.rank === "大凶" ? 3200 : 2800);
    } else {
      stopTilt();
      stopCardBits();
    }
    againBtn.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function showDraw() {
    resultPanel.hidden = true;
    resultPanel.classList.remove("is-revealing");
    document.body.classList.remove("is-result", "is-special-result");
    document.body.removeAttribute("data-theme");
    drawPanel.hidden = false;
    shareStatus.textContent = "";
    stopTilt();
    stopCardBits();
  }

  function finishReveal() {
    if (!pendingFortune) return;
    var fortune = pendingFortune;
    var skipped = skippedReveal;
    skippedReveal = false;
    clearDanmaku();
    showResult(fortune);
    if (!skipped && fortune) {
      startDanmaku(fortune, fortune.rank === "極大吉" ? 1600 : fortune.rank === "超大吉" || fortune.rank === "大凶" ? 1200 : 900);
      if (fortune.rank === "大凶") danmakuMode = "secret";
      if (fortune.rank === "極大吉") danmakuPeak = false;
      later(clearDanmaku, fortune.rank === "極大吉" ? 4200 : fortune.rank === "大凶" ? 3600 : 3400);
    }
  }

  function armSkip() {
    skipArmed = false;
    later(function () {
      skipArmed = true;
    }, 180);
  }

  function playReveal(fortune) {
    pendingFortune = fortune;
    armSkip();
    startDanmaku(fortune, 8000);
    if (reduceMotion) {
      later(finishReveal, 180);
      return;
    }

    if (fortune.theme === "gold") {
      document.body.classList.add("is-reveal", "reveal-gold", "is-dim", "is-hard-shake");
      revealEl.hidden = false;
      drawHint.textContent = "金の光が集まっています…";
      later(function () {
        document.body.classList.add("is-burst");
        startParticles("gold");
      }, 700);
      later(function () {
        revealBanner.textContent = "超大吉";
        document.body.classList.add("is-banner");
      }, 1500);
      later(finishReveal, 2800);
      return;
    }

    if (fortune.theme === "rainbow") {
      document.body.classList.add("is-reveal", "reveal-rainbow", "is-glint");
      revealEl.hidden = false;
      drawHint.textContent = "なにか、特別な気配がする…";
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
      later(function () {
        revealBanner.textContent = "極大吉";
        document.body.classList.add("is-banner");
      }, 3200);
      later(finishReveal, 4500);
      return;
    }

    if (fortune.theme === "secret") {
      document.body.classList.add("is-reveal", "reveal-secret", "is-gloom", "is-dim");
      revealEl.hidden = false;
      drawHint.textContent = "……なんだか、さえない気配";
      later(function () {
        revealBanner.textContent = "大凶…";
        document.body.classList.add("is-banner");
      }, 280);
      later(function () {
        document.body.classList.remove("is-gloom", "is-banner");
        document.body.classList.add("is-crack", "is-burst", "is-secret-flip", "is-shock");
        revealBanner.textContent = "";
        drawHint.textContent = "ひびの向こうから、白い光が";
        startParticles("secret");
        danmakuMode = "secret";
      }, 1200);
      later(function () {
        revealBanner.textContent = "SECRET";
        document.body.classList.add("is-banner");
      }, 1750);
      later(finishReveal, 3100);
      return;
    }

    if (fortune.theme === "purple") {
      document.body.classList.add("reveal-purple");
      drawHint.textContent = "ねこがおみくじをふっています…";
      later(finishReveal, 1700);
      return;
    }

    drawHint.textContent = "ねこがおみくじをふっています…";
    later(finishReveal, 1700);
  }

  function draw() {
    if (drawing || !ready) return;
    askOrient();
    skippedReveal = false;
    clearRevealTimers();
    clearRevealClasses();
    clearDanmaku();
    setDrawing(true);
    showDraw();
    var boxRect = omikujiBox.getBoundingClientRect();
    var hintRect = drawHint.getBoundingClientRect();
    if (boxRect.top < 0 || hintRect.bottom > window.innerHeight) {
      drawHint.scrollIntoView({ block: "end", inline: "nearest" });
    }
    playReveal(drawFortune());
  }

  function onSkip(event) {
    if (!drawing || !skipArmed || !pendingFortune) return;
    if (event.target && event.target.closest && event.target.closest("a")) return;
    event.preventDefault();
    skippedReveal = true;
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

  function start() {
    renderKittenRow();
    drawBtn.disabled = true;
    fetch("fortunes.json")
      .then(function (res) {
        if (!res.ok) throw new Error("fortunes");
        return res.json();
      })
      .then(function (data) {
        fortunes = data;
        ready = catsReady() && Array.isArray(data.ranks);
        drawBtn.disabled = !ready;
        loadError.hidden = ready;
        if (ready && debug.active) draw();
      })
      .catch(function () {
        ready = false;
        drawBtn.disabled = true;
        loadError.hidden = false;
      });
  }

  drawBtn.addEventListener("click", draw);
  againBtn.addEventListener("click", draw);
  shareBtn.addEventListener("click", share);
  document.addEventListener("pointerup", onSkip);
  if (slip) {
    slip.addEventListener("pointermove", onPointerTilt);
    slip.addEventListener("pointerleave", function () {
      tiltPointerAt = 0;
    });
  }
  window.addEventListener("deviceorientation", onOrient);
  start();
})();
