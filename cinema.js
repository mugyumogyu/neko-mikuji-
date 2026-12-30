(function () {
  "use strict";

  var COLORS = {
    blue: "#4aa3ff",
    yellow: "#ffe27a",
    green: "#5dffb0",
    red: "#ff6b6b",
    purple: "#c9a0ff",
    gold: "#ffd24a",
    rainbow: "#ff7ad9",
    ash: "#c5c8ce"
  };
  var STEP_COLORS = ["blue", "yellow", "green", "red", "purple", "gold", "rainbow"];
  var RANK_STEP = { 凶: 0, 小吉: 1, 吉: 2, 中吉: 3, 大吉: 4, 超大吉: 5, 極大吉: 6 };

  var overlay = null;
  var sky = null;
  var fx = null;
  var gl = null;
  var quad = null;
  var skyProg = null;
  var raf = 0;
  var playing = false;
  var startedAt = 0;
  var doneFn = null;
  var fortuneRef = null;
  var plan = null;
  var faceImg = null;
  var fired = {};

  function canPlay() {
    try {
      var c = document.createElement("canvas");
      return Boolean(c.getContext("2d"));
    } catch (err) {
      return false;
    }
  }

  function ensureDom() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "cinema";
    overlay.id = "cinema";
    overlay.hidden = true;
    overlay.setAttribute("aria-hidden", "true");
    sky = document.createElement("canvas");
    sky.className = "cinema-canvas";
    fx = document.createElement("canvas");
    fx.className = "cinema-trail";
    overlay.appendChild(sky);
    overlay.appendChild(fx);
    var skip = document.createElement("p");
    skip.className = "cinema-skip";
    skip.textContent = "タップでスキップ";
    overlay.appendChild(skip);
    document.body.appendChild(overlay);
  }

  function initGl() {
    gl = sky.getContext("webgl", { alpha: false, antialias: false }) || sky.getContext("experimental-webgl");
    if (!gl) return false;
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    skyProg = gl.createProgram();
    gl.attachShader(skyProg, sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=a*0.5+0.5;gl_Position=vec4(a,0.0,1.0);}"));
    gl.attachShader(skyProg, sh(gl.FRAGMENT_SHADER,
      "precision mediump float;varying vec2 v;uniform float uTime;uniform float uMode;uniform float uFlash;" +
      "void main(){vec3 night=mix(vec3(0.02,0.03,0.08),vec3(0.07,0.09,0.18),v.y);" +
      "vec3 day=mix(vec3(0.22,0.55,0.98),vec3(0.62,0.86,1.0),v.y);" +
      "vec3 mist=mix(vec3(0.12,0.16,0.24),vec3(0.28,0.32,0.4),v.y);" +
      "vec3 col=uMode<0.5?night:(uMode<1.5?vec3(0.0):(uMode<2.5?day:(uMode<3.5?mist:vec3(0.02,0.02,0.04))));" +
      "float cloud=smoothstep(0.4,0.85,sin(v.x*7.0+uTime)*0.5+0.5)*0.16;" +
      "if(uMode>0.5&&uMode<1.5)col=vec3(0.0);else col+=cloud*(uMode>2.5?0.4:1.0);" +
      "col=mix(col,vec3(1.0),uFlash);gl_FragColor=vec4(col,1.0);}"));
    gl.linkProgram(skyProg);
    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    return true;
  }

  function resize() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.floor(window.innerWidth * dpr);
    var h = Math.floor(window.innerHeight * dpr);
    if (sky.width !== w || sky.height !== h) {
      sky.width = w;
      sky.height = h;
      fx.width = w;
      fx.height = h;
    }
    if (gl) gl.viewport(0, 0, w, h);
  }

  function drawSky(t, mode, flash) {
    if (gl && skyProg) {
      gl.useProgram(skyProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      var a = gl.getAttribLocation(skyProg, "a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(gl.getUniformLocation(skyProg, "uTime"), t);
      gl.uniform1f(gl.getUniformLocation(skyProg, "uMode"), mode);
      gl.uniform1f(gl.getUniformLocation(skyProg, "uFlash"), flash);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }
    var ctx = sky.getContext("2d");
    ctx.fillStyle = mode < 0.5 ? "#070b16" : mode < 1.5 ? "#000" : mode < 2.5 ? "#4d97f5" : mode < 3.5 ? "#2a3140" : "#050508";
    ctx.fillRect(0, 0, sky.width, sky.height);
  }

  function sfx(kind, step) {
    var api = window.NekoMikuji;
    if (!api || !api.tone) return;
    if (api.unlockAudio) api.unlockAudio();
    if (kind === "rumble") api.tone("sawtooth", 46, 0.8, 0.12, 30);
    else if (kind === "heart") api.tone("sine", 68, 0.12, 0.15, 40);
    else if (kind === "glint") api.tone("sine", 1500, 0.08, 0.08, 2300);
    else if (kind === "wind") api.tone("triangle", 220, 0.55, 0.07, 80);
    else if (kind === "chime") api.tone("sine", 520 + (step || 0) * 90, 0.16, 0.12, 780 + (step || 0) * 110);
    else if (kind === "whoosh") api.tone("sawtooth", 160, 0.4, 0.1, 50);
    else if (kind === "reverse") api.tone("triangle", 90, 0.5, 0.1, 280);
    else if (kind === "impact") {
      api.tone("sine", 80, 0.3, 0.22, 36);
      api.tone("square", 200, 0.12, 0.1, 70);
    } else if (kind === "fizzle") api.tone("sine", 160, 0.35, 0.08, 60);
  }

  function buildPlan(fortune) {
    var rank = fortune.rank;
    var secret = rank === "大凶";
    var goku = rank === "極大吉";
    var target = secret ? -1 : RANK_STEP[rank];
    var steps = [];
    var t = goku ? 2.35 : 0.42;
    var gap = goku || rank === "超大吉" ? 0.46 : 0.4;
    var i;
    if (secret) {
      steps.push({ at: t + 0.2, color: "ash", stall: false });
    } else {
      for (i = 0; i <= target; i += 1) {
        var stall = !fortune.pity && target >= 3 && i < target && Math.random() < 0.25;
        steps.push({ at: t, color: STEP_COLORS[i], stall: stall });
        t += gap + (stall ? 0.38 : 0);
      }
    }
    var fallEnd = t + 0.15;
    var plungeEnd = fallEnd + (secret ? 0.45 : 0.55);
    var vortexEnd = plungeEnd + (goku || rank === "超大吉" ? 0.8 : 0.5);
    var end = vortexEnd + 0.38;
    return {
      secret: secret,
      goku: goku,
      target: target,
      steps: steps,
      introEnd: goku ? 2.35 : 0.42,
      fallEnd: fallEnd,
      plungeEnd: plungeEnd,
      vortexEnd: vortexEnd,
      end: end,
      color: secret ? "ash" : STEP_COLORS[Math.max(0, target)]
    };
  }

  function currentStep(t) {
    var color = plan.secret ? "ash" : "blue";
    var popAt = -10;
    var stepIndex = 0;
    for (var i = 0; i < plan.steps.length; i += 1) {
      if (t >= plan.steps[i].at) {
        color = plan.steps[i].color;
        popAt = plan.steps[i].at;
        stepIndex = i;
      }
    }
    return { color: color, pop: Math.max(0, 1 - (t - popAt) / 0.2), stepIndex: stepIndex };
  }

  function drawCrystal(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.78, -r * 0.2);
    ctx.lineTo(r * 0.5, r * 0.85);
    ctx.lineTo(-r * 0.5, r * 0.85);
    ctx.lineTo(-r * 0.78, -r * 0.2);
    ctx.closePath();
    if (color === "rainbow") {
      var g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, "#ff7ad9");
      g.addColorStop(0.35, "#ffe27a");
      g.addColorStop(0.7, "#7ad0ff");
      g.addColorStop(1, "#c9a0ff");
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = COLORS[color] || "#fff";
    }
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = Math.max(2, r * 0.06);
    ctx.stroke();
    if (faceImg && faceImg.complete && r > 18) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = alpha * 0.55;
      ctx.drawImage(faceImg, -r * 0.34, -r * 0.34, r * 0.68, r * 0.68);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTrail(ctx, x, y, r, color, t) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < 14; i += 1) {
      var p = i / 13;
      var wave = Math.sin(t * 9 + p * 7) * (10 + p * 28);
      var hue = color === "rainbow" ? (p * 280 + t * 70) % 360 : 0;
      ctx.fillStyle = color === "rainbow" ? "hsla(" + hue + ",95%,65%,0.55)" : COLORS[color];
      ctx.globalAlpha = 0.18 + (1 - p) * 0.35;
      ctx.beginPath();
      ctx.arc(x + wave, y - r - p * r * 3.2, r * (0.35 + p * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function once(key, fn) {
    if (fired[key]) return;
    fired[key] = true;
    fn();
  }

  function frame(now) {
    if (!playing) return;
    var t = (now - startedAt) / 1000;
    if (t >= plan.end) {
      stop(true);
      return;
    }
    resize();
    var w = fx.width;
    var h = fx.height;
    var ctx = fx.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    var mode = 2;
    var flash = 0;
    if (plan.goku && t < 1.0) mode = 0;
    else if (plan.goku && t < 2.2) mode = 1;
    else if (plan.goku && t < 2.35) flash = 1;
    else if (t >= plan.fallEnd && t < plan.plungeEnd) mode = 3;
    else if (t >= plan.plungeEnd && t < plan.vortexEnd) mode = 4;
    drawSky(t, mode, flash);

    if (plan.goku && t < 1.0) {
      once("rumble", function () { sfx("rumble"); });
      ctx.fillStyle = "rgba(180,190,210,0.18)";
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * (0.78 - t * 0.2), w * 0.55, h * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (plan.goku && t >= 1.0 && t < 2.2) {
      once("bgm-cut", function () {
        if (window.NekoMikuji && window.NekoMikuji.setBgmMode) window.NekoMikuji.setBgmMode("silent", 0.03);
      });
      once("heart", function () { sfx("heart"); });
      if (t > 1.55) once("glint", function () { sfx("glint"); });
    }
    if (plan.goku && t >= 2.2) {
      once("bgm-duck", function () {
        if (window.NekoMikuji && window.NekoMikuji.setBgmMode) window.NekoMikuji.setBgmMode("duck", 0.12);
      });
    }
    if (plan.goku && t >= 2.2 && t < plan.introEnd + 0.7) {
      once("fire", function () { sfx("whoosh"); });
      for (var f = 0; f < 4; f += 1) {
        ctx.fillStyle = f % 2 ? "rgba(255,170,210,0.55)" : "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.arc(w * (0.2 + f * 0.2), h * 0.22, 18 + (t % 0.4) * 40, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    var step = currentStep(t);
    if (t >= plan.introEnd && t < plan.plungeEnd) {
      once("wind", function () { sfx("wind"); });
      var fallT = Math.min(1, (t - plan.introEnd) / Math.max(0.2, plan.fallEnd - plan.introEnd));
      var plungeT = t < plan.fallEnd ? 0 : Math.min(1, (t - plan.fallEnd) / Math.max(0.2, plan.plungeEnd - plan.fallEnd));
      var cx = w * 0.5;
      var cy;
      var rad;
      if (t < plan.introEnd + 0.35) {
        var openT = (t - plan.introEnd) / 0.35;
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.beginPath();
        ctx.ellipse(cx, h * 0.78, w * 0.42, h * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        cy = h * (0.62 + openT * 0.12);
        rad = 16;
      } else if (plungeT <= 0) {
        cy = h * (0.22 + fallT * 0.38);
        rad = 22 + fallT * 46;
      } else {
        cy = h * (0.6 + plungeT * 0.22);
        rad = Math.max(4, 68 * (1 - plungeT));
      }
      if (plan.secret && plungeT > 0.4) ctx.globalAlpha = 1 - (plungeT - 0.4) / 0.6;
      drawTrail(ctx, cx, cy, rad, step.color, t);
      drawCrystal(ctx, cx, cy, rad, step.color, ctx.globalAlpha);
      ctx.globalAlpha = 1;
      if (step.pop > 0) {
        var pr = rad * (0.4 + (1 - step.pop) * 1.5);
        ctx.strokeStyle = "rgba(255,255,255," + step.pop + ")";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cx, cy, pr, 0, Math.PI * 2);
        ctx.stroke();
        once("step" + step.stepIndex, function () {
          sfx(plan.secret ? "fizzle" : "chime", step.stepIndex);
          if (window.NekoMikuji && window.NekoMikuji.catsReact) window.NekoMikuji.catsReact("step");
          if (step.color === "gold" || step.color === "rainbow") {
            if (window.NekoMikuji && window.NekoMikuji.playSakibare) {
              window.NekoMikuji.playSakibare(step.color === "rainbow" ? "goku" : "cho");
            }
          }
        });
      }
      for (var s = 0; s < 22; s += 1) {
        var sy = ((t * 420 + s * 47) % (h + 40)) - 20;
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fillRect(w * ((s * 0.17) % 1), sy, 2, 10);
      }
      if (window.NekoMeteor && window.NekoMeteor.maybeCameo) window.NekoMeteor.maybeCameo(fortuneRef, t, plan);
    }

    if (t >= plan.plungeEnd && t < plan.vortexEnd) {
      once("vortex", function () { sfx("rumble"); sfx("reverse"); });
      var vt = (t - plan.plungeEnd) / Math.max(0.2, plan.vortexEnd - plan.plungeEnd);
      var n = plan.goku || fortuneRef.rank === "超大吉" ? 28 : 14;
      for (var o = 0; o < n; o += 1) {
        var ang = t * 4 + o;
        var dist = (1 - vt) * Math.min(w, h) * 0.38;
        var ox = w * 0.5 + Math.cos(ang) * dist;
        var oy = h * 0.5 + Math.sin(ang) * dist * 0.7;
        ctx.fillStyle = plan.color === "rainbow" ? "hsl(" + ((o * 30 + t * 80) % 360) + ",95%,65%)" : COLORS[plan.color];
        ctx.beginPath();
        ctx.arc(ox, oy, 5 + (1 - vt) * 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255," + (0.3 + vt * 0.7) + ")";
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, 8 + vt * 18, 0, Math.PI * 2);
      ctx.fill();
    }

    if (t >= plan.vortexEnd) {
      once("flare", function () {
        sfx(plan.secret ? "fizzle" : "impact");
        if (!plan.secret) {
          document.body.classList.remove("is-meteor-shake");
          void document.body.offsetWidth;
          document.body.classList.add("is-meteor-shake");
        }
      });
      var ft = Math.min(1, (t - plan.vortexEnd) / 0.28);
      if (plan.secret) {
        ctx.fillStyle = "rgba(8,8,10," + (0.35 + ft * 0.5) + ")";
        ctx.fillRect(0, 0, w, h);
      } else {
        var flareH = 10 + ft * 28;
        var glow = ctx.createLinearGradient(0, h * 0.5 - 40, 0, h * 0.5 + 40);
        glow.addColorStop(0, "rgba(255,255,255,0)");
        glow.addColorStop(0.5, "rgba(255,255,255," + (0.85 - ft * 0.2) + ")");
        glow.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(w * 0.5 - (w * ft) / 2, h * 0.5 - 40, w * ft, 80);
        ctx.fillStyle = "rgba(255,255,255," + (1 - ft * 0.25) + ")";
        ctx.fillRect(w * 0.5 - (w * ft) / 2, h * 0.5 - flareH / 2, w * ft, flareH);
      }
    }

    raf = window.requestAnimationFrame(frame);
  }

  function play(fortune, done) {
    ensureDom();
    fortuneRef = fortune;
    doneFn = done;
    plan = buildPlan(fortune);
    fired = {};
    faceImg = null;
    var src = fortune && (fortune.pose || (fortune.cat && fortune.cat.poses && fortune.cat.poses[0]));
    if (src) {
      faceImg = new Image();
      faceImg.src = src;
    }
    overlay.hidden = false;
    document.body.classList.add("is-cinema");
    if (!gl) initGl();
    playing = true;
    startedAt = performance.now();
    raf = window.requestAnimationFrame(frame);
    return true;
  }

  function stop(finished) {
    playing = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    if (overlay) overlay.hidden = true;
    document.body.classList.remove("is-cinema", "is-meteor-shake");
    if (window.NekoMeteor && window.NekoMeteor.hideCameos) window.NekoMeteor.hideCameos();
    var cb = doneFn;
    var fortune = fortuneRef;
    doneFn = null;
    fortuneRef = null;
    if (finished && cb) cb(fortune);
  }

  function skip() {
    if (!playing) return;
    stop(true);
  }

  window.NekoCinema = { canPlay: canPlay, play: play, skip: skip, playing: function () { return playing; } };
})();
