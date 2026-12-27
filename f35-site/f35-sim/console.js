// 固定 1600×900 中文 HUD：子系统列表、读数卡、模式/视角按钮、双滑块、引线标注。
// update(s, proj) 从同一份 state 重绘。
import {PARTS, PART_NOTES, READOUTS, VIEW_KEYS, MODE_KEYS, TITLE, SUBTITLE} from './kin.js';

const el = (cls, parent, html) => {
  const d = document.createElement('div');
  d.className = cls;
  if (html != null) d.innerHTML = html;
  parent.appendChild(d);
  return d;
};

export function createConsole(app) {
  const root = el('hud', app);

  // 顶栏
  const topbar = el('topbar', root);
  el('ttl', topbar, TITLE);
  el('sub', topbar, SUBTITLE);

  // 引线标注层
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'leads');
  svg.setAttribute('width', '1600');
  svg.setAttribute('height', '900');
  root.appendChild(svg);
  const leads = {};
  const LABELS = {engine: 'F135 锯齿尾喷', intake: 'DSI 无隔道进气道', bay: '双内置弹舱'};
  for (const key of Object.keys(LABELS)) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', '3.5');
    const box = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    const label = LABELS[key];
    text.textContent = label;
    g.append(line, dot, box, text);
    svg.appendChild(g);
    leads[key] = {g, line, dot, box, text, w: label.length * 13 + 18};
  }

  // 左侧：子系统
  const parts = el('panel parts', root, '<div class="ph">子系统 SUBSYSTEMS</div>');
  const btn = {};
  for (const [k, n] of PARTS) {
    const b = el('pbtn' + (k === 'all' ? ' on' : ''), parts, `<i></i>${n}`);
    b.dataset.k = k;
    btn[k] = b;
  }

  // 右侧：读数 + 当前部件
  const right = el('panel right', root);
  const ro = el('ro', right, '<div class="ph">公开读数 PUBLIC DATA</div>');
  for (const [k, v] of READOUTS) el('rorow', ro, `<span>${k}</span><b>${v}</b>`);
  el('rofoot', ro, '参数整理自公开资料 · 科普示意');
  const pc = el('partcard', right);
  el('pcname', pc, '—');
  el('pcnote', pc, PART_NOTES.all);

  // 底栏：拆解程度 + STOVL 构型 + 模式 + 视角 + 暂停
  const bar = el('bar', root);
  const exWrap = el('exwrap', bar, '<span class="lbl">拆解程度</span>');
  const track = el('track', exWrap);
  el('knob', track);
  el('fill', track);
  const rpWrap = el('exwrap', bar, '<span class="lbl">STOVL 构型</span>');
  const rtrack = el('track rtrack', rpWrap);
  el('knob', rtrack);
  el('fill', rtrack);
  const modes = el('btngroup', bar);
  for (const [k, n] of MODE_KEYS) {
    const b = el('mbtn' + (k === 'solid' ? ' on' : ''), modes, n);
    b.dataset.k = k;
    btn['mode_' + k] = b;
  }
  const views = el('btngroup', bar);
  for (const [k, n] of VIEW_KEYS) {
    const b = el('vbtn', views, n);
    b.dataset.k = k;
    btn['view_' + k] = b;
  }
  const pause = el('pbtn2', bar, '暂停导览');
  btn.pause = pause;
  el('hint', bar, '拖动旋转 · 滚轮缩放 · 1-6 视角');

  const pcName = pc.querySelector('.pcname');
  const pcNote = pc.querySelector('.pcnote');

  const setPart = (k) => {
    for (const [pk] of PARTS) btn[pk].classList.toggle('on', pk === k);
    pcName.textContent = (PARTS.find(([pk]) => pk === k) || ['', '总体拆解'])[1];
    pcNote.textContent = PART_NOTES[k] || PART_NOTES.all;
  };
  const setModeBtn = (k) => {
    for (const [mk] of MODE_KEYS) btn['mode_' + mk].classList.toggle('on', mk === k);
  };
  const setTrack = (tr, k, width) => {
    tr.querySelector('.knob').style.left = `${6 + k * width}px`;
    tr.querySelector('.fill').style.width = `${k * width}px`;
  };
  const setEx = (k) => setTrack(track, k, 188);
  const setStovl = (k) => setTrack(rtrack, k, 118);

  // 引线标注：只在实际可投影（z<1）时显示
  const ANCH = {engine: [-18, 7.8, 1.2], intake: [8.2, 6.6, 4.0], bay: [0, 5.6, 1.75]};
  function update(s, proj) {
    setPart(s.part);
    setModeBtn(s.mode);
    setEx(s.ex);
    setStovl(s.stovl);
    for (const key of Object.keys(leads)) {
      const L = leads[key];
      const show = s.ex < 0.3 && s.part === 'all' && (s.mode === 'solid');
      if (!show) {
        L.g.style.display = 'none';
        continue;
      }
      const [x, y, z] = proj.call(null, ANCH[key]);
      if (z >= 1 || x < 60 || x > 1300 || y < 60 || y > 800) {
        L.g.style.display = 'none';
        continue;
      }
      L.g.style.display = '';
      const left = key !== 'intake';
      const bx = left ? x + 46 : x - 46 - L.w;
      L.dot.setAttribute('cx', x);
      L.dot.setAttribute('cy', y);
      L.line.setAttribute('x1', x);
      L.line.setAttribute('y1', y);
      L.line.setAttribute('x2', left ? bx : bx + L.w);
      L.line.setAttribute('y2', y - 14);
      L.box.setAttribute('x', bx);
      L.box.setAttribute('y', y - 28);
      L.box.setAttribute('width', L.w);
      L.box.setAttribute('height', 24);
      L.text.setAttribute('x', bx + 9);
      L.text.setAttribute('y', y - 11);
    }
  }

  return {root, btn, setEx, setStovl, update};
}
