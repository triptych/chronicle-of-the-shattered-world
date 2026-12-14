// Browser smoke test: drives the real game in headless Chromium with software WebGPU
// (SwiftShader via Vulkan) through every region, a fight, death, and every menu.
// Fails on any console error or warning (including a model or audio file that fails to load),
// GPU validation error, blank frame, missing Meshy models or wrong HUD state.
// Run: npm run test:browser   (needs Playwright + Chromium; screenshots go to tests/browser/out/)
// ONLY=<regex> runs just the matching scenarios, e.g. ONLY=touch or ONLY='fresh|quests'.
const { chromium } = require('playwright');
const fs = require('fs');
const http = require('http');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.argv[2] || path.join(__dirname, 'out');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wgsl': 'text/plain', '.png': 'image/png', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
fs.mkdirSync(OUT, { recursive: true });
const base = (o = {}) => ({ version: 1, time: 100, scene: 'village',
  player: { x: 0, z: 4, hp: 100, maxHp: 100, stamina: 100, ...(o.player || {}) },
  world: { restored: true, villageLevel: 1 }, quest: { stage: 2 },
  inventory: { shards: 0, coins: 50, materials: { timber: 20, stone: 10, ore: 6, crystal: 6, essence: 4, fiber: 8, parts: 4 }, items: {}, weapons: [{ id: 'wayfarer_blade', xp: 0, equipped: true }] },
  pickups: [{ id: 0, x: -12, z: 2, taken: true }, { id: 1, x: 11, z: -10, taken: true }, { id: 2, x: 16, z: 12, taken: true }],
  settlement: { width: 10, height: 10, buildings: [], residents: [], level: 0, starterGranted: true },
  ...o });
