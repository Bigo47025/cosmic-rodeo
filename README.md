<div align="center">

<a href="https://bigo47025.github.io/cosmic-rodeo/"><img src="docs/demo.gif" alt="Cosmic Rodeo demo" width="100%"></a>

# Cosmic Rodeo

**A retro arcade game: shoot the saucers before they beam your cows into the sky.**

<a href="https://bigo47025.github.io/cosmic-rodeo/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-f59e0b?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="Canvas" src="https://img.shields.io/badge/Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<img alt="Web Audio" src="https://img.shields.io/badge/Web_Audio-8A2BE2?style=for-the-badge">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/cosmic-rodeo/)

</div>

A small retro arcade game. You are a cowboy defending the ranch: UFOs drift in at dusk to beam your cows into the sky, and you have a trusty rifle, three hearts and a lot of cactus. Shoot a saucer while it is holding a cow and the cow drops safely back to the field.

**[Play it now](https://bigo47025.github.io/cosmic-rodeo/)**

## Features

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
| <img src="docs/screenshots/title.png" width="300" alt="Title screen"> | <img src="docs/screenshots/gameover.png" width="300" alt="Game over screen"> | <img src="docs/screenshots/mobile.png" width="150" alt="Touch controls on a phone"> |

## How it works

### How it's built

There is nothing to install and no image or sound files. It is plain HTML, CSS and JavaScript.

- **Pixel art drawn by code.** Every sprite (cowboy, cow, saucer, scout, cactus, heart) is a few rows of letters, one letter per colour. A tiny function paints them onto a small canvas once, and the game scales them up with smoothing off. The sunset sky, stars, moon and mesas are drawn with the same neon-dusk palette as [Cosmic Generative Art](https://github.com/Bigo47025/cosmic-generative-art)
- **Sound from Web Audio.** Shots, hits, explosions, rescues and the game-over sting are short synthesized beeps made from oscillators when they are needed. Browsers only allow sound after a click or key press, so audio starts on your first input
- **Rules and drawing are separate.** `assets/js/game.js` holds all the rules with no page code in it, so the same file runs in the browser and in the Node tests. `assets/js/render.js` only draws. `assets/js/app.js` handles keys, touch, the game loop, sound and the high score
- **Fixed time step.** The game advances in exact 1/60-second steps however fast your screen refreshes, so it plays the same on every device
- **Repeatable.** A seeded random generator drives the game, so a given seed always plays out the same way, which makes it testable

```js
// assets/js/render.js: a sprite is rows of letters. "." is empty, every other letter is a colour from the palette.
cowboy: ["........a...", "........a...", "..nnnn..a...", "..nmmn..a...", ".nnnnnn.a...",
         "...eeee.a...", "...ekek.a...", "...rrrr.e...", "..bbwwbbe...", "..bbwwbb....", /* ...boots, spurs */ ]
```

| File | What it does |
| --- | --- |
| `index.html`, `assets/css/styles.css` | The page, the touch buttons and the how-to-play box |
| `assets/js/game.js` | The rules: waves, UFO behaviour, shooting, rescues, scoring, a tiny autopilot |
| `assets/js/render.js` | Code-drawn sprites, sky, HUD and screens |
| `assets/js/app.js` | Keyboard and touch input, the game loop, sound, pause and the saved best score |
| `tests/` | Node rule tests, a headless-Chrome play-through, and the screenshot script |

## Privacy

Everything runs in your browser. No accounts, no cookies, no tracking and no network requests after the page loads. The only thing saved is your best score and the sound on/off choice, in `localStorage` on your own device.

## Tech

- JavaScript
- HTML5 Canvas
- Web Audio API
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/cosmic-rodeo.git
cd cosmic-rodeo
```

```sh
python3 -m http.server 8813       # then open http://localhost:8813
node tests/game.test.js           # rule tests, no install needed
npm i puppeteer-core && node tests/browser.test.js http://localhost:8813/   # needs Chrome (set CHROME=/path)
```

## Project structure

```text
cosmic-rodeo/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js
│       ├── game.js
│       └── render.js
├── docs/
│   ├── screenshots/  # screenshots used in this README
│   │   ├── gameover.png
│   │   ├── gameplay.png
│   │   ├── mobile.png
│   │   └── title.png
│   ├── demo.gif  # short demo recording
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/  # automated tests
│   ├── browser.test.js
│   ├── game.test.js
│   └── shots.js
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
└── README.md
```

## License

Released under the [MIT License](LICENSE).
