(function () {
  "use strict";

  var KEY = "neko-mikuji-zukan-v1";
  var CAT_ORDER = ["mashu", "niji", "chiffon", "kuro", "hachiware", "kijitora", "mocha"];
  var SLOTS = [
    { rank: "大吉", kind: "normal", theme: "purple" },
    { rank: "中吉", kind: "normal", theme: "red" },
    { rank: "吉", kind: "normal", theme: "green" },
    { rank: "小吉", kind: "normal", theme: "yellow" },
    { rank: "凶", kind: "normal", theme: "blue" },
    { rank: "超大吉", kind: "special", theme: "gold" },
    { rank: "極大吉", kind: "special", theme: "rainbow" },
    { rank: "大凶", kind: "secret", theme: "secret", variant: 1 },
    { rank: "大凶", kind: "secret", theme: "secret", variant: 2 },
    { rank: "大凶", kind: "secret", theme: "secret", variant: 3 }
  ];

  var panel = document.getElementById("zukan");
  var body = document.getElementById("zukan-body");
  var statsEl = document.getElementById("zukan-stats");
  var detail = document.getElementById("zukan-detail");
  var statusEl = document.getElementById("zukan-status");
  var codeEl = document.getElementById("zukan-code");
  var importEl = document.getElementById("zukan-import");
  var confettiEl = document.getElementById("zukan-confetti");
  var state = loadState();

  function cats() {
    return Array.isArray(window.NEKO_CATS) ? window.NEKO_CATS : [];
  }

  function catById(id) {
    var list = cats();
    for (var i = 0; i < list.length; i += 1) if (list[i].id === id) return list[i];
    return null;
  }

  function orderedCats() {
    return CAT_ORDER.map(catById).filter(Boolean);
  }

  function emptyState() {
    return { v: 1, draws: 0, items: {}, cheered: { cats: [], all: false } };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return emptyState();
      var data = JSON.parse(raw);
      if (!data || data.v !== 1 || typeof data.items !== "object") return emptyState();
      data.draws = Number(data.draws) || 0;
      data.cheered = data.cheered || { cats: [], all: false };
      data.cheered.cats = Array.isArray(data.cheered.cats) ? data.cheered.cats : [];
      return data;
    } catch (err) {
      return emptyState();
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {}
  }

  function slotKey(catId, slot) {
    return slot.kind === "secret" ? catId + "|大凶|" + slot.variant : catId + "|" + slot.rank;
  }

  function fortuneKey(fortune) {
    if (!fortune || !fortune.cat) return "";
    if (fortune.rank === "大凶") return fortune.cat.id + "|大凶|" + (fortune.variant || 1);
    if (SLOTS.some(function (slot) { return slot.rank === fortune.rank; })) {
      return fortune.cat.id + "|" + fortune.rank;
    }
    return "";
  }

  function specialList(cat, rank) {
    var key = rank === "超大吉" ? "chodaikichi" : rank === "極大吉" ? "gokudaikichi" : rank === "大凶" ? "daikyo" : "";
    var raw = key && cat && cat.special ? cat.special[key] : null;
    return Array.isArray(raw) ? raw : raw ? [raw] : [];
  }

  function slotArt(cat, slot) {
    if (slot.kind === "normal") return (cat.poses && cat.poses[0]) || "";
    var list = specialList(cat, slot.rank);
    var entry = slot.kind === "secret" ? list[slot.variant - 1] : list[0];
    return entry && entry.src ? entry.src : (cat.poses && cat.poses[0]) || "";
  }

  function slotTitle(cat, slot, got) {
    if (!got) return "？？？";
    if (slot.kind === "normal") return cat.name + "の" + slot.rank;
    var list = specialList(cat, slot.rank);
    var entry = slot.kind === "secret" ? list[slot.variant - 1] : list[0];
    return (entry && entry.title) || cat.name;
  }

  function todayIso() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
  }

  function catProgress(catId) {
    var got = 0;
    SLOTS.forEach(function (slot) {
      if (state.items[slotKey(catId, slot)]) got += 1;
    });
    return got;
  }

  function totalSlots() {
    return orderedCats().length * SLOTS.length;
  }

  function totalGot() {
    var n = 0;
    orderedCats().forEach(function (cat) {
      n += catProgress(cat.id);
    });
    return n;
  }

  function pct(got, all) {
    return all ? Math.round((got / all) * 100) : 0;
  }

  function render() {
    if (!body || !statsEl) return;
    var all = totalSlots();
    var got = totalGot();
    statsEl.textContent = "コンプリート " + pct(got, all) + "%（" + got + "/" + all + "）　これまで " + state.draws + "回";
    body.innerHTML = "";
    orderedCats().forEach(function (cat) {
      var section = document.createElement("section");
      section.className = "zukan-cat";
      var head = document.createElement("h3");
      var catGot = catProgress(cat.id);
      head.textContent = cat.name + "　" + pct(catGot, SLOTS.length) + "%";
      section.appendChild(head);
      var grid = document.createElement("div");
      grid.className = "zukan-grid";
      SLOTS.forEach(function (slot) {
        var key = slotKey(cat.id, slot);
        var item = state.items[key];
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "zukan-card" + (item ? " is-got" : " is-locked") + (item && slot.kind !== "normal" ? " is-holo" : "") + (item && slot.variant === 3 ? " is-ghost" : "");
        btn.setAttribute("data-theme", slot.theme);
        var img = document.createElement("img");
        img.alt = "";
        img.width = 96;
        img.height = 96;
        img.src = item ? slotArt(cat, slot) : (cat.poses && cat.poses[0]) || "";
        var label = document.createElement("span");
        label.textContent = item ? (slot.kind === "secret" ? "SECRET" : slot.rank) : "？？？";
        btn.appendChild(img);
        btn.appendChild(label);
        if (item) {
          btn.addEventListener("click", function () {
            openDetail(cat, slot, item);
          });
        } else {
          btn.disabled = true;
        }
        grid.appendChild(btn);
      });
      section.appendChild(grid);
      body.appendChild(section);
    });
  }

  var zukanTilt = document.getElementById("zukan-tilt");
  var zukanCard = document.getElementById("zukan-tcg");
  var zukanTiltOn = false;
  var zukanTiltX = 0;
  var zukanTiltY = 0;
  var zukanTargetX = 0;
  var zukanTargetY = 0;
  var zukanTiltFrame = 0;

  function tickZukanTilt() {
    if (!zukanTiltOn || !zukanTilt) return;
    zukanTiltX += (zukanTargetX - zukanTiltX) * 0.16;
    zukanTiltY += (zukanTargetY - zukanTiltY) * 0.16;
    zukanTilt.style.transform = "rotateX(" + zukanTiltX.toFixed(2) + "deg) rotateY(" + zukanTiltY.toFixed(2) + "deg)";
    if (zukanCard) {
      zukanCard.style.setProperty("--shine-x", (50 + zukanTiltY * 3.1).toFixed(1) + "%");
      zukanCard.style.setProperty("--shine-y", (40 - zukanTiltX * 3.2).toFixed(1) + "%");
    }
    zukanTiltFrame = window.requestAnimationFrame(tickZukanTilt);
  }

  function startZukanTilt() {
    zukanTiltOn = true;
    if (!zukanTiltFrame) zukanTiltFrame = window.requestAnimationFrame(tickZukanTilt);
  }

  function stopZukanTilt() {
    zukanTiltOn = false;
    if (zukanTiltFrame) window.cancelAnimationFrame(zukanTiltFrame);
    zukanTiltFrame = 0;
    zukanTiltX = 0;
    zukanTiltY = 0;
    zukanTargetX = 0;
    zukanTargetY = 0;
    if (zukanTilt) zukanTilt.style.transform = "";
  }

  function openDetail(cat, slot, item) {
    if (!detail) return;
    var photo = document.getElementById("zukan-detail-photo");
    var title = document.getElementById("zukan-detail-title");
    var meta = document.getElementById("zukan-detail-meta");
    photo.src = slotArt(cat, slot);
    photo.alt = slotTitle(cat, slot, true);
    title.textContent = slotTitle(cat, slot, true);
    meta.textContent = "はじめて " + item.first + "　" + item.count + "回";
    detail.hidden = false;
    detail.setAttribute("data-theme", slot.theme);
    detail.classList.add("is-holo");
    if (zukanCard) {
      zukanCard.setAttribute("data-theme", slot.theme);
      zukanCard.classList.toggle("is-fullart", slot.kind !== "normal");
      zukanCard.classList.add("is-holo");
      zukanCard.classList.toggle("is-ghost-secret", slot.variant === 3);
    }
    startZukanTilt();
  }

  function closeDetail() {
    if (detail) detail.hidden = true;
    stopZukanTilt();
  }

  function openPanel() {
    if (!panel) return;
    render();
    panel.hidden = false;
    document.body.classList.add("is-zukan");
    closeDetail();
  }

  function closePanel() {
    if (!panel) return;
    panel.hidden = true;
    document.body.classList.remove("is-zukan");
    closeDetail();
  }

  function burstConfetti() {
    if (!confettiEl) return;
    confettiEl.innerHTML = "";
    for (var i = 0; i < 28; i += 1) {
      var bit = document.createElement("span");
      bit.style.left = Math.random() * 100 + "%";
      bit.style.background = ["#f3dd9a", "#ff7ab8", "#7ad0ff", "#b8ff9a", "#fff"][i % 5];
      bit.style.animationDelay = Math.random() * 0.3 + "s";
      confettiEl.appendChild(bit);
    }
    window.setTimeout(function () {
      confettiEl.innerHTML = "";
    }, 1800);
  }

  function celebrate(kind) {
    burstConfetti();
    if (window.NekoMikuji) {
      if (window.NekoMikuji.playFanfare) window.NekoMikuji.playFanfare(kind === "all" ? "rainbow" : "gold");
      if (window.NekoMikuji.celebrateComments) window.NekoMikuji.celebrateComments();
    }
  }

  function maybeCheer(catId) {
    var catDone = catProgress(catId) === SLOTS.length;
    if (catDone && state.cheered.cats.indexOf(catId) === -1) {
      state.cheered.cats.push(catId);
      celebrate("cat");
    }
    if (totalGot() === totalSlots() && !state.cheered.all) {
      state.cheered.all = true;
      celebrate("all");
    }
  }

  function record(fortune) {
    var key = fortuneKey(fortune);
    if (!key) return;
    var item = state.items[key];
    var day = fortune.dateIso || todayIso();
    if (!item) state.items[key] = { first: day, count: 1 };
    else {
      item.count += 1;
      if (day < item.first) item.first = day;
    }
    state.draws += 1;
    maybeCheer(fortune.cat.id);
    saveState();
    if (panel && !panel.hidden) render();
  }

  function checksum(text) {
    var hash = 2166136261;
    for (var i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function exportCode() {
    var payload = { v: 1, d: state.draws, i: {} };
    Object.keys(state.items).forEach(function (key) {
      var item = state.items[key];
      payload.i[key] = [item.first, item.count];
    });
    if (window.NekoPity && typeof window.NekoPity.count === "function") {
      payload.p = window.NekoPity.count();
    }
    var json = JSON.stringify(payload);
    var packed = btoa(unescape(encodeURIComponent(json)));
    return "NM1." + packed + "." + checksum(packed);
  }

  function friendlyError(message) {
    if (statusEl) statusEl.textContent = message;
  }

  function importCode(raw) {
    var text = String(raw || "").trim().replace(/\s+/g, "");
    if (!text) {
      friendlyError("コードが空です。コピーした文字を貼ってください。");
      return;
    }
    var parts = text.split(".");
    if (parts.length !== 3 || parts[0] !== "NM1") {
      friendlyError("コードの形が違うようです。にゃん図鑑の引き継ぎコードを貼ってください。");
      return;
    }
    if (checksum(parts[1]) !== parts[2]) {
      friendlyError("コードが途中で欠けているか、書き写しミスがありそうです。もう一度コピーしてください。");
      return;
    }
    var data;
    try {
      data = JSON.parse(decodeURIComponent(escape(atob(parts[1]))));
    } catch (err) {
      friendlyError("コードを読めませんでした。欠けていないか確かめてください。");
      return;
    }
    if (!data || data.v !== 1 || !data.i || typeof data.i !== "object") {
      friendlyError("このコードは、今の図鑑では使えません。");
      return;
    }
    Object.keys(data.i).forEach(function (key) {
      var pair = data.i[key];
      if (!pair || !pair[0]) return;
      var incoming = { first: String(pair[0]), count: Math.max(1, Number(pair[1]) || 1) };
      var current = state.items[key];
      if (!current) state.items[key] = incoming;
      else {
        current.count = Math.max(current.count, incoming.count);
        if (incoming.first < current.first) current.first = incoming.first;
      }
    });
    state.draws = Math.max(state.draws, Number(data.d) || 0);
    if (data.p != null && window.NekoPity && typeof window.NekoPity.merge === "function") {
      window.NekoPity.merge(Number(data.p) || 0);
    }
    orderedCats().forEach(function (cat) {
      if (catProgress(cat.id) === SLOTS.length && state.cheered.cats.indexOf(cat.id) === -1) {
        state.cheered.cats.push(cat.id);
      }
    });
    if (totalGot() === totalSlots()) state.cheered.all = true;
    saveState();
    render();
    friendlyError("図鑑を合体しました。");
  }

  function copyCode() {
    var code = exportCode();
    if (codeEl) {
      codeEl.hidden = false;
      codeEl.textContent = code;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(
        function () { friendlyError("引き継ぎコードをコピーしました。"); },
        function () { friendlyError("下のコードを長押ししてコピーしてください。"); }
      );
    } else {
      friendlyError("下のコードを長押ししてコピーしてください。");
    }
  }

  window.NekoZukan = { record: record, open: openPanel };

  var homeBtn = document.getElementById("zukan-open-home");
  var resultBtn = document.getElementById("zukan-open-result");
  if (homeBtn) homeBtn.addEventListener("click", openPanel);
  if (resultBtn) resultBtn.addEventListener("click", openPanel);
  var closeBtn = document.getElementById("zukan-close");
  if (closeBtn) closeBtn.addEventListener("click", closePanel);
  var detailClose = document.getElementById("zukan-detail-close");
  if (detailClose) detailClose.addEventListener("click", closeDetail);
  if (zukanCard) {
    zukanCard.addEventListener("pointermove", function (event) {
      if (!zukanTiltOn) return;
      var rect = zukanCard.getBoundingClientRect();
      var px = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      var py = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      zukanTargetY = px * 16;
      zukanTargetX = -py * 12;
    });
    zukanCard.addEventListener("pointerleave", function () {
      zukanTargetX = 0;
      zukanTargetY = 0;
    });
  }
  var exportBtn = document.getElementById("zukan-export");
  if (exportBtn) exportBtn.addEventListener("click", copyCode);
  var importBtn = document.getElementById("zukan-import-btn");
  if (importBtn) {
    importBtn.addEventListener("click", function () {
      importCode(importEl ? importEl.value : "");
    });
  }
  if (panel) {
    panel.addEventListener("click", function (event) {
      if (event.target === panel) closePanel();
    });
  }

  try {
    if (new URLSearchParams(window.location.search).get("zukan") === "1") openPanel();
  } catch (err) {}
})();
