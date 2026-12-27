// F-22 猛禽 · 3D 结构透视台入口。
// 契约：window.SIM.render(t) 为逐帧录制的唯一入口（纯函数，state 来自 stateAt(t)）。
// 交互页：自动导览 45s 循环，任何输入接管，静默 25s 归还导览；?capture 或 window.__CAPTURE 进录制模式。
import {createAirframe} from './airframe.js';
import {createConsole} from './console.js';
import {DURATION, stateAt, VIEWS, MODE_KEYS, PARTS, TITLE} from './kin.js';
import {createStage} from './stage.js';

const W = 1600;
const H = 900;
const IDLE = 25;

const CSS = (top) => `
#app{left:0;top:0;transform-origin:0 0}
#gl{touch-action:none;cursor:grab}
#gl.drag{cursor:grabbing}
.tourchip{position:absolute;left:800px;top:${22 + top}px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:22px;padding:0 12px;border:1px solid #dcdee2;background:rgba(255,255,255,.95);color:#16181b;font:600 9px Inter,sans-serif;letter-spacing:1.2px;white-space:nowrap;pointer-events:auto;cursor:pointer;z-index:5}
.tourchip i{display:block;width:6px;height:6px;border-radius:50%;background:#c8102e}
.tourchip.on i{animation:blink 1.2s steps(2) infinite}
@keyframes blink{50%{opacity:.15}}
.turn{position:fixed;left:0;right:0;bottom:14px;text-align:center;font:600 12px/1.4 'JetBrains Mono',monospace;letter-spacing:1px;color:#8b8f95;display:none}
@media (orientation:portrait) and (max-width:820px){.turn{display:block}}
`;

