(function () {
  "use strict";

  var scene = document.getElementById("pack-scene");
  var pack = document.getElementById("pack");
  var lid = document.getElementById("pack-lid");
  var tear = document.getElementById("pack-tear");
  var card = document.getElementById("pack-card");
  var inner = document.getElementById("pack-card-inner");
  var front = document.getElementById("pack-card-front");
  var canvas = document.getElementById("pack-canvas");
  var hint = document.getElementById("pack-hint");
  var tapBtn = document.getElementById("pack-tap");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var playing = false;
  var torn = false;
  var dragging = false;
  var startX = 0;
  var progress = 0;
  var fortuneRef = null;
  var doneFn = null;
  var hideTimer = 0;
  var bits = [];
  var raf = 0;
  var lastTearSound = 0;

  function sfx(kind) {
    if (window.NekoMikuji && typeof window.NekoMikuji.playPack === "function") {
      window.NekoMikuji.playPack(kind);
    }
  }

  function sizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    var ctx = canvas.getContext("2d");
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, n) {
    var i;
    for (i = 0; i < n; i += 1) {
      bits.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 3.2,
        vy: -1.2 - Math.random() * 2.4,
        life: 1,
        color: ["#fff6d2", "#f3dd9a", "#ffd1e3", "#c7e6ff", "#ffffff"][i % 5]
      });
    }
    if (!raf) raf = window.requestAnimationFrame(tick);
  }

  function tick() {
    raf = 0;
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    bits = bits.filter(function (bit) {
      bit.x += bit.vx;
      bit.y += bit.vy;
      bit.vy += 0.08;
      bit.life -= 0.03;
      if (bit.life <= 0) return false;
      ctx.globalAlpha = Math.max(0, bit.life);
      ctx.fillStyle = bit.color;
      ctx.fillRect(bit.x, bit.y, 3, 3);
      return true;
    });
    ctx.globalAlpha = 1;
    if (bits.length) raf = window.requestAnimationFrame(tick);
  }

  function setTear(value) {
    progress = Math.max(0, Math.min(1, value));
    if (pack) pack.style.setProperty("--tear", progress.toFixed(3));
    if (lid) lid.style.transform = "translateX(" + (progress * 108).toFixed(1) + "%) rotate(" + (progress * 8).toFixed(1) + "deg)";
    if (tear) tear.style.width = (progress * 100).toFixed(1) + "%";
  }

  function fillFront(fortune) {
    if (!front || !fortune) return;
    var art = fortune.special ? fortune.special.src : fortune.pose;
    var title = fortune.special ? fortune.special.title : fortune.cat.name;
    front.innerHTML = "";
    front.setAttribute("data-theme", fortune.theme);
    var img = document.createElement("img");
    img.src = art;
    img.alt = "";
    var rank = document.createElement("p");
    rank.textContent = fortune.rank === "大凶" ? "大凶 SECRET" : fortune.rank;
    var name = document.createElement("strong");
    name.textContent = title;
    front.appendChild(img);
    front.appendChild(rank);
    front.appendChild(name);
  }

  function clearHideTimer() {
    if (hideTimer) window.clearTimeout(hideTimer);
    hideTimer = 0;
  }

  function hideOpenControls() {
    document.body.classList.add("is-pack-tearing");
    if (hint) hint.style.pointerEvents = "none";
    if (tapBtn) {
      tapBtn.style.pointerEvents = "none";
      tapBtn.disabled = true;
    }
    clearHideTimer();
    hideTimer = window.setTimeout(function () {
      hideTimer = 0;
      if (!document.body.classList.contains("is-pack-tearing")) return;
      if (hint) hint.hidden = true;
      if (tapBtn) tapBtn.hidden = true;
    }, reduceMotion ? 0 : 180);
  }

  function showOpenControls() {
    clearHideTimer();
    document.body.classList.remove("is-pack-tearing");
    if (hint) {
      hint.hidden = false;
      hint.style.pointerEvents = "";
    }
    if (tapBtn) {
      tapBtn.hidden = false;
      tapBtn.disabled = false;
      tapBtn.style.pointerEvents = "";
    }
  }

  function finish() {
    if (!playing) return;
    playing = false;
    clearHideTimer();
    if (scene) scene.hidden = true;
    document.body.classList.remove("is-pack", "is-pack-open", "is-pack-tearing");
    showOpenControls();
    var cb = doneFn;
    var fortune = fortuneRef;
    doneFn = null;
    fortuneRef = null;
    if (cb) cb(fortune);
  }

  function revealCard() {
    if (torn) return;
    torn = true;
    dragging = false;
    hideOpenControls();
    setTear(1);
    sfx("tear");
    if (pack) {
      var rect = pack.getBoundingClientRect();
      spawn(rect.left + rect.width * 0.7, rect.top + 18, 28);
    }
    document.body.classList.add("is-pack-open");
    if (card) card.hidden = false;
    if (inner) inner.classList.remove("is-flipped");
    sfx("slide");
    window.setTimeout(function () {
      if (inner) inner.classList.add("is-flipped");
      sfx("flip");
    }, reduceMotion ? 40 : 420);
    window.setTimeout(finish, reduceMotion ? 120 : 1280);
  }

  function onPointerDown(event) {
    if (!playing || torn) return;
    dragging = true;
    startX = event.clientX;
    hideOpenControls();
    if (pack && pack.setPointerCapture && event.pointerId != null) {
      try { pack.setPointerCapture(event.pointerId); } catch (err) {}
    }
  }

  function onPointerMove(event) {
    if (!playing || torn || !dragging || !pack) return;
    var rect = pack.getBoundingClientRect();
    var next = Math.max(progress, (event.clientX - startX) / Math.max(80, rect.width * 0.72));
    setTear(next);
    var now = Date.now();
    if (now - lastTearSound > 90 && next > 0.04) {
      lastTearSound = now;
      sfx("rip");
    }
    spawn(rect.left + rect.width * next, rect.top + 16, 2);
    if (next >= 0.78) revealCard();
  }

  function onPointerUp() {
    if (!dragging || torn) return;
    dragging = false;
    if (progress >= 0.45) revealCard();
    else {
      setTear(0);
      showOpenControls();
    }
  }

  function play(fortune, done) {
    if (!scene || !pack) {
      if (done) done(fortune);
      return;
    }
    fortuneRef = fortune;
    doneFn = done;
    playing = true;
    torn = false;
    dragging = false;
    progress = 0;
    bits = [];
    setTear(0);
    fillFront(fortune);
    if (card) card.hidden = true;
    if (inner) inner.classList.remove("is-flipped");
    scene.hidden = false;
    scene.setAttribute("data-theme", fortune.theme || "green");
    document.body.classList.add("is-pack");
    document.body.classList.remove("is-pack-open", "is-pack-tearing");
    showOpenControls();
    if (hint) hint.textContent = "パックの上を横になぞって破る";
    sizeCanvas();
    sfx("pack");
  }

  function skip() {
    if (!playing) return;
    if (!torn) revealCard();
    else finish();
  }

  if (pack) {
    pack.addEventListener("pointerdown", onPointerDown);
    pack.addEventListener("pointermove", onPointerMove);
    pack.addEventListener("pointerup", onPointerUp);
    pack.addEventListener("pointercancel", onPointerUp);
  }
  if (tapBtn) {
    tapBtn.addEventListener("click", function () {
      if (playing && !torn) revealCard();
    });
  }
  window.addEventListener("resize", function () {
    if (playing) sizeCanvas();
  });

  window.NekoPack = { play: play, skip: skip, playing: function () { return playing; } };
})();
