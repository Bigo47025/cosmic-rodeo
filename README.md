<div align="center">

![Cosmic Rodeo: a cowboy shoots UFOs over a desert ranch at dusk](docs/gameplay.png)

[![Play](https://img.shields.io/badge/Play-GitHub_Pages-ff4fa8?style=flat-square&labelColor=0a0620)](https://bigo47025.github.io/cosmic-rodeo/)
[![No downloads](https://img.shields.io/badge/Runs-in_your_browser-4fe3ff?style=flat-square&labelColor=0a0620)](#privacy)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=0a0620)](LICENSE)

</div>

# Cosmic Rodeo

A small retro arcade game. You are a cowboy defending the ranch: UFOs drift in at dusk to beam your cows into the sky, and you have a trusty rifle, three hearts and a lot of cactus. Shoot a saucer while it is holding a cow and the cow drops safely back to the field.

**[Play it now](https://bigo47025.github.io/cosmic-rodeo/)**

## How to play

- **Move**: <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd>. **Fire**: <kbd>Space</kbd>. **Pause**: <kbd>P</kbd>. **Mute**: <kbd>M</kbd>
- **On a phone or tablet**: big on-screen ◀ FIRE ▶ buttons appear automatically
- Scouts are small and fast; saucers are bigger, take two hits and are worth more
- Shoot a UFO that is beaming up a cow and the cow falls back to the field for a **+50 rescue bonus**
- **Clear a wave** for a herd bonus of 100 points per cow still on the ranch. One lost cow wanders back each wave
- **From wave 2 the UFOs shoot back.** Lose all three hearts, or every cow, and it is game over
- Each wave brings more UFOs and they get faster, up to a cap
- Your **best score is saved** in your browser (`localStorage`) and shown on screen

## Screenshots

| Title screen (an autopilot plays behind it) | Game over | On a phone |
| :---: | :---: | :---: |
| <img src="docs/title.png" width="300" alt="Title screen"> | <img src="docs/gameover.png" width="300" alt="Game over screen"> | <img src="docs/mobile.png" width="150" alt="Touch controls on a phone"> |

## How it's built

There is nothing to install and no image or sound files. It is plain HTML, CSS and JavaScript.

- **Pixel art drawn by code.** Every sprite (cowboy, cow, saucer, scout, cactus, heart) is a few rows of letters, one letter per colour. A tiny function paints them onto a small canvas once, and the game scales them up with smoothing off. The sunset sky, stars, moon and mesas are drawn with the same neon-dusk palette as [Cosmic Generative Art](https://github.com/Bigo47025/cosmic-generative-art)
- **Sound from Web Audio.** Shots, hits, explosions, rescues and the game-over sting are short synthesized beeps made from oscillators when they are needed. Browsers only allow sound after a click or key press, so audio starts on your first input
- **Rules and drawing are separate.** `game.js` holds all the rules with no page code in it, so the same file runs in the browser and in the Node tests. `render.js` only draws. `app.js` handles keys, touch, the game loop, sound and the high score
- **Fixed time step.** The game advances in exact 1/60-second steps however fast your screen refreshes, so it plays the same on every device
- **Repeatable.** A seeded random generator drives the game, so a given seed always plays out the same way, which makes it testable

```js
// render.js: a sprite is rows of letters. "." is empty, every other letter is a colour from the palette.
cowboy: ["........a...", "........a...", "..nnnn..a...", "..nmmn..a...", ".nnnnnn.a...",
         "...eeee.a...", "...ekek.a...", "...rrrr.e...", "..bbwwbbe...", "..bbwwbb....", /* ...boots, spurs */ ]
```

| File | What it does |
| --- | --- |
| `index.html`, `styles.css` | The page, the touch buttons and the how-to-play box |
| `game.js` | The rules: waves, UFO behaviour, shooting, rescues, scoring, a tiny autopilot |
| `render.js` | Code-drawn sprites, sky, HUD and screens |
| `app.js` | Keyboard and touch input, the game loop, sound, pause and the saved best score |
| `tests/` | Node rule tests, a headless-Chrome play-through, and the screenshot script |

## Privacy

Everything runs in your browser. No accounts, no cookies, no tracking and no network requests after the page loads. The only thing saved is your best score and the sound on/off choice, in `localStorage` on your own device.

## Run it yourself

```sh
python3 -m http.server 8813       # then open http://localhost:8813
node tests/game.test.js           # rule tests, no install needed
npm i puppeteer-core && node tests/browser.test.js http://localhost:8813/   # needs Chrome (set CHROME=/path)
```

## License

[MIT](LICENSE)
