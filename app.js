/* Cosmic Rodeo: input, loop, sound, high score. */
(function () {
  "use strict";
  var G = window.RodeoGame, R = window.RodeoRender;
  var canvas = document.getElementById("c"), ctx = canvas.getContext("2d");
  var BEST_KEY = "cosmic-rodeo:v1:best";
  var ui = { mode: "title", best: 0, clock: 0, muted: false };
  try { ui.best = parseInt(localStorage.getItem(BEST_KEY), 10) || 0; ui.muted = localStorage.getItem("cosmic-rodeo:v1:muted") === "1"; } catch (e) {}
  var game = G.newGame(), keys = { left: false, right: false, fire: false }, touch = { left: false, right: false, fire: false };

  /* sound: tiny synthesized blips, created on first interaction */
  var ac = null;
  function beep(freq, dur, type, vol, slide) {
    if (ui.muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      var o = ac.createOscillator(), g = ac.createGain(); o.type = type || "square"; o.frequency.value = freq;
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), ac.currentTime + dur);
      g.gain.value = vol || 0.04; g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
    } catch (e) {}
  }
  var SFX = { shoot: [880, 0.07, "square", 0.025, 0.5], hit: [300, 0.06, "square", 0.04], boom: [160, 0.28, "sawtooth", 0.05, 0.3], lost: [420, 0.5, "triangle", 0.05, 0.25], rescue: [520, 0.25, "triangle", 0.05, 2], hurt: [120, 0.35, "sawtooth", 0.06, 0.4], clear: [660, 0.4, "triangle", 0.05, 1.8], wave: [330, 0.2, "square", 0.03, 1.5], over: [200, 0.9, "sawtooth", 0.06, 0.2] };
  function play(events) { if (ui.mode !== "play") { events.length = 0; return; } events.forEach(function (e) { var a = SFX[e]; if (a) beep.apply(null, a); }); events.length = 0; }

  function start() { game = G.newGame(); ui.mode = "play"; }
  function endGame() { ui.mode = "over"; if (game.score > ui.best) { ui.best = game.score; try { localStorage.setItem(BEST_KEY, String(ui.best)); } catch (e) {} } }

  function press(action) {
    if (action === "fire" || action === "start") { if (ui.mode === "title" || ui.mode === "over") { start(); return; } }
    if (action === "pause") { if (ui.mode === "play") ui.mode = "pause"; else if (ui.mode === "pause") ui.mode = "play"; }
  }

  var MAP = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "fire", ArrowUp: "fire", KeyW: "fire" };
  window.addEventListener("keydown", function (e) {
    if (e.code === "KeyP" || e.code === "Escape") { press("pause"); e.preventDefault(); return; }
    if (e.code === "KeyM") { ui.muted = !ui.muted; try { localStorage.setItem("cosmic-rodeo:v1:muted", ui.muted ? "1" : "0"); } catch (x) {} syncMute(); return; }
    var a = MAP[e.code]; if (!a) return; e.preventDefault();
    if (!keys[a] && a === "fire") press("fire"); keys[a] = true;
  });
  window.addEventListener("keyup", function (e) { var a = MAP[e.code]; if (a) keys[a] = false; });
  window.addEventListener("blur", function () { keys.left = keys.right = keys.fire = false; if (ui.mode === "play") ui.mode = "pause"; });

  [].forEach.call(document.querySelectorAll("[data-hold]"), function (b) {
    var a = b.dataset.hold;
    function on(e) { e.preventDefault(); touch[a] = true; b.classList.add("down"); if (a === "fire") press("fire"); try { b.setPointerCapture(e.pointerId); } catch (x) {} }
    function off(e) { e.preventDefault(); touch[a] = false; b.classList.remove("down"); }
    b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointercancel", off); b.addEventListener("lostpointercapture", off);
  });
  canvas.addEventListener("pointerdown", function () { if (ui.mode === "title" || ui.mode === "over") start(); else if (ui.mode === "pause") ui.mode = "play"; });
  document.getElementById("pauseBtn").addEventListener("click", function () { press("pause"); });
  var muteBtn = document.getElementById("muteBtn"); function syncMute() { muteBtn.textContent = ui.muted ? "Sound: off" : "Sound: on"; muteBtn.setAttribute("aria-pressed", String(ui.muted)); }
  muteBtn.addEventListener("click", function () { ui.muted = !ui.muted; try { localStorage.setItem("cosmic-rodeo:v1:muted", ui.muted ? "1" : "0"); } catch (x) {} syncMute(); });
  syncMute();

  var last = performance.now(), acc = 0, STEP = 1 / 60;
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now; ui.clock += dt;
    if (ui.mode === "play") {
      acc += dt;
      while (acc >= STEP) { G.step(game, { left: keys.left || touch.left, right: keys.right || touch.right, fire: keys.fire || touch.fire }, STEP); acc -= STEP; }
      play(game.events); if (game.mode === "over") endGame();
    } else if (ui.mode === "title") {
      /* attract mode: the autopilot plays behind the title */
      acc += dt; while (acc >= STEP) { G.step(game, G.ai(game), STEP); acc -= STEP; } game.events.length = 0; if (game.mode === "over") game = G.newGame();
    } else { acc = 0; }
    R.draw(ctx, game, ui);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* debug hook used by the tests */
  window.__rodeo = { get game() { return game; }, ui: ui, start: start };
})();