const scenarios = [
  // A new journey: the intro storybook, then Tallow's first lesson (walk), which moves on to the next (look)
  // once Rowan has walked; the gold arrow points at the nearest memory shard.
  { name: 'fresh-village', save: null, intro: true, steps: [{ wait: 600, text: '#tutorial-hint strong' }, { text: '#objective .label' }, { key: 'KeyW', ms: 1800 }, { wait: 800, text: '#tutorial-hint strong', shot: 'tutorial' }],
    expectFloor: 'Hearthvale', expectTexts: ['Walking', 'Looking around', 'Find the memory shards (0/3)'], expectQuest: 'A Light in the Ruins' },
  // The Chronicle (C): side quests are listed; following one moves the HUD card and arrow to it.
  { name: 'quests', save: base(), steps: [{ wait: 400 }, { key: 'KeyC', ms: 60 }, { wait: 400, shot: 'log', text: '#quest-content' }, { click: '#quest-content button:not([disabled])' }, { wait: 200 }, { key: 'KeyC', ms: 60 }, { wait: 500, text: '#objective .label' }],
    expectFloor: 'Hearthvale', expectTexts: ['Side quests', 'A Hearth for Someone', 'Reward: 20 crowns', 'Completed (2)'], expectQuest: 'A Hearth for Someone' },
  { name: 'vault', save: base({ player: { x: 0, z: -24 } }), steps: [{ key: 'KeyF', ms: 100 }, { wait: 600 }, { key: 'KeyW', ms: 1500 }, { key: 'KeyJ', ms: 1500 }], expectFloor: 'Memory Vault', expectToast: 'The Memory Vault remembers you.' },
  { name: 'vault-fight', save: base({ player: { x: 0, z: -24 }, inventory: { shards: 0, coins: 50, materials: { timber: 0, stone: 0, ore: 0, crystal: 4, essence: 2, fiber: 4, parts: 2 }, items: { lumen_bomb: 2 }, weapons: [{ id: 'wayfarer_blade', xp: 0, equipped: true }] } }),
    steps: [{ key: 'KeyF', ms: 100 }, { wait: 500 }, { key: 'KeyW', ms: 2900 }, { key: 'KeyT', ms: 60 }, { key: 'KeyG', ms: 60 }, { wait: 200, toast: 1 }, ...Array.from({ length: 8 }, () => [{ key: 'KeyJ', ms: 900 }, { wait: 150, toast: 1 }]).flat()],
    expectFloor: 'Memory Vault', expectToast: 'Vault Guardian defeated' },
  { name: 'forest', save: base({ player: { x: -29, z: 17 } }), steps: [{ key: 'KeyF', ms: 100 }, { wait: 600 }, { key: 'KeyW', ms: 1200 }], expectFloor: 'Whisperwood Forest' },
  { name: 'past', save: base({ quest: { stage: 3 }, player: { x: 0, z: 15 } }), steps: [{ key: 'KeyF', ms: 100 }, { wait: 600 }], expectFloor: 'Hearthvale — Past' },
  { name: 'citadel', save: base({ quest: { stage: 3 }, timeline: { era: 'present', met: true, planted: true, rewarded: true }, player: { x: 27, z: 19 } }), steps: [{ key: 'KeyF', ms: 100 }, { wait: 600 }, { key: 'KeyW', ms: 1500 }, { key: 'KeyH', ms: 100 }, { key: 'KeyJ', ms: 800 }], expectFloor: 'Clockwork Citadel', expectToast: 'Your blade feels light here' },
  { name: 'death', save: base({ player: { x: 0, z: -24, hp: 5 } }), steps: [{ key: 'KeyF', ms: 100 }, { wait: 500 }, { key: 'KeyW', ms: 2900 }, { key: 'KeyJ', ms: 50 }, { key: 'KeyW', ms: 1200 }, { waitToast: 'You awaken beside the waystone' }, { wait: 300 }], expectFloor: 'Hearthvale', expectHpAbove: 99 },
  { name: 'regen', save: base({ player: { x: 0, z: 4, hp: 50 } }), steps: [{ wait: 3000 }], expectFloor: 'Hearthvale', expectHpAbove: 60 },
  { name: 'menus', save: base({ settlement: { width: 10, height: 10, buildings: [{ id: 'cottage-1', type: 'cottage', x: 0, z: 0, w: 2, h: 2, rotation: 0, appeal: 5 }, { id: 'garden-2', type: 'garden', x: 3, z: 0, w: 2, h: 2, rotation: 0, appeal: 8 }], residents: [{ id: 'mira', homeId: 'cottage-1', request: null }], level: 1, starterGranted: true }, player: { x: 23, z: 12 } }),
    steps: ['KeyI', 'KeyB', 'KeyP', 'KeyL', 'Escape'].flatMap(k => [{ key: k, ms: 60 }, { wait: 300, shot: k, text: k === 'KeyL' ? '#leisure-content' : null }, { key: k, ms: 60 }, { wait: 200 }]),
    expectFloor: 'Hearthvale', expectText: 'Cast your line' },
  { name: 'social', save: base({ settlement: { width: 10, height: 10, buildings: [{ id: 'cottage-1', type: 'cottage', x: 0, z: 0, w: 2, h: 2, rotation: 0, appeal: 5 }], residents: [{ id: 'mira', homeId: 'cottage-1', request: null }], level: 1, starterGranted: true }, player: { x: 11, z: 10 } }),
    steps: [{ key: 'KeyF', ms: 60 }, { wait: 1500, shot: 'talk', text: '#social-content' }, { key: 'Escape', ms: 60 }, { wait: 300 }], expectFloor: 'Hearthvale', expectText: 'seeds in the ruins' },
];
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const URL_ = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ channel: 'chromium', args: '--enable-unsafe-webgpu --ignore-gpu-blocklist --enable-unsafe-swiftshader --enable-features=Vulkan,WebGPUService --use-angle=vulkan --use-vulkan=swiftshader'.split(' ') });
  let failures = 0;
  const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null, run = name => !only || only.test(name);
  for (const sc of scenarios.filter(sc => run(sc.name))) {
    const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
    const errs = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|external Instance/.test(m.text() + m.location().url)) errs.push(`[${m.type()}] ${m.text()}`); });
    page.on('pageerror', e => errs.push(`[pageerror] ${e.message}`));
    await page.addInitScript((save) => {
      localStorage.clear();
      window.__toasts = [];
      addEventListener('DOMContentLoaded', () => new MutationObserver(() => window.__toasts.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }));
      if (save) localStorage.setItem('chronicle-shattered-world-save-v1', save);
      const orig = GPUAdapter.prototype.requestDevice;
      GPUAdapter.prototype.requestDevice = async function (...a) { const d = await orig.apply(this, a); d.addEventListener('uncapturederror', e => console.error('GPU: ' + e.error.message)); return d; };
      const conf = GPUCanvasContext.prototype.configure;
      GPUCanvasContext.prototype.configure = function (o) { window.__ctx = this; window.__fmt = o.format; window.__gdev = o.device; return conf.call(this, { ...o, usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC }); };
      const sub = GPUQueue.prototype.submit;
      GPUQueue.prototype.submit = function (b) {
        if (!window.__grab || !window.__ctx) return sub.call(this, b);
        window.__grab = false; const r = sub.call(this, b);
        const tex = window.__ctx.getCurrentTexture(), w = tex.width, h = tex.height, bpr = Math.ceil(w * 4 / 256) * 256, dev = window.__gdev;
        const buf = dev.createBuffer({ size: bpr * h, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
        const enc = dev.createCommandEncoder(); enc.copyTextureToBuffer({ texture: tex }, { buffer: buf, bytesPerRow: bpr }, [w, h]); sub.call(this, [enc.finish()]);
        buf.mapAsync(GPUMapMode.READ).then(() => { const src = new Uint8Array(buf.getMappedRange()), o = new OffscreenCanvas(w, h), x = o.getContext('2d'), img = x.createImageData(w, h), bgra = /^bgra/.test(window.__fmt);
          let uniq = new Set();
          for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const s = y * bpr + i * 4, d = (y * w + i) * 4; img.data[d] = src[s + (bgra ? 2 : 0)]; img.data[d + 1] = src[s + 1]; img.data[d + 2] = src[s + (bgra ? 0 : 2)]; img.data[d + 3] = 255; if ((i + y) % 37 == 0) uniq.add(img.data[d] >> 4 << 8 | img.data[d + 1] >> 4 << 4 | img.data[d + 2] >> 4); }
          window.__colours = uniq.size; x.putImageData(img, 0, 0); return o.convertToBlob(); })
          .then(bl => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(bl); })).then(u => window.__png = u).catch(e => window.__png = 'err:' + e.message);
        return r;
      };
    }, sc.save ? JSON.stringify(sc.save) : null);
    await page.goto(URL_);
    if (sc.name === 'fresh-village') await page.waitForTimeout(800), await page.screenshot({ path: `${OUT}/title.png` });
    await page.click('#start-button');
    if (sc.intro) {
      // The storybook: check the first two panels, then skip the rest.
      await page.waitForSelector('#intro-screen:not([hidden])', { timeout: 15000 }).catch(() => errs.push('the intro never appeared'));
      await page.waitForTimeout(1500);
      const first = await page.$eval('#intro-screen .intro-text', e => e.textContent);
      await page.screenshot({ path: `${OUT}/intro-1.png` });
      await page.click('#intro-next'); await page.waitForTimeout(1500);
      const second = await page.$eval('#intro-screen .intro-text', e => e.textContent);
      await page.screenshot({ path: `${OUT}/intro-2.png` });
      await page.click('#intro-skip');
      await page.waitForSelector('#intro-screen', { state: 'hidden', timeout: 5000 }).catch(() => errs.push('Skip did not close the intro'));
      if (!/heart of light/.test(first) || !/sky broke/.test(second)) errs.push(`intro panels: "${first}" / "${second}"`);
    }
    await page.waitForFunction(() => window.__models, null, { timeout: 60000 }).catch(() => errs.push('Meshy models never finished loading'));
    await page.waitForFunction(() => window.__textures === true, null, { timeout: 30000 }).catch(() => errs.push('surface textures never loaded'));
    await page.waitForTimeout(800);
    // The game clamps each frame to 33ms of game time, so under software WebGPU (often ~12fps here) it runs
    // slower than real time. Scale every hold and wait so each step covers the intended game time.
    const fps = await page.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }));
    const slow = Math.min(4, Math.max(1, 30 / fps));
    const toasts = [], texts = [];
    for (const st of sc.steps) {
      if (st.key) { await page.keyboard.down(st.key); await page.waitForTimeout((st.ms || 200) * slow); await page.keyboard.up(st.key); toasts.push(await page.$eval('#toast', e => e.textContent)); }
      if (st.click) await page.click(st.click);
      if (st.waitToast) await page.waitForFunction(t => window.__toasts.some(x => x.includes(t)), st.waitToast, { timeout: 15000 }).catch(() => errs.push(`never saw "${st.waitToast}"`));
      if (st.wait) await page.waitForTimeout(st.wait * slow);
      if (st.toast) toasts.push(await page.$eval('#toast', e => e.textContent) + ' [hp ' + await page.$eval('#health-text', e => e.textContent) + ']');
      if (st.shot) await page.screenshot({ path: `${OUT}/${sc.name}-${st.shot}.png` });
      if (st.text) texts.push(await page.$eval(st.text, e => e.textContent));
    }
    await page.evaluate(() => { window.__png = null; window.__grab = true; });
    await page.waitForFunction(() => window.__png, null, { timeout: 10000 }).catch(() => errs.push('no frame captured'));
    const png = await page.evaluate(() => window.__png), colours = await page.evaluate(() => window.__colours);
    if (png && !png.startsWith('err')) fs.writeFileSync(`${OUT}/${sc.name}.png`, Buffer.from(png.split(',')[1], 'base64')); else errs.push(String(png));
    await page.screenshot({ path: `${OUT}/${sc.name}-ui.png` });
    const hud = await page.evaluate(() => ({ floor: document.getElementById('floor-label').textContent, hp: document.getElementById('health-text').textContent, coins: document.getElementById('coin-count').textContent, quest: document.getElementById('quest-title').textContent }));
    toasts.push(...await page.evaluate(() => window.__toasts));
    if (sc.expectFloor && hud.floor !== sc.expectFloor) errs.push(`floor ${hud.floor} != ${sc.expectFloor}`);
    if (!(colours > 8)) errs.push(`frame looks blank (${colours} colours)`);
    if (sc.expectToast && !toasts.some(t => t.includes(sc.expectToast))) errs.push(`missing toast "${sc.expectToast}"`);
    for (const t of sc.expectTexts || []) if (!texts.some(x => x.includes(t))) errs.push(`missing text "${t}" in ${JSON.stringify(texts.map(x => x.slice(0, 60)))}`);
    if (sc.expectQuest && hud.quest !== sc.expectQuest) errs.push(`tracked quest "${hud.quest}" != "${sc.expectQuest}"`);
    if (sc.expectText && !texts.some(t => t.includes(sc.expectText))) errs.push(`missing text "${sc.expectText}"`);
    if (sc.expectHpAbove && !(parseInt(hud.hp) > sc.expectHpAbove)) errs.push(`hp ${hud.hp} not above ${sc.expectHpAbove}`);
    const ok = !errs.length;
    if (!ok) failures++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${sc.name} fps=${fps} floor=${hud.floor} hp=${hud.hp} coins=${hud.coins} quest="${hud.quest}" colours=${colours}`);
    console.log('   toasts: ' + [...new Set(toasts.filter(Boolean))].join(' | '));
    errs.forEach(e => console.log('   ' + e));
    await page.close();
  }
  // Touch: on a phone-sized touch screen, walk with the analog stick until the waystone prompt appears,
  // check it is a tappable button without keyboard hints, then tap it.
  for (const [orientation, viewport] of [['portrait', { width: 390, height: 844 }], ['landscape', { width: 844, height: 390 }]].filter(([o]) => run('touch-' + o))) {
    const ctx = await browser.newContext({ viewport, isMobile: true, hasTouch: true });
    const page = await ctx.newPage(), errs = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/favicon|external Instance/.test(m.text() + m.location().url)) errs.push(`[${m.type()}] ${m.text()}`); });
    page.on('pageerror', e => errs.push(`[pageerror] ${e.message}`));
    await page.addInitScript(save => { localStorage.clear(); localStorage.setItem('chronicle-shattered-world-save-v1', save); }, JSON.stringify(base({ player: { x: 0, z: 22 } })));
    await page.goto(URL_);
    await page.tap('#start-button');
    await page.waitForFunction(() => window.__models, null, { timeout: 60000 }).catch(() => errs.push('Meshy models never finished loading'));
    const layout = await page.evaluate(() => ({ stick: !!document.getElementById('touch-stick')?.offsetWidth, hints: [...document.querySelectorAll('.key-hint')].some(e => e.offsetWidth), keys: document.querySelector('.hud-bottom').offsetWidth }));
    if (!layout.stick || layout.hints || layout.keys) errs.push(`touch layout wrong ${JSON.stringify(layout)}`);
    const b = await (await page.$('#touch-stick')).boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2, cdp = await ctx.newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy - 40, id: 1 }] });
    let prompt = '';
    for (let i = 0; i < 100 && !prompt; i++) { await page.waitForTimeout(100); prompt = await page.$eval('#interaction', e => e.hidden ? '' : e.textContent); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    if (!/^✋ Examine the waystone$/.test(prompt)) errs.push(`prompt was "${prompt}"`);
    else { await page.tap('#interaction'); await page.waitForTimeout(600); }
    const toast = await page.$eval('#toast', e => e.textContent);
    if (toast !== 'The village lanterns are glowing again.') errs.push(`tap gave "${toast}"`);
    await page.screenshot({ path: `${OUT}/touch-${orientation}.png` });
    if (errs.length) failures++;
    console.log(`${errs.length ? 'FAIL' : 'PASS'} touch-${orientation} prompt="${prompt}" toast="${toast}"`);
    errs.forEach(e => console.log('   ' + e));
    await ctx.close();
  }
  await browser.close();
  server.close();
  console.log(failures ? `${failures} scenario(s) failed` : `all ${scenarios.filter(sc => run(sc.name)).length + ['portrait', 'landscape'].filter(o => run('touch-' + o)).length} scenarios passed`);
  process.exitCode = failures ? 1 : 0;
})();
