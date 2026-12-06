/* Cosmic Rodeo: game rules. No DOM here, so the same code runs in the browser and in Node tests.
 * World is 320 x 200 "pixels". Everything is deterministic for a given seed. */
(function (root) {
  "use strict";
  var W = 320, H = 200, GROUND = 182, MAX_BULLETS = 3, COWS = 5;

  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function newGame(seed) {
    seed = seed == null ? (Date.now() & 0xffffff) : seed;
    var s = { seed: seed, rnd: mulberry32(seed), t: 0, mode: "play", score: 0, wave: 0, lives: 3, kills: 0, rescued: 0,
      player: { x: W / 2, cool: 0, hit: 0 }, bullets: [], shots: [], ufos: [], cows: [], parts: [], events: [],
      toSpawn: 0, spawnTimer: 1, clearTimer: 0, banner: 0, lastBonus: 0 };
    for (var i = 0; i < COWS; i++) s.cows.push({ id: i, x: 40 + i * 60, y: GROUND, state: "graze", dir: i % 2 ? 1 : -1, vy: 0, by: null, fell: 0 });
    startWave(s);
    return s;
  }

  function startWave(s) { s.wave++; s.toSpawn = Math.min(14, 3 + 2 * s.wave); s.spawnTimer = 1.2; s.banner = 2.2; s.mode = "play"; s.events.push("wave"); }

  function alive(s) { return s.cows.filter(function (c) { return c.state !== "gone"; }); }

  function spawnUfo(s) {
    var saucer = s.rnd() < Math.min(0.7, 0.12 + s.wave * 0.08);
    s.ufos.push({ kind: saucer ? "saucer" : "scout", hp: saucer ? 2 : 1, x: 20 + s.rnd() * (W - 40), y: -12, state: "enter", target: null, t: s.rnd() * 6,
      speed: (saucer ? 34 : 46) + s.wave * 3, lift: saucer ? 34 : 24, shoot: 1.5 + s.rnd() * 2, vx: 0 });
  }

  function burst(s, x, y, n, col) { for (var i = 0; i < n; i++) { var a = s.rnd() * 6.283, v = 20 + s.rnd() * 60; s.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, life: 0.4 + s.rnd() * 0.4, col: col }); } }

  function pickTarget(s, u) {
    var taken = {}; s.ufos.forEach(function (o) { if (o.target != null) taken[o.target] = 1; });
    var best = null, bd = 1e9;
    s.cows.forEach(function (c) { if (c.state === "graze" && !taken[c.id]) { var d = Math.abs(c.x - u.x); if (d < bd) { bd = d; best = c; } } });
    return best ? best.id : null;
  }

  function hitBox(u) { return u.kind === "saucer" ? { w: 20, h: 9 } : { w: 16, h: 8 }; }

  function killUfo(s, u) {
    s.score += u.kind === "saucer" ? 25 : 10; s.kills++; burst(s, u.x, u.y, 14, u.kind === "saucer" ? "#7dffb2" : "#ffd36b"); s.events.push("boom");
    if (u.state === "beam" && u.target != null) { var c = s.cows[u.target]; if (c.state === "lift") { c.state = "fall"; c.vy = 0; c.fell = GROUND - c.y; c.by = null; } }
  }

  function step(s, input, dt) {
    if (s.mode === "over") return s;
    dt = Math.min(dt, 0.05); s.t += dt; input = input || {};
    var p = s.player;
    if (s.mode === "play" || s.mode === "clear") {
      var dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      p.x = Math.max(10, Math.min(W - 10, p.x + dir * 120 * dt));
      p.cool -= dt; p.hit = Math.max(0, p.hit - dt);
      if (input.fire && p.cool <= 0 && s.bullets.length < MAX_BULLETS) { s.bullets.push({ x: p.x, y: GROUND - 12 }); p.cool = 0.2; s.events.push("shoot"); }
    }
    s.banner = Math.max(0, s.banner - dt);

    // spawning
    if (s.mode === "play" && s.toSpawn > 0) {
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0 && s.ufos.length < Math.min(5, 2 + s.wave)) { spawnUfo(s); s.toSpawn--; s.spawnTimer = Math.max(0.6, 2.2 - s.wave * 0.12); }
    }

    // bullets
    s.bullets.forEach(function (b) { b.y -= 230 * dt; });
    s.bullets = s.bullets.filter(function (b) {
      if (b.y < -6) return false;
      for (var i = 0; i < s.ufos.length; i++) {
        var u = s.ufos[i]; if (u.state === "flee" && u.y < -8) continue; var bx = hitBox(u);
        if (Math.abs(b.x - u.x) < bx.w / 2 + 1 && Math.abs(b.y - u.y) < bx.h / 2 + 3) { u.hp--; burst(s, b.x, b.y, 3, "#fff"); if (u.hp <= 0) { u.dead = true; killUfo(s, u); } else s.events.push("hit"); return false; }
      }
      return true;
    });
    s.ufos = s.ufos.filter(function (u) { return !u.dead; });

    // ufos
    s.ufos.forEach(function (u) {
      u.t += dt;
      if (u.state === "enter") { u.y += 40 * dt; if (u.y >= 26) { u.y = 26; u.state = "seek"; } }
      else if (u.state === "seek") {
        if (u.target == null) u.target = pickTarget(s, u);
        var c = u.target == null ? null : s.cows[u.target];
        if (c && c.state !== "graze") { u.target = null; c = null; }
        var tx = c ? c.x : W / 2 + Math.sin(u.t) * 100, dx = tx - u.x;
        u.x += Math.sign(dx) * Math.min(Math.abs(dx), u.speed * dt); u.y = 26 + Math.sin(u.t * 3) * 3;
        if (c && Math.abs(dx) < 2) { u.state = "beam"; c.state = "lift"; c.by = u; }
        if (!c && u.target == null && alive(s).length === 0) u.state = "flee";
      } else if (u.state === "beam") {
        var cw = s.cows[u.target]; u.y = 34 + Math.sin(u.t * 6) * 1;
        if (cw.state === "lift") { cw.y -= u.lift * dt; if (cw.y <= u.y + 8) { cw.state = "gone"; cw.by = null; u.state = "flee"; u.target = null; s.events.push("lost"); } }
      } else if (u.state === "flee") { u.y -= 70 * dt; if (u.y < -14) u.gone = true; }
      // enemy fire from wave 2
      if (s.wave >= 2 && (u.state === "seek" || u.state === "beam")) { u.shoot -= dt; if (u.shoot <= 0) { u.shoot = Math.max(1.4, 3.6 - s.wave * 0.2) + s.rnd() * 1.5; s.shots.push({ x: u.x, y: u.y + 6 }); } }
    });
    s.ufos = s.ufos.filter(function (u) { return !u.gone; });

    // cows
    s.cows.forEach(function (c) {
      if (c.state === "graze") { c.x += c.dir * 6 * dt; if (c.x < 12 || c.x > W - 12) { c.dir = -c.dir; c.x = Math.max(12, Math.min(W - 12, c.x)); } if (s.rnd() < dt * 0.15) c.dir = -c.dir; }
      else if (c.state === "fall") { c.vy += 140 * dt; c.y += c.vy * dt; if (c.y >= GROUND) { c.y = GROUND; c.state = "graze"; c.vy = 0; s.score += 50; s.rescued++; s.events.push("rescue"); } }
    });

    // enemy shots
    s.shots.forEach(function (e) { e.y += 70 * dt; });
    s.shots = s.shots.filter(function (e) {
      if (e.y > H) return false;
      if (p.hit <= 0 && e.y > GROUND - 14 && Math.abs(e.x - p.x) < 8) { s.lives--; p.hit = 1.5; burst(s, p.x, GROUND - 8, 12, "#ff6b5e"); s.events.push("hurt"); return false; }
      return true;
    });

    s.parts.forEach(function (q) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 80 * dt; q.life -= dt; });
    s.parts = s.parts.filter(function (q) { return q.life > 0; });

    // wave flow
    if (s.mode === "play" && s.toSpawn === 0 && s.ufos.length === 0) {
      s.mode = "clear"; s.clearTimer = 2.6; s.lastBonus = alive(s).length * 100; s.score += s.lastBonus; s.events.push("clear");
      var gone = s.cows.filter(function (c) { return c.state === "gone"; })[0];
      if (gone) { gone.state = "graze"; gone.y = GROUND; gone.x = 20 + s.rnd() * (W - 40); }
    } else if (s.mode === "clear") { s.clearTimer -= dt; if (s.clearTimer <= 0) startWave(s); }

    if (s.lives <= 0 || alive(s).length === 0) { s.mode = "over"; s.events.push("over"); }
    return s;
  }

  /** A simple autopilot, used for the title-screen demo and for tests. */
  function ai(s) {
    var p = s.player, best = null, bs = -1e9;
    s.ufos.forEach(function (u) { if (u.state === "flee") return; var sc = (u.state === "beam" ? 200 : 0) + u.y - Math.abs(u.x - p.x) * 0.2; if (sc > bs) { bs = sc; best = u; } });
    var tx = best ? best.x : W / 2, dx = tx - p.x;
    return { left: dx < -3, right: dx > 3, fire: !!best && Math.abs(dx) < 6 };
  }

  var api = { W: W, H: H, GROUND: GROUND, newGame: newGame, step: step, ai: ai, alive: alive, startWave: startWave };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.RodeoGame = api;
})(typeof window !== "undefined" ? window : globalThis);
