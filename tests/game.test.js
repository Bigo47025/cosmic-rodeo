// node tests/game.test.js
const assert = require("assert"); const G = require("../assets/js/game.js"); let n = 0;
const t = (name, fn) => { fn(); n++; console.log("ok   " + name); };
const run = (s, secs, inp) => { for (let i = 0; i < secs * 60; i++) G.step(s, typeof inp === "function" ? inp(s) : inp || {}, 1 / 60); return s; };

t("a new game starts on wave 1 with 3 lives and 5 cows", () => { const s = G.newGame(1); assert.strictEqual(s.wave, 1); assert.strictEqual(s.lives, 3); assert.strictEqual(G.alive(s).length, 5); assert.strictEqual(s.mode, "play"); });
t("same seed plays out identically", () => { const a = run(G.newGame(5), 20, G.ai), b = run(G.newGame(5), 20, G.ai); assert.strictEqual(a.score, b.score); assert.strictEqual(a.ufos.length, b.ufos.length); });
t("player moves, is clamped to the screen, and fires at most 3 bullets", () => {
  const s = G.newGame(2); run(s, 5, { left: true }); assert.strictEqual(s.player.x, 10); run(s, 5, { right: true }); assert.strictEqual(s.player.x, G.W - 10);
  const f = G.newGame(2); run(f, 0.6, { fire: true }); assert.ok(f.bullets.length <= 3);
});
t("firing cooldown limits the rate of fire", () => { const s = G.newGame(3); let shots = 0; for (let i = 0; i < 60; i++) { G.step(s, { fire: true }, 1 / 60); } shots = s.events.filter(e => e === "shoot").length; assert.ok(shots >= 3 && shots <= 6, "shots " + shots); });
t("shooting a scout scores 10 and removes it", () => {
  const s = G.newGame(4); s.player.x = 130; s.ufos.push({ kind: "scout", hp: 1, x: s.player.x, y: 60, state: "seek", target: null, t: 0, speed: 0, lift: 24, shoot: 99 }); s.toSpawn = 5; s.spawnTimer = 99;
  const before = s.score; run(s, 1, { fire: true }); assert.strictEqual(s.score - before, 10); assert.strictEqual(s.ufos.length, 0); assert.strictEqual(s.kills, 1);
});
t("a saucer takes two hits and is worth 25", () => {
  const s = G.newGame(4); s.player.x = 130; s.ufos.push({ kind: "saucer", hp: 2, x: s.player.x, y: 60, state: "seek", target: null, t: 0, speed: 0, lift: 30, shoot: 99 }); s.toSpawn = 5; s.spawnTimer = 99;
  run(s, 0.45, { fire: true }); assert.ok(s.kills === 0 && s.ufos.length === 1 || s.kills === 1);
  run(s, 1.5, { fire: true }); assert.strictEqual(s.kills, 1); assert.strictEqual(s.score, 25);
});
t("an unopposed ufo abducts a cow", () => {
  const s = G.newGame(6); s.toSpawn = 0; s.ufos.push({ kind: "scout", hp: 1, x: 100, y: -10, state: "enter", target: null, t: 0, speed: 60, lift: 40, shoot: 99 });
  run(s, 14, {}); assert.ok(s.events.includes("lost"), "a cow was beamed up");
});
t("shooting the ufo mid-beam drops the cow safely for +50", () => {
  const s = G.newGame(6); s.toSpawn = 5; s.spawnTimer = 99;
  const cow = s.cows[2]; s.ufos.push({ kind: "scout", hp: 1, x: cow.x, y: 34, state: "beam", target: 2, t: 0, speed: 0, lift: 24, shoot: 99 }); cow.state = "lift"; cow.y = 100;
  s.player.x = cow.x; const before = s.score; run(s, 3, { fire: true });
  assert.strictEqual(cow.state, "graze"); assert.strictEqual(s.rescued, 1); assert.strictEqual(s.score - before, 10 + 50); assert.strictEqual(G.alive(s).length, 5);
});
t("losing all cows ends the game", () => { const s = G.newGame(7); s.cows.forEach(c => c.state = "gone"); G.step(s, {}, 1 / 60); assert.strictEqual(s.mode, "over"); });
t("losing all hearts ends the game", () => { const s = G.newGame(7); s.lives = 1; s.shots.push({ x: s.player.x, y: G.GROUND - 10 }); G.step(s, {}, 1 / 60); assert.strictEqual(s.lives, 0); assert.strictEqual(s.mode, "over"); });
t("a hit gives brief invulnerability", () => { const s = G.newGame(7); s.shots.push({ x: s.player.x, y: G.GROUND - 10 }); G.step(s, {}, 1 / 60); s.shots.push({ x: s.player.x, y: G.GROUND - 10 }); G.step(s, {}, 1 / 60); assert.strictEqual(s.lives, 2); });
t("clearing a wave pays the herd bonus then starts the next wave", () => {
  const s = G.newGame(8); s.toSpawn = 0; s.ufos = []; G.step(s, {}, 1 / 60); assert.strictEqual(s.mode, "clear"); assert.strictEqual(s.lastBonus, 500); assert.strictEqual(s.score, 500);
  run(s, 3, {}); assert.strictEqual(s.wave, 2); assert.strictEqual(s.mode, "play"); assert.ok(s.toSpawn > 0);
});
t("the autopilot survives the first waves and scores", () => { const s = run(G.newGame(9), 90, G.ai); assert.ok(s.wave >= 3, "wave " + s.wave); assert.ok(s.score > 500); assert.notStrictEqual(s.mode, "over"); });
t("difficulty ramps: later waves spawn more ufos", () => { const a = G.newGame(1); const b = G.newGame(1); G.startWave(b); G.startWave(b); assert.ok(b.toSpawn > a.toSpawn); });
console.log("\n" + n + " tests passed");
