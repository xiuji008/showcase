// 3D 控制台审片：导览分镜截图 + 交互状态截图 + JS 错误捕获 + GPU 打印
// 用法: node verify_sim.mjs <dist.html> [--times 0.5,5.5,...]
//   playwright 从 teardown skill 解析：环境变量 TEARDOWN_HOME，默认 ~/.workbuddy/skills/teardown
//   Chrome 路径可用环境变量 CHROME 覆盖；未设置时用 playwright 自带的 chromium
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {createRequire} from 'node:module';

const dist = path.resolve(process.argv[2] || 'teardown-out/dist/index.html');
const timesArg = (process.argv.find((a) => a.startsWith('--times')) || '').split('=')[1];
const TIMES = timesArg ? timesArg.split(',').map(Number) : [0.5, 5.5, 10.5, 15.5, 20.5, 25.5, 30.5, 35.5, 41.5, 44.2];
const outDir = path.join(path.dirname(dist), '..', 'check');
fs.mkdirSync(outDir, {recursive: true});

const teardownHome = process.env.TEARDOWN_HOME || path.join(os.homedir(), '.workbuddy', 'skills', 'teardown');
const require = createRequire(path.join(teardownHome, 'package.json'));
let chromium;
try {
  ({chromium} = require('playwright'));
} catch (e) {
  console.error(`[ERR] 无法从 ${teardownHome} 加载 playwright，请先在 teardown skill 目录执行 npm install`);
  process.exit(2);
}

const CHROME = process.env.CHROME || '';
const browser = await chromium.launch({
  executablePath: CHROME && fs.existsSync(CHROME) ? CHROME : undefined,
  args: ['--use-angle=d3d11', '--force_high_performance_gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars'],
});
const errors = [];
const watch = (p, tag) => {
  p.on('pageerror', (e) => errors.push(`pageerror${tag}: ${e.message}`));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`console${tag}: ${m.text()}`); });
};
const ready = async (p) => {
  await p.waitForFunction('window.SIM && window.SIM.ready', null, {timeout: 20000});
};

// 1. 导览分镜（capture 模式，逐帧调用 render(t)）
const page = await browser.newPage({viewport: {width: 1600, height: 900}, deviceScaleFactor: 1});
watch(page, '');
await page.addInitScript(() => { window.__CAPTURE = true; });
await page.goto('file:///' + dist.replace(/\\/g, '/') + '?capture');
await ready(page);
const gpu = await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
console.log('GPU:', gpu);
for (const [i, t] of TIMES.entries()) {
  await page.evaluate((tt) => window.SIM.render(tt), t);
  await page.waitForTimeout(120);
  await page.screenshot({path: path.join(outDir, String(i).padStart(2, '0') + '.png')});
}
console.log('导览分镜已输出:', TIMES.length, '张');
await page.close();

// 2. 真实交互（无 capture）：选子系统 / 透视 / 切视角 / 拖拆解滑块
const page2 = await browser.newPage({viewport: {width: 1600, height: 900}, deviceScaleFactor: 1});
watch(page2, '(i)');
await page2.goto('file:///' + dist.replace(/\\/g, '/'));
await ready(page2);
await page2.waitForTimeout(600);

const pick = async (sel, n) => {
  const ok = await page2.evaluate(([sel, n]) => {
    const el = document.querySelectorAll(sel)[n];
    if (!el) return false;
    el.click();
    return true;
  }, [sel, n]);
  if (!ok) console.log(`未找到 ${sel}[${n}]`);
  await page2.waitForTimeout(500);
};
const clickTrack = async (idx, frac) => {
  const pos = await page2.evaluate(([idx, frac]) => {
    const r = document.querySelectorAll('.track')[idx].getBoundingClientRect();
    return {x: r.left + r.width * frac, y: r.top + r.height / 2};
  }, [idx, frac]);
  await page2.mouse.click(pos.x, pos.y);
  await page2.waitForTimeout(400);
};

await page2.screenshot({path: path.join(outDir, 'i0-auto.png')});
await pick('.pbtn', 1);
await page2.screenshot({path: path.join(outDir, 'i1-part.png')});
await pick('.mbtn', 1);
await page2.screenshot({path: path.join(outDir, 'i2-xray.png')});
await pick('.mbtn', 0);
await pick('.vbtn', 3);
await page2.screenshot({path: path.join(outDir, 'i3-view.png')});
await clickTrack(0, 0.8);
await page2.screenshot({path: path.join(outDir, 'i4-explode.png')});
await page2.close();

console.log('交互截图已输出: 5 张');
console.log('JS 错误:', errors.length ? errors : 'none');
await browser.close();
process.exit(errors.length ? 1 : 0);
