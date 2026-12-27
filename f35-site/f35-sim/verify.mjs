// F-35 sim 审片：导览分镜截图 + 交互状态截图 + JS 错误捕获 + GPU 打印
// 用法: node verify.mjs <dist.html 路径>
import path from 'node:path';
import fs from 'node:fs';
import url from 'node:url';
import {createRequire} from 'node:module';

const require = createRequire('file:///C:/Users/13740/.workbuddy/skills/teardown/package.json');
const {chromium} = require('playwright');

const HERE = path.dirname(url.fileURLToPath(import.meta.url));
const dist = path.resolve(process.argv[2] || path.join(HERE, '..', 'teardown-out', 'dist', 'f35-sim.html'));
const outDir = path.join(path.dirname(dist), '..', 'check');
fs.mkdirSync(outDir, {recursive: true});

const TIMES = [0.5, 4, 8, 13, 18, 24, 29, 33, 38, 44.2];

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await chromium.launch({
  executablePath: fs.existsSync(CHROME) ? CHROME : undefined,
  args: ['--use-angle=d3d11', '--force_high_performance_gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--hide-scrollbars'],
});
const page = await browser.newPage({viewport: {width: 1600, height: 900}, deviceScaleFactor: 1});

const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('console: ' + m.text());
});

await page.addInitScript(() => {
  window.__CAPTURE = true;
});
await page.goto('file:///' + dist.replace(/\\/g, '/') + '?capture');
await page.waitForFunction('window.SIM && window.SIM.ready', null, {timeout: 20000});

const gpu = await page.evaluate(() => {
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
console.log('GPU:', gpu);

// 导览分镜
let i = 0;
for (const t of TIMES) {
  await page.evaluate((tt) => window.SIM.render(tt), t);
  await page.waitForTimeout(120);
  const name = String(i++).padStart(2, '0') + '.png';
  await page.screenshot({path: path.join(outDir, name)});
}
console.log('导览分镜已输出:', TIMES.length, '张');

// 交互测试：新开页面（无 capture），点子系统 / 模式 / 视角 / 拖双滑块
const page2 = await browser.newPage({viewport: {width: 1600, height: 900}, deviceScaleFactor: 1});
page2.on('pageerror', (e) => errors.push('pageerror(i): ' + e.message));
await page2.goto('file:///' + dist.replace(/\\/g, '/'));
await page2.waitForFunction('window.SIM && window.SIM.ready', null, {timeout: 20000});
await page2.waitForTimeout(600);

const clickText = async (sel, text) => {
  const ok = await page2.evaluate(([sel, text]) => {
    const nodes = [...document.querySelectorAll(sel)];
    const n = nodes.find((x) => x.textContent.trim() === text);
    if (!n) return false;
    n.click();
    return true;
  }, [sel, text]);
  if (!ok) console.log('未找到按钮:', text);
  await page2.waitForTimeout(500);
};
const clickTrack = async (idx, frac) => {
  const pos = await page2.evaluate(([idx, frac]) => {
    const t = document.querySelectorAll('.track')[idx];
    const r = t.getBoundingClientRect();
    return {x: r.left + r.width * frac, y: r.top + r.height / 2};
  }, [idx, frac]);
  await page2.mouse.click(pos.x, pos.y);
  await page2.waitForTimeout(400);
};
await page2.screenshot({path: path.join(outDir, 'i0-auto.png')});
await clickText('.pbtn', 'F135 与锯齿尾喷');
await page2.screenshot({path: path.join(outDir, 'i1-part.png')});
await clickText('.mbtn', '透视');
await page2.screenshot({path: path.join(outDir, 'i2-xray.png')});
await clickText('.mbtn', '实体');
await clickText('.vbtn', '俯视');
await page2.screenshot({path: path.join(outDir, 'i3-top.png')});
// 拆解滑块拖到 80%
await clickTrack(0, 0.8);
await page2.screenshot({path: path.join(outDir, 'i4-explode.png')});
// 独立帧：拆解归零、选中 B 型升力风扇、俯视、STOVL 滑块拖到 100%
await clickTrack(0, 0.01);
await clickText('.pbtn', 'B 型升力风扇与三轴承喷管');
await clickText('.vbtn', '俯视');
await clickTrack(1, 0.98);
await page2.screenshot({path: path.join(outDir, 'i5-stovl.png')});
// 独立帧：STOVL 归零、选中双内置弹舱、弹舱视角、拆解 35%（舱门开启）
await clickTrack(1, 0.01);
await clickText('.pbtn', '双内置弹舱与舱门');
await clickText('.vbtn', '弹舱');
await clickTrack(0, 0.35);
await page2.screenshot({path: path.join(outDir, 'i6-bay.png')});
await page2.close();

console.log('交互截图已输出: 7 张');
console.log('JS 错误:', errors.length ? errors : 'none');
await browser.close();
