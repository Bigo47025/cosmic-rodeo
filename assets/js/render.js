/* Cosmic Rodeo: drawing. All art is code-made pixel sprites (no image files). */
(function (root) {
  "use strict";
  var G = root.RodeoGame, SCALE = 3;
  var PAL = { a: "#dfe6f2", b: "#9aa7c0", c: "#5b6788", d: "#2c3552", g: "#6fe3b0", h: "#b9ffe0", y: "#ffd36b", o: "#ff8a3d", r: "#ff5b4f", k: "#1b1420", w: "#f4f1e8", n: "#8a5a3a", m: "#5e3a22", p: "#ffb3c7", t: "#2f8f5a", u: "#1f6a43", e: "#c78b55" };
  var SPR = {
    scout: ["....cccccccc....", "..ccbbbbbbbbcc..", ".cbbhhhggggbbbc.", "cbbbhggggggbbbbc", "ccccccccccccccc.", "..d.y..y..y.d...", "................", "................"].map(function (r) { return r.slice(0, 16); }),
    saucer: ["......bbbbbb......", "....bbhhhhhhbb....", "...bbhgggggghbb...", "..cbbbgggggbbbbc..", ".caaaaaaaaaaaaaac.", "cbbbbbbbbbbbbbbbbc", ".dccccccccccccccd.", "..yy..oo..oo..yy..", "...................", "..................."].map(function (r) { return r.slice(0, 18); }),
    cow: ["..............", "k.k.wwwwwwwww.", "wwwwwwwkkwwwwk", "wwkwwwkkkwwwk.", "ppwwwwwwwwkw..", "pwwwwwkwwwww..", "..wwwwwwwwww..", "..ww.ww..ww.w.", "..kk.kk..kk.k."],
    cowboy: ["........a...", "........a...", "..nnnn..a...", "..nmmn..a...", ".nnnnnn.a...", "...eeee.a...", "...ekek.a...", "...rrrr.e...", "..bbwwbbe...", "..bbwwbb....", "..bbwwbb....", "..yyyyyy....", "..cc..cc....", "..cc..cc....", ".nnn..nnn...", ".yy....yy..."],
    cactus: ["...tt...", "..tut.t.", ".ttut.tt", ".tuutttt", ".tuut.tu", "..tut..u", "..tut...", "..tut...", "..tut...", "..tut..."],
    heart: [".rr.rr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."]
  };
  var cache = {};
  function sprite(name) {
    if (cache[name]) return cache[name];
    var rows = SPR[name], w = Math.max.apply(null, rows.map(function (r) { return r.length; })), c = document.createElement("canvas"); c.width = w; c.height = rows.length;
    var x = c.getContext("2d");
    rows.forEach(function (r, y) { for (var i = 0; i < r.length; i++) { var ch = r[i]; if (ch !== "." && ch !== " " && PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1); } } });
    return cache[name] = c;
  }
  function flipped(name) {
    var k = name + "_f"; if (cache[k]) return cache[k];
    var s = sprite(name), c = document.createElement("canvas"); c.width = s.width; c.height = s.height; var x = c.getContext("2d"); x.translate(s.width, 0); x.scale(-1, 1); x.drawImage(s, 0, 0); return cache[k] = c;
  }

  var STARS = []; (function () { var r = G.newGame(99).rnd; for (var i = 0; i < 60; i++) STARS.push({ x: Math.floor(r() * G.W), y: Math.floor(r() * 120), p: r() * 6 }); })();
  var MESAS = [[10, 126, 60], [70, 136, 40], [150, 140, 34], [215, 122, 70], [270, 134, 44]];

  function draw(ctx, s, ui) {
    ctx.save(); ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.imageSmoothingEnabled = false;
    // sky bands
    var bands = ["#0a0e24", "#10163a", "#1a1f4d", "#2a2a5e", "#43336b", "#5c3a6e", "#7a4468", "#9a4f66", "#b45e62"];
    bands.forEach(function (c, i) { ctx.fillStyle = c; ctx.fillRect(0, i * 18, G.W, 19); });
    STARS.forEach(function (st) { if (Math.sin(s.t * 2 + st.p) > -0.6) { ctx.fillStyle = st.y > 80 ? "#c9b8d8" : "#fff"; ctx.fillRect(st.x, st.y, 1, 1); } });
    ctx.fillStyle = "#f2ecd0"; ctx.beginPath(); ctx.arc(236, 62, 12, 0, 6.283); ctx.fill(); ctx.fillStyle = "#d8d0b0"; ctx.fillRect(232, 58, 3, 3); ctx.fillRect(240, 66, 2, 2);
    ctx.fillStyle = "#3a2650"; MESAS.forEach(function (m) { ctx.fillRect(m[0], m[1] + 12, m[2], 150 - m[1] - 12); ctx.fillRect(m[0] + 3, m[1] + 6, m[2] - 6, 8); ctx.fillRect(m[0] + 6, m[1], m[2] - 14, 8); });
    ctx.fillStyle = "#2a1a3c"; ctx.fillRect(0, 150, G.W, 60);
    ctx.fillStyle = "#4a2d3a"; ctx.fillRect(0, G.GROUND + 2, G.W, G.H); ctx.fillStyle = "#6a4034"; ctx.fillRect(0, G.GROUND + 2, G.W, 2);
    ctx.drawImage(sprite("cactus"), 14, G.GROUND - 8); ctx.drawImage(sprite("cactus"), 292, G.GROUND - 8); ctx.drawImage(sprite("cactus"), 112, G.GROUND - 6);

    // beams
    s.ufos.forEach(function (u) { if (u.state === "beam") { var g = ctx.createLinearGradient(0, u.y, 0, G.GROUND); g.addColorStop(0, "rgba(255,230,140,.55)"); g.addColorStop(1, "rgba(255,230,140,.12)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(u.x - 3, u.y + 4); ctx.lineTo(u.x + 3, u.y + 4); ctx.lineTo(u.x + 12, G.GROUND + 4); ctx.lineTo(u.x - 12, G.GROUND + 4); ctx.fill(); } });
    // cows
    s.cows.forEach(function (c) { if (c.state === "gone") return; var img = c.dir > 0 ? flipped("cow") : sprite("cow"); var bob = c.state === "lift" ? Math.sin(s.t * 20) * 1 : 0; ctx.drawImage(img, Math.round(c.x - 7 + bob), Math.round(c.y - 9)); });
    // ufos
    s.ufos.forEach(function (u) { var sp = sprite(u.kind); ctx.globalAlpha = u.state === "flee" ? 0.85 : 1; ctx.drawImage(sp, Math.round(u.x - sp.width / 2), Math.round(u.y - sp.height / 2 + 1)); ctx.globalAlpha = 1; });
    // shots
    ctx.fillStyle = "#ff6b5e"; s.shots.forEach(function (e) { ctx.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 2, 2, 5); ctx.fillStyle = "#ffd0c8"; ctx.fillRect(Math.round(e.x), Math.round(e.y) - 2, 1, 2); ctx.fillStyle = "#ff6b5e"; });
    ctx.fillStyle = "#fff6c8"; s.bullets.forEach(function (b) { ctx.fillRect(Math.round(b.x) - 1, Math.round(b.y), 2, 5); });
    // player (blink while invulnerable)
    if (s.mode !== "over" && !(s.player.hit > 0 && Math.floor(s.t * 14) % 2)) { var cb = sprite("cowboy"); ctx.drawImage(cb, Math.round(s.player.x - 8), G.GROUND - 15); }
    // particles
    s.parts.forEach(function (q) { ctx.fillStyle = q.col; ctx.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); });
    hud(ctx, s, ui);
    ctx.restore();
  }

  function text(ctx, str, x, y, size, color, align) {
    ctx.font = "bold " + size + "px ui-monospace,Menlo,Consolas,monospace"; ctx.textAlign = align || "left"; ctx.textBaseline = "top";
    ctx.fillStyle = "#000"; ctx.fillText(str, x + 1, y + 1); ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function hud(ctx, s, ui) {
    text(ctx, "SCORE " + String(s.score).padStart(6, "0"), 6, 5, 9, "#fff6c8");
    text(ctx, "BEST " + String(Math.max(ui.best, s.score)).padStart(6, "0"), G.W / 2, 5, 9, "#9fd8ff", "center");
    text(ctx, "WAVE " + s.wave, G.W - 6, 5, 9, "#ffb86b", "right");
    for (var i = 0; i < s.lives; i++) ctx.drawImage(sprite("heart"), 6 + i * 9, 17);
    var left = G.alive(s).length; for (var j = 0; j < left; j++) ctx.drawImage(flipped("cow"), G.W - 20 - j * 15, 17);
    if (ui.mode === "play" && s.banner > 0 && s.mode === "play") text(ctx, "WAVE " + s.wave, G.W / 2, 78, 18, "#ffd36b", "center");
    if (s.mode === "clear") { text(ctx, "WAVE CLEARED", G.W / 2, 70, 16, "#7dffb2", "center"); text(ctx, "HERD BONUS +" + s.lastBonus, G.W / 2, 92, 10, "#fff6c8", "center"); }
    if (ui.mode === "title") { ctx.fillStyle = "rgba(6,8,20,.55)"; ctx.fillRect(0, 44, G.W, 100); text(ctx, "COSMIC RODEO", G.W / 2, 56, 26, "#ffd36b", "center"); text(ctx, "Defend the herd from the UFOs", G.W / 2, 88, 10, "#dfe6f2", "center"); if (Math.floor(ui.clock * 2) % 2) text(ctx, "PRESS SPACE OR TAP TO START", G.W / 2, 112, 10, "#7dffb2", "center"); text(ctx, "BEST " + ui.best, G.W / 2, 128, 8, "#9fd8ff", "center"); }
    if (ui.mode === "pause") { ctx.fillStyle = "rgba(6,8,20,.6)"; ctx.fillRect(0, 0, G.W, G.H); text(ctx, "PAUSED", G.W / 2, 82, 22, "#fff6c8", "center"); text(ctx, "Press P to resume", G.W / 2, 108, 9, "#dfe6f2", "center"); }
    if (ui.mode === "over") { ctx.fillStyle = "rgba(6,8,20,.65)"; ctx.fillRect(0, 50, G.W, 100); text(ctx, "GAME OVER", G.W / 2, 60, 24, "#ff7b6b", "center"); text(ctx, "SCORE " + s.score + (s.score >= ui.best && s.score > 0 ? "  NEW BEST!" : ""), G.W / 2, 92, 10, "#fff6c8", "center"); text(ctx, "WAVE " + s.wave + " · " + s.kills + " UFOS DOWN", G.W / 2, 108, 8, "#dfe6f2", "center"); if (Math.floor(ui.clock * 2) % 2) text(ctx, "PRESS SPACE OR TAP TO RIDE AGAIN", G.W / 2, 126, 9, "#7dffb2", "center"); }
  }

  root.RodeoRender = { draw: draw, SCALE: SCALE, sprite: sprite };
})(window);
