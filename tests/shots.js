const puppeteer=require('puppeteer-core');
const launch=()=>puppeteer.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-gpu','--autoplay-policy=no-user-gesture-required']});
const page=async(b,w,h,sc)=>{const p=await b.newPage();await p.setViewport({width:w,height:h,deviceScaleFactor:sc});p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));p.on('console',m=>m.type()==='error'&&p.errors.push(m.text()));return p;};
// Takes the README screenshots: node tests/shots.js [baseUrl] [outDir]
const base=process.argv[2]||'http://localhost:8813/', out=process.argv[3]||'docs';
const clip={x:50,y:100,width:1000,height:640};
(async()=>{const b=await launch();let p=await page(b,1100,1000,1.5);
await p.goto(base,{waitUntil:'networkidle0'}); await p.evaluate(()=>localStorage.clear()); await p.reload({waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,2500));
await p.screenshot({path:out+'/title.png',clip:{x:50,y:0,width:1000,height:760}});
await p.keyboard.press('Space');
await p.evaluate(()=>{const o=window.__rodeo,G=window.RodeoGame;o.game=G.newGame(21);let best=0;
 for(let i=0;i<60*120;i++){G.step(o.game,G.ai(o.game),1/60);const g=o.game;if(g.wave>=3&&g.mode==='play'&&g.ufos.some(u=>u.state==='beam')&&g.ufos.length>=3&&g.bullets.length>=1&&g.shots.length>=1)break;}});
await new Promise(r=>setTimeout(r,80));
await p.evaluate(()=>{window.__rodeo.ui.mode='pause'}); // freeze the frame
await p.evaluate(()=>{window.__rodeo.ui.mode='play';});
await p.screenshot({path:out+'/gameplay.png',clip:{x:50,y:0,width:1000,height:760}});
await p.evaluate(()=>{const o=window.__rodeo;o.game.lives=0;}); await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:out+'/gameover.png',clip:{x:50,y:0,width:1000,height:760}});
await p.close(); p=await page(b,420,900,2);
await p.goto(base,{waitUntil:'networkidle0'});
await p.keyboard.press('Space'); await new Promise(r=>setTimeout(r,1500));
await p.evaluate(()=>{document.querySelector('.pad').style.display='grid'});
await p.screenshot({path:out+'/mobile.png'});
console.log(p.errors);await b.close()})()
