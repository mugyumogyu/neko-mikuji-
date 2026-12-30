(function () {
  "use strict";

  var STEPS = [
    { rank: "凶", color: "blue" },
    { rank: "小吉", color: "yellow" },
    { rank: "吉", color: "green" },
    { rank: "中吉", color: "red" },
    { rank: "大吉", color: "purple" },
    { rank: "超大吉", color: "gold" },
    { rank: "極大吉", color: "rainbow" }
  ];
  var layer = document.getElementById("meteor-layer");
  var meteor = document.getElementById("meteor");
  var flash = document.getElementById("meteor-flash");
  var shock = document.getElementById("meteor-shock");
  var star = document.getElementById("shooting-star");
  var alien = document.getElementById("alien-peek");
  var ufo = document.getElementById("ufo");
  var banner = document.getElementById("chance-banner");
  var timers = [];
  var playing = false;
  var skipArmed = false;
  var pending = null;
  var doneFn = null;
  var bannerTimer = 0;

  function later(fn, ms) {
    var id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }

  function chance(pct) {
    return Math.random() * 100 < pct;
  }

  function rankIndex(rank) {
    for (var i = 0; i < STEPS.length; i += 1) if (STEPS[i].rank === rank) return i;
    return -1;
  }

  function cameoRates(rank) {
    if (rank === "極大吉") return { star: 70, alien: 50, ufo: 60 };
    if (rank === "超大吉") return { star: 55, alien: 40, ufo: 40 };
    if (rank === "大吉") return { star: 35, alien: 25, ufo: 12 };
    if (rank === "中吉") return { star: 15, alien: 8, ufo: 3 };
    if (rank === "大凶") return { star: 5, alien: 3, ufo: 20 };
    return { star: 5, alien: 3, ufo: 1 };
  }

  function pickCameos(rank) {
    var rates = cameoRates(rank);
    var picked = {
      star: chance(rates.star),
      alien: chance(rates.alien),
      ufo: chance(rates.ufo)
    };
    var top = rank === "超大吉" || rank === "極大吉";
    if (!top && picked.star && picked.alien && picked.ufo) {
      picked.star = false;
      picked.alien = false;
    }
    return picked;
  }

  function sfx(kind, step) {
    var api = window.NekoMikuji;
    if (!api || !api.tone) return;
    if (kind === "step") api.tone("sawtooth", 220 + step * 90, 0.16, 0.12, 420 + step * 140);
    else if (kind === "star") api.tone("sine", 880, 0.28, 0.1, 1480);
    else if (kind === "alien") {
      api.tone("square", 320, 0.12, 0.08, 180);
      api.tone("triangle", 540, 0.18, 0.07, 260);
    } else if (kind === "ufo") {
      api.tone("sawtooth", 180, 0.4, 0.1, 90);
      api.tone("sine", 640, 0.35, 0.08, 220);
    } else if (kind === "crash") api.tone("triangle", 140, 0.22, 0.16, 60);
    else if (kind === "fizzle") api.tone("sine", 180, 0.4, 0.08, 70);
  }

  function comments(fortune, lines) {
    var api = window.NekoMikuji;
    if (api && api.startDanmaku) api.startDanmaku(fortune, 1600, "egg");
    var root = document.getElementById("danmaku");
    if (!root) return;
    lines.forEach(function (text, index) {
      later(function () {
        var el = document.createElement("span");
        el.className = "danmaku-item";
        el.textContent = text;
        el.style.top = 12 + (index % 5) * 14 + "%";
        el.style.animationDuration = "2.2s";
        root.appendChild(el);
        later(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 2200);
      }, index * 180);
    });
  }

  function showBanner(text, big) {
    if (!banner) return;
    if (bannerTimer) window.clearTimeout(bannerTimer);
    banner.hidden = false;
    banner.textContent = text;
    banner.classList.toggle("is-big", Boolean(big));
    bannerTimer = window.setTimeout(function () {
      banner.hidden = true;
      bannerTimer = 0;
    }, 1100);
  }

  function pulse(step) {
    if (flash) {
      flash.classList.remove("is-on");
      void flash.offsetWidth;
      flash.classList.add("is-on");
    }
    if (shock) {
      shock.classList.remove("is-on");
      void shock.offsetWidth;
      shock.classList.add("is-on");
    }
    document.body.classList.remove("is-meteor-shake");
    void document.body.offsetWidth;
    document.body.classList.add("is-meteor-shake");
    if (meteor) meteor.setAttribute("data-step", String(step));
  }

  function setColor(color) {
    if (meteor) meteor.setAttribute("data-color", color);
  }

  function hideCameos() {
    if (star) star.hidden = true;
    if (alien) alien.hidden = true;
    if (ufo) ufo.hidden = true;
    if (banner) banner.hidden = true;
  }

  function runCameo(kind, fortune) {
    if (kind === "star" && star) {
      star.hidden = false;
      star.classList.remove("is-fly");
      void star.offsetWidth;
      star.classList.add("is-fly");
      sfx("star");
      showBanner("チャンスアップ！", false);
      comments(fortune, ["流れ星☆", "チャンスアップ！", "これはチャンス"]);
    } else if (kind === "alien" && alien) {
      alien.hidden = false;
      alien.classList.remove("is-peek");
      void alien.offsetWidth;
      alien.classList.add("is-peek");
      sfx("alien");
      showBanner("チャンスアップ！", false);
      comments(fortune, ["宇宙人いた", "ワレワレハ…", "チャンスアップ！"]);
    } else if (kind === "ufo" && ufo) {
      ufo.hidden = false;
      ufo.classList.remove("is-fly");
      void ufo.offsetWidth;
      ufo.classList.add("is-fly");
      sfx("ufo");
      showBanner("大チャンスアップ！！", true);
      comments(fortune, ["UFOきたぁぁ", "大チャンスアップ！！", "これは激アツ"]);
    }
  }

  function finish() {
    playing = false;
    skipArmed = false;
    hideCameos();
    if (layer) layer.hidden = true;
    document.body.classList.remove("is-meteor-shake", "is-meteor");
    var cb = doneFn;
    var fortune = pending;
    doneFn = null;
    pending = null;
    if (cb) cb(fortune);
  }

  var cameoPlan = null;

  function maybeCameo(fortune, t, cinemaPlan) {
    if (!fortune || !cinemaPlan) return;
    if (!cameoPlan || cameoPlan.rank !== fortune.rank || cameoPlan.started !== cinemaPlan) {
      cameoPlan = { rank: fortune.rank, started: cinemaPlan, picked: pickCameos(fortune.rank), shown: {} };
    }
    if (layer) layer.hidden = false;
    var fallStart = cinemaPlan.introEnd;
    if (cameoPlan.picked.star && !cameoPlan.shown.star && t > fallStart + 0.2) {
      cameoPlan.shown.star = true;
      runCameo("star", fortune);
    }
    if (cameoPlan.picked.alien && !cameoPlan.shown.alien && t > fallStart + 0.55) {
      cameoPlan.shown.alien = true;
      runCameo("alien", fortune);
    }
    if (cameoPlan.picked.ufo && !cameoPlan.shown.ufo && t > fallStart + 0.9) {
      cameoPlan.shown.ufo = true;
      runCameo("ufo", fortune);
    }
  }

  function play(fortune, done) {
    if (!fortune) {
      if (done) done(fortune);
      return;
    }
    clearTimers();
    playing = true;
    skipArmed = false;
    pending = fortune;
    doneFn = done;
    later(function () { skipArmed = true; }, 480);
    hideCameos();
    cameoPlan = null;
    if (window.NekoCinema && window.NekoCinema.canPlay && window.NekoCinema.canPlay()) {
      if (layer) layer.hidden = false;
      document.body.classList.add("is-meteor");
      if (meteor) meteor.hidden = true;
      window.NekoCinema.play(fortune, function () {
        if (meteor) meteor.hidden = false;
        finish();
      });
      return;
    }
    if (!layer || !meteor) {
      finish();
      return;
    }
    meteor.hidden = false;
    layer.hidden = false;
    document.body.classList.add("is-meteor");
    var secret = fortune.rank === "大凶";
    var target = secret ? -1 : rankIndex(fortune.rank);
    var cameos = pickCameos(fortune.rank);
    var steps = secret ? 2 : Math.max(1, target + 1);
    var base = secret ? 2200 : fortune.rank === "極大吉" ? 5000 : fortune.rank === "超大吉" ? 4200 : fortune.rank === "大吉" ? 3400 : 2200;
    var stalls = [];
    var extra = 0;
    var i;
    for (i = 0; i < steps; i += 1) {
      var stall = !secret && target >= 3 && i < target && chance(25);
      stalls.push(stall);
      if (stall) extra += 520;
    }
    var gap = Math.max(240, Math.floor((base - 780) / steps));
    setColor(secret ? "ash" : "blue");
    meteor.classList.remove("is-fall", "is-crash", "is-fizzle");
    void meteor.offsetWidth;
    meteor.classList.add("is-fall");
    comments(fortune, secret ? ["白い流れ星？", "あれ…"] : ["隕石きた", "色が変わる？"]);

    var t = 360;
    for (i = 0; i < steps; i += 1) {
      (function (step) {
        later(function () {
          if (!playing) return;
          if (secret) {
            setColor("ash");
            pulse(step);
            sfx("fizzle", step);
            comments(fortune, ["しょぼん", "灰色のまま…"]);
            return;
          }
          setColor(STEPS[step].color);
          pulse(step);
          sfx("step", step);
          comments(fortune, [STEPS[step].rank + "色！", "まだ上がる？", "きたきた"]);
          if (STEPS[step].color === "gold" || STEPS[step].color === "rainbow") {
            if (window.NekoMikuji && window.NekoMikuji.playSakibare) {
              window.NekoMikuji.playSakibare(STEPS[step].color === "rainbow" ? "goku" : "cho");
            }
          }
        }, t);
      })(i);
      t += gap + (stalls[i] ? 520 : 0);
    }

    var crashAt = t + 80;
    var endAt = crashAt + 420;
    if (cameos.star) later(function () { if (playing) runCameo("star", fortune); }, Math.min(crashAt - 500, 700));
    if (cameos.alien) later(function () { if (playing) runCameo("alien", fortune); }, Math.min(crashAt - 420, 1200));
    if (cameos.ufo) later(function () { if (playing) runCameo("ufo", fortune); }, Math.min(crashAt - 360, 1600));

    later(function () {
      if (!playing) return;
      var rareCinema = fortune.rank === "極大吉" || fortune.rank === "超大吉";
      if (rareCinema && window.NekoCinema && window.NekoCinema.canPlay && window.NekoCinema.canPlay()) {
        hideCameos();
        if (layer) layer.hidden = true;
        document.body.classList.remove("is-meteor-shake", "is-meteor");
        if (window.NekoCinema.play(fortune, function () { finish(); })) return;
      }
      meteor.classList.add(secret ? "is-fizzle" : "is-crash");
      sfx(secret ? "fizzle" : "crash");
      pulse(steps);
      later(function () {
        finish();
      }, 420);
    }, crashAt);
  }

  function skip() {
    if (window.NekoCinema && window.NekoCinema.playing && window.NekoCinema.playing()) {
      window.NekoCinema.skip();
      return;
    }
    if (!playing || !skipArmed) return;
    clearTimers();
    finish();
  }

  window.NekoMeteor = { play: play, skip: skip, maybeCameo: maybeCameo, hideCameos: hideCameos };

  document.addEventListener("pointerup", function (event) {
    if (!playing) return;
    if (event.target && event.target.closest && event.target.closest("#sound-toggle, #zukan, .zukan-open")) return;
    if (window.NekoCinema && window.NekoCinema.playing && window.NekoCinema.playing()) {
      window.NekoCinema.skip();
      return;
    }
    skip();
  });
})();