function boot() {
  const top = Number(document.body.dataset.top || 0);
  const style = document.createElement('style');
  style.textContent = CSS(top);
  document.head.appendChild(style);

  const app = document.getElementById('app');
  const canvas = document.createElement('canvas');
  canvas.id = 'gl';
  app.appendChild(canvas);

  const st = createStage({canvas});
  const af = createAirframe(st.scene);
  const ui = createConsole(app);

  const CAPTURE = window.__CAPTURE === true || /[?&]capture/.test(location.search);

  // 画质分档
  const TIERS = [
    {pr: 2, shadow: 2048},
    {pr: 1.5, shadow: 1024},
    {pr: 1, shadow: 1024},
  ];
  let tier = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700 ? 2 : 0;
  let scale = 1;
  const applyTier = () => {
    const t = TIERS[tier];
    sunShadow(t.shadow);
    fit();
  };
  const sunShadow = (size) => {
    st.scene.traverse((o) => {
      if (o.isDirectionalLight && o.castShadow) o.shadow.mapSize.set(size, size);
    });
  };
  const fit = () => {
    const h = innerHeight - top;
    scale = Math.min(innerWidth / W, h / H);
    app.style.transform = `translate(${(innerWidth - W * scale) / 2}px, ${top + (h - H * scale) / 2}px) scale(${scale})`;
    st.resize(W, H, Math.max(0.75, Math.min((devicePixelRatio || 1) * scale, TIERS[tier].pr)));
  };
  applyTier();
  addEventListener('resize', fit);

  // ---- 状态
  let T = 0;              // 全局动画时钟（纯递增）
  let tourT = 0;          // 导览时间
  let paused = false;
  const AP = {on: true, idle: 0};
  const manual = {view: 'overview', part: 'all', mode: 'solid', ex: 0, nozzle: 0, off: {az: 0, el: 0, k: 1}};
  const camCur = {...VIEWS.overview, tgt: [...VIEWS.overview.tgt]};

  const manualState = () => {
    const v = VIEWS[manual.view];
    return {
      az: v.az + manual.off.az,
      el: Math.min(80, Math.max(-5, v.el + manual.off.el)),
      d: v.d * manual.off.k,
      tgt: v.tgt,
      ex: manual.ex,
      nozzle: manual.nozzle,
      part: manual.part,
      mode: manual.mode,
    };
  };

  const takeOver = () => {
    AP.idle = 0;
    if (!AP.on) return;
    AP.on = false;
    const s = stateAt(tourT);
    manual.mode = s.mode;
    manual.part = s.part === 'all' ? 'all' : s.part;
    manual.ex = s.ex;
    manual.nozzle = s.nozzle;
    manual.off = {az: 0, el: 0, k: 1};
  };
  const resumeTour = () => {
    AP.on = true;
    paused = false;
  };

  // ---- 控件绑定
  const chip = document.createElement('div');
  chip.className = 'tourchip on';
  chip.innerHTML = '<i></i>自动导览 · 点击接管';
  ui.root.appendChild(chip);
  const note = document.createElement('div');
  note.className = 'turn';
  note.textContent = '横屏查看完整控制台';
  document.body.appendChild(note);

  chip.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    AP.idle = 0;
    if (AP.on) takeOver();
    else resumeTour();
  });
  addEventListener('pointerdown', (e) => {
    if (e.target !== chip) takeOver();
  });

  for (const [k] of PARTS) {
    ui.btn[k].addEventListener('click', () => {
      takeOver();
      manual.part = k;
    });
  }
  for (const [k] of MODE_KEYS) {
    ui.btn['mode_' + k].addEventListener('click', () => {
      takeOver();
      manual.mode = k;
    });
  }
  for (const k of Object.keys(VIEWS)) {
    ui.btn['view_' + k].addEventListener('click', () => {
      takeOver();
      manual.view = k;
      manual.off = {az: 0, el: 0, k: 1};
    });
  }
  ui.btn.pause.addEventListener('click', () => {
    takeOver();
    paused = !paused;
    ui.btn.pause.textContent = paused ? '继续导览' : '暂停导览';
  });

  // 双滑块：拆解程度 / 二元矢量喷口偏转（整条滑轨可拖动）
  const tracks = ui.root.querySelectorAll('.track');
  const bindSlider = (track, apply) => {
    const move = (e) => {
      const r = track.getBoundingClientRect();
      apply(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
      AP.idle = 0;
    };
    track.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      takeOver();
      track.setPointerCapture(e.pointerId);
      move(e);
      const mv = (ev) => move(ev);
      const up = () => {
        removeEventListener('pointermove', mv);
        removeEventListener('pointerup', up);
      };
      addEventListener('pointermove', mv);
      addEventListener('pointerup', up);
    });
  };
  bindSlider(tracks[0], (v) => { manual.ex = v; ui.setEx(v); });
  bindSlider(tracks[1], (v) => { manual.nozzle = v; ui.setNozzle(v); });

  addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const views = Object.keys(VIEWS);
    const n = Number(e.key);
    if (n >= 1 && n <= views.length) {
      takeOver();
      manual.view = views[n - 1];
      manual.off = {az: 0, el: 0, k: 1};
    } else if (e.key === ' ') {
      takeOver();
      paused = !paused;
    } else return;
    e.preventDefault();
  });

  // 相机拖拽 / 缩放
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = {x: e.clientX, y: e.clientY};
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    manual.off.az += ((e.clientX - drag.x) / scale) * 0.3;
    manual.off.el = Math.min(60, Math.max(-20, manual.off.el + ((e.clientY - drag.y) / scale) * 0.2));
    drag = {x: e.clientX, y: e.clientY};
    AP.idle = 0;
  });
  const endDrag = () => {
    drag = null;
    canvas.classList.remove('drag');
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    takeOver();
    manual.off.k = Math.min(2.2, Math.max(0.45, manual.off.k * Math.exp(e.deltaY * 0.0012)));
  }, {passive: false});

  // ---- 绘制一帧（state + 动画时钟）
  let shown = false;
  function draw(s, tAnim) {
    const k = 1 - Math.exp(-0.12);
    camCur.az += (s.az - camCur.az) * k;
    camCur.el += (s.el - camCur.el) * k;
    camCur.d += (s.d - camCur.d) * k;
    for (let i = 0; i < 3; i++) camCur.tgt[i] += (s.tgt[i] - camCur.tgt[i]) * k;
    st.setCam({az: camCur.az, el: camCur.el, d: camCur.d, tgt: camCur.tgt});
    af.setDisplay(s.mode, s.part);
    af.update(s, tAnim);
    st.frame();
    ui.update(s, (v) => st.project(v));
    if (!shown) {
      shown = true;
      window.SIM.ready = true;
      dispatchEvent(new Event('simframe'));
    }
  }

  // ---- 录制契约：render(t) 纯函数
  window.SIM = {
    ready: false,
    render(t) {
      const s = stateAt(t);
      camCur.az = s.az; camCur.el = s.el; camCur.d = s.d; camCur.tgt = [...s.tgt];
      draw(s, t);
      return {};
    },
  };

  // ---- 实时循环（录制模式不启动，保证 render(t) 纯净）
  if (!CAPTURE) {
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      T += dt;
      if (AP.on && !paused) {
        tourT = (tourT + dt) % DURATION;
        ui.btn.pause.textContent = '暂停导览';
      } else if (!AP.on) {
        AP.idle += dt;
        if (AP.idle > IDLE) resumeTour();
      }
      const s = AP.on ? stateAt(tourT) : manualState();
      draw(s, T);
      const on = AP.on && !paused;
      if (chip.classList.contains('on') !== on) {
        chip.classList.toggle('on', on);
        chip.innerHTML = on ? '<i></i>自动导览 · 点击接管' : '<i></i>▶ 恢复导览';
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  } else {
    window.SIM.render(0);
  }

  document.title = TITLE;
}

boot();
