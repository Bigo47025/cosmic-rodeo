// node tests/browser.test.js [url]   (needs puppeteer-core and Chrome)
const puppeteer = require("puppeteer-core");
const URL_ = process.argv[2] || "http://localhost:8802/";
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error("FAIL: " + m); } else console.log("ok   " + m); };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-gpu", "--autoplay-policy=no-user-gesture-required"] });
  const p = await b.newPage(); await p.setViewport({ width: 1100, height: 1000 });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => m.type() === "error" && errs.push(m.text())); p.on("requestfailed", r => errs.push("reqfail " + r.url()));
  await p.goto(URL_, { waitUntil: "networkidle0" }); await p.evaluate(() => localStorage.clear()); await p.reload({ waitUntil: "networkidle0" });
  const mode = () => p.evaluate(() => window.__rodeo.ui.mode);
  ok((await mode()) === "title", "starts on the title screen with the attract-mode demo");
  ok(await p.evaluate(() => { const c = document.getElementById("c"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4000) if (d[i] + d[i + 1] + d[i + 2] > 30) n++; return n > 20; }), "canvas is drawing something");
  await p.keyboard.press("Space"); ok((await mode()) === "play", "Space starts the game");
  const x0 = await p.evaluate(() => window.__rodeo.game.player.x);
  await p.keyboard.down("ArrowLeft"); await wait(400); await p.keyboard.up("ArrowLeft");
  const x1 = await p.evaluate(() => window.__rodeo.game.player.x); ok(x1 < x0 - 20, "left arrow moves the cowboy (" + x0.toFixed(0) + " to " + x1.toFixed(0) + ")");
  await p.keyboard.down("ArrowRight"); await wait(300); await p.keyboard.up("ArrowRight");
  ok((await p.evaluate(() => window.__rodeo.game.player.x)) > x1 + 15, "right arrow moves it back");
  await p.keyboard.down("Space"); await wait(120); const fired = await p.evaluate(() => window.__rodeo.game.bullets.length); await p.keyboard.up("Space");
  ok(fired > 0, "space fires a bullet (" + fired + " in flight)");
  await p.keyboard.press("KeyP"); ok((await mode()) === "pause", "P pauses");
  const tPause = await p.evaluate(() => window.__rodeo.game.t); await wait(300);
  ok((await p.evaluate(() => window.__rodeo.game.t)) === tPause, "the game clock is frozen while paused");
  await p.keyboard.press("KeyP"); ok((await mode()) === "play", "P resumes");

  // touch buttons
  const fire = await p.$('[data-hold="fire"]'); await p.evaluate(() => { document.querySelector(".pad").style.display = "grid"; });
  await wait(300); const bx = await fire.boundingBox(); await p.mouse.move(bx.x + 10, bx.y + 10); await p.mouse.down(); await wait(120);
  const touched = await p.evaluate(() => window.__rodeo.game.bullets.length); ok(touched > 0 && (await fire.evaluate(e => e.classList.contains("down"))), "on-screen FIRE responds to a pointer press"); await p.mouse.up();

  // fast-forward with the autopilot, then die to test game over + high score
  await p.evaluate(() => { const o = window.__rodeo, G = window.RodeoGame; for (let i = 0; i < 60 * 20; i++) G.step(o.game, G.ai(o.game), 1 / 60); });
  const sc = await p.evaluate(() => window.__rodeo.game.score); ok(sc > 200, "autopilot scored " + sc);
  await p.evaluate(() => { window.__rodeo.game.lives = 0; }); await wait(300);
  ok((await mode()) === "over", "losing the last heart shows game over");
  const best = await p.evaluate(() => +localStorage.getItem("cosmic-rodeo:v1:best")); ok(best > 0 && best >= sc, "best score saved to localStorage (" + best + ")");
  await p.reload({ waitUntil: "networkidle0" }); ok((await p.evaluate(() => window.__rodeo.ui.best)) === best, "best score survives a reload");
  await p.keyboard.press("Space"); ok((await mode()) === "play" && (await p.evaluate(() => window.__rodeo.game.score)) === 0, "restart gives a fresh game");
  await p.click("#muteBtn"); ok((await p.evaluate(() => window.__rodeo.ui.muted)) === true, "mute toggle works");
  ok(errs.length === 0, "no console or page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); process.exit(fails ? 1 : 0);
})();
