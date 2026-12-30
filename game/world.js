'use strict';
/* Mapas, cenário e desenho (tudo procedural, sem imagens). */
const T = 32, W = 24, H = 14;
const hash = (x, y, s = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };
const P_ = (t, x, y, w = 1, h = 1) => ({ t, x, y, w, h });

const WORLD_DEFS = {
  office: {
    kind: 'office', name: '🏢 Escritório', spawn: [5, 3],
    zones: [
      { id: 'reception', en: 'Reception', x: 1, y: 1, w: 7, h: 5, floor: 'wood' },
      { id: 'kitchen', en: 'Kitchen', x: 9, y: 1, w: 7, h: 5, floor: 'tile' },
      { id: 'meeting', en: 'Meeting room', x: 17, y: 1, w: 6, h: 5, floor: 'wood2' },
      { id: 'open', en: 'Open office', x: 1, y: 7, w: 14, h: 6, floor: 'carpet' },
      { id: 'it', en: 'IT room', x: 16, y: 7, w: 7, h: 6, floor: 'dark' },
    ],
    doors: [[8, 3], [16, 3], [3, 6], [4, 6], [11, 6], [12, 6], [19, 6], [20, 6], [15, 9]],
    props: [
      P_('plant', 1, 1), P_('plant', 7, 1), P_('desk', 3, 1, 2, 1), P_('sofa', 2, 4, 2, 1), P_('plant', 1, 5),
      P_('fridge', 9, 1), P_('counter', 10, 1, 2, 1), P_('coffee', 12, 1), P_('counter', 13, 1, 2, 1), P_('plant', 15, 1), P_('table', 11, 4, 3, 1),
      P_('table', 18, 2, 4, 2), P_('plant', 17, 5), P_('plant', 22, 5), P_('board', 22, 1),
      P_('desk', 2, 8, 2, 1), P_('desk', 5, 8, 2, 1), P_('desk', 9, 8, 2, 1), P_('desk', 12, 8, 2, 1),
      P_('desk', 2, 11, 2, 1), P_('desk', 5, 11, 2, 1), P_('desk', 8, 11, 2, 1), P_('desk', 11, 11, 2, 1), P_('printer', 13, 11),
      P_('plant', 1, 12), P_('plant', 14, 12), P_('plant', 14, 7),
      P_('server', 17, 8), P_('server', 18, 8), P_('server', 19, 8), P_('server', 20, 8), P_('plant', 22, 8),
      P_('table', 17, 11, 2, 1), P_('desk', 21, 11, 2, 1),
    ],
  },
  rpg: {
    kind: 'rpg', name: '🗡️ Reino', spawn: [11, 7],
    zones: [
      { id: 'road', en: '', x: 1, y: 7, w: 22, h: 1, floor: 'dirt', label: false },
      { id: 'market', en: 'Market', x: 1, y: 1, w: 8, h: 6, floor: 'cobble' },
      { id: 'forest', en: 'Forest', x: 1, y: 8, w: 7, h: 5, floor: 'forest' },
      { id: 'fountain', en: 'Fountain', x: 10, y: 4, w: 5, h: 5, floor: 'cobble' },
      { id: 'blacksmith', en: 'Blacksmith', x: 9, y: 10, w: 6, h: 3, floor: 'dirt' },
      { id: 'castle', en: 'Castle', x: 16, y: 1, w: 7, h: 5, floor: 'stone' },
      { id: 'inn', en: 'Inn', x: 16, y: 8, w: 7, h: 5, floor: 'grass' },
    ],
    doors: [],
    props: [
      P_('stall', 2, 2, 2, 1), P_('stall', 5, 2, 2, 1), P_('stall', 2, 5, 2, 1), P_('stall', 6, 5, 2, 1), P_('rock', 8, 6),
      P_('house', 10, 1, 2, 2), P_('rock', 9, 3), P_('fountain', 12, 5, 2, 2), P_('castle', 18, 1, 5, 3),
      P_('inn', 17, 9, 3, 2), P_('house', 21, 9, 2, 2), P_('smithy', 10, 10, 3, 2),
      P_('tree', 2, 9), P_('tree', 5, 9), P_('tree', 7, 9), P_('tree', 3, 11), P_('tree', 6, 11), P_('tree', 2, 12), P_('tree', 7, 12),
      P_('bush', 15, 3), P_('bush', 9, 8), P_('bush', 8, 4),
    ],
  },
};

/* ---------- construção ---------- */
function buildWorld(key) {
  const def = WORLD_DEFS[key];
  const floor = Array.from({ length: H }, () => Array(W).fill(def.kind === 'rpg' ? 'grass' : null));
  const solid = Array.from({ length: H }, () => Array(W).fill(false));
  const zoneOf = Array.from({ length: H }, () => Array(W).fill(null));
  def.zones.forEach((z) => { for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) { floor[y][x] = z.floor; if (z.label !== false) zoneOf[y][x] = z.id; } });
  def.doors.forEach(([x, y]) => { floor[y][x] = 'door'; });
  const props = def.props.map((p) => ({ ...p }));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const border = x === 0 || y === 0 || x === W - 1 || y === H - 1;
    if (def.kind === 'office' && floor[y][x] === null) solid[y][x] = true;
    if (def.kind === 'rpg' && border) { solid[y][x] = true; props.push(P_('hedge', x, y)); }
  }
  props.forEach((p) => { for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) solid[y][x] = true; });
  const wb = { key, def, floor, solid, zoneOf, props, spawn: def.spawn, layer: null };
  wb.layer = renderLayer(wb);
  return wb;
}

/* ---------- pisos ---------- */
function drawFloorTile(c, type, x, y) {
  const px = x * T, py = y * T, r = hash(x, y);
  const fill = (col) => { c.fillStyle = col; c.fillRect(px, py, T, T); };
  switch (type) {
    case 'wood': case 'wood2': {
      fill(type === 'wood' ? '#c9a06b' : '#b88a55'); c.fillStyle = 'rgba(0,0,0,.10)';
      for (let i = 0; i < 4; i++) c.fillRect(px, py + i * 8, T, 1);
      c.fillRect(px + ((x * 13 + y * 7) % 3) * 10 + 6, py + (y % 2) * 8, 1, 8); break;
    }
    case 'tile': fill((x + y) % 2 ? '#e9edf3' : '#d6dce7'); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(px, py, T, 1); c.fillRect(px, py, 1, T); break;
    case 'carpet': fill('#7f91b6'); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) c.fillRect(px + hash(x, y, i) * 28, py + hash(y, x, i + 3) * 28, 2, 2); c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(px, py, T, 1); c.fillRect(px, py, 1, T); break;
    case 'dark': fill('#4d5568'); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(px, py, T, 1); c.fillRect(px, py, 1, T); break;
    case 'door': fill('#e3d3b0'); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(px, py + 14, T, 3); break;
    case 'grass': fill(r > .5 ? '#6cc063' : '#64b95c'); c.fillStyle = '#4f9a4c'; for (let i = 0; i < 3; i++) { const a = hash(x, y, i + 9); c.fillRect(px + a * 26, py + hash(y, x, i) * 26, 2, 4); } if (r > .93) { c.fillStyle = '#ffd84d'; c.fillRect(px + 12, py + 14, 3, 3); c.fillStyle = '#fff'; c.fillRect(px + 20, py + 8, 2, 2); } break;
    case 'forest': fill(r > .5 ? '#3f8548' : '#397d42'); c.fillStyle = '#2e6a38'; for (let i = 0; i < 3; i++) c.fillRect(px + hash(x, y, i + 4) * 26, py + hash(y, x, i + 2) * 26, 3, 5); break;
    case 'cobble': fill((x + y) % 2 ? '#f1f4f8' : '#dfe8f2'); break; case 'cobble_old': fill('#b9b3a3'); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 1; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) c.strokeRect(px + j * 16 + (i % 2) * 4 + .5, py + i * 16 + .5, 14, 14); break;
    case 'dirt': fill('#b98f5c'); c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 4; i++) c.fillRect(px + hash(x, y, i) * 28, py + hash(y, x, i + 5) * 28, 3, 2); break;
    case 'stone': fill('#a3a9b5'); c.strokeStyle = 'rgba(0,0,0,.18)'; c.strokeRect(px + .5, py + .5, T - 1, T - 1); c.beginPath(); c.moveTo(px, py + 16); c.lineTo(px + T, py + 16); c.stroke(); break;
    default: fill('#000');
  }
}
function renderLayer(wb) {
  const cv = document.createElement('canvas'); cv.width = W * T; cv.height = H * T; const c = cv.getContext('2d');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const f = wb.floor[y][x];
    if (f) drawFloorTile(c, f, x, y);
    else { // parede de escritório
      const px = x * T, py = y * T; const below = y + 1 < H && wb.floor[y + 1][x];
      c.fillStyle = '#3b4266'; c.fillRect(px, py, T, T);
      if (below) { c.fillStyle = '#56608f'; c.fillRect(px, py + 6, T, T - 6); c.fillStyle = '#6b76ab'; c.fillRect(px, py + 6, T, 3); c.fillStyle = '#2d3354'; c.fillRect(px, py + T - 5, T, 5); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(px + 8, py + 14, 2, 10); c.fillRect(px + 22, py + 14, 2, 10); }
    }
  }
  // sombra suave nas bordas das paredes
  c.fillStyle = 'rgba(0,0,0,.12)';
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) if (wb.floor[y][x] && wb.floor[y - 1][x] === null && wb.def.kind === 'office') c.fillRect(x * T, y * T, T, 5);
  // rótulos das zonas
  wb.def.zones.forEach((z) => {
    if (z.label === false) return;
    c.font = 'bold 10px system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
    const tw = c.measureText(z.en.toUpperCase()).width + 10;
    if (wb.def.kind === 'office') { c.fillStyle = 'rgba(20,24,50,.55)'; const lx = z.x * T + z.w * T / 2 - tw / 2; c.fillRect(lx, (z.y + z.h) * T - 18, tw, 14); c.fillStyle = '#fff'; c.fillText(z.en.toUpperCase(), lx + 5, (z.y + z.h) * T - 15); }
    else { c.fillStyle = 'rgba(40,25,10,.7)'; c.fillRect(z.x * T + 4, z.y * T + 4, tw, 15); c.fillStyle = '#ffe9b3'; c.fillText(z.en.toUpperCase(), z.x * T + 9, z.y * T + 7); }
  });
  return cv;
}

/* ---------- props ---------- */
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
function emojiAt(c, e, cx, cy, size) { c.fillStyle = '#000'; c.font = `${size}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(e, cx, cy + 1); }
function shadow(c, cx, cy, rx, ry) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 7); c.fill(); }

function drawProp(c, p, time) {
  const px = p.x * T, py = p.y * T, pw = p.w * T, ph = p.h * T;
  switch (p.t) {
    case 'desk':
      shadow(c, px + pw / 2, py + ph - 2, pw / 2 - 2, 4);
      c.fillStyle = '#8f6238'; c.fillRect(px + 2, py + 12, pw - 4, 17); c.fillStyle = '#b07a49'; c.fillRect(px + 2, py + 12, pw - 4, 5);
      for (let i = 0; i < p.w; i++) { const mx = px + i * T + 8; c.fillStyle = '#20232f'; c.fillRect(mx, py + 1, 16, 12); c.fillStyle = '#7fd4ff'; c.fillRect(mx + 2, py + 3, 12, 7); c.fillStyle = '#20232f'; c.fillRect(mx + 6, py + 13, 4, 3); }
      break;
    case 'table':
      shadow(c, px + pw / 2, py + ph - 1, pw / 2 - 1, 4);
      c.fillStyle = '#7a4d2a'; c.fillRect(px + 2, py + 6, pw - 4, ph - 6); c.fillStyle = '#a06a3f'; c.fillRect(px + 2, py + 6, pw - 4, ph - 14 < 8 ? 8 : ph - 14); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(px + 6, py + 9, pw - 12, 2); break;
    case 'counter': c.fillStyle = '#9aa3b8'; c.fillRect(px, py + 10, pw, 20); c.fillStyle = '#dfe4ee'; c.fillRect(px, py + 6, pw, 8); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(px, py + 28, pw, 2); break;
    case 'coffee': c.fillStyle = '#9aa3b8'; c.fillRect(px, py + 10, pw, 20); c.fillStyle = '#dfe4ee'; c.fillRect(px, py + 6, pw, 8); c.fillStyle = '#2b2f3d'; rr(c, px + 6, py - 2, 20, 18, 3); c.fill(); c.fillStyle = '#ff5a5a'; c.fillRect(px + 20, py + 2, 3, 3); c.fillStyle = '#fff'; c.fillRect(px + 12, py + 10, 8, 5); break;
    case 'fridge': shadow(c, px + 16, py + 30, 12, 3); c.fillStyle = '#d8dee9'; rr(c, px + 4, py - 2, 24, 33, 3); c.fill(); c.fillStyle = '#aab2c2'; c.fillRect(px + 4, py + 12, 24, 2); c.fillStyle = '#7d8699'; c.fillRect(px + 23, py + 4, 2, 6); c.fillRect(px + 23, py + 17, 2, 8); break;
    case 'server': c.fillStyle = '#1f2433'; rr(c, px + 3, py + 1, 26, 30, 3); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = '#313852'; c.fillRect(px + 6, py + 5 + i * 6, 20, 4); const on = Math.sin(time / 300 + p.x * 3 + i * 1.7) > 0; c.fillStyle = on ? '#3dff8a' : '#1f6b44'; c.fillRect(px + 22, py + 6 + i * 6, 2, 2); } break;
    case 'sofa': shadow(c, px + pw / 2, py + 29, pw / 2 - 2, 4); c.fillStyle = '#9d3a4d'; rr(c, px + 1, py + 6, pw - 2, 22, 6); c.fill(); c.fillStyle = '#b8495e'; rr(c, px + 4, py + 12, pw - 8, 14, 4); c.fill(); c.fillStyle = '#8a2f41'; c.fillRect(px + 1, py + 10, 5, 16); c.fillRect(px + pw - 6, py + 10, 5, 16); break;
    case 'printer': shadow(c, px + 16, py + 29, 12, 3); c.fillStyle = '#cfd4de'; rr(c, px + 4, py + 10, 24, 17, 3); c.fill(); c.fillStyle = '#fff'; c.fillRect(px + 9, py + 5, 14, 7); c.fillStyle = '#6e768b'; c.fillRect(px + 8, py + 20, 16, 2); c.fillStyle = '#44d17a'; c.fillRect(px + 22, py + 14, 2, 2); break;
    case 'plant': { // desenhada à mão: o emoji de vaso não existe no Windows 10
      shadow(c, px + 16, py + 29, 9, 3);
      c.fillStyle = '#b5623c'; c.beginPath(); c.moveTo(px + 9, py + 20); c.lineTo(px + 23, py + 20); c.lineTo(px + 20, py + 30); c.lineTo(px + 12, py + 30); c.fill();
      c.fillStyle = '#d07a4e'; c.fillRect(px + 8, py + 18, 16, 4);
      [['#2f7d3a', 10, 13, 5, 8, -.6], ['#2f7d3a', 22, 13, 5, 8, .6], ['#3f9d4a', 16, 9, 5.5, 9.5, 0], ['#57b85f', 13, 15, 3.5, 6, -.3], ['#57b85f', 19, 15, 3.5, 6, .3]].forEach(([cor, x, y, rx, ry, a]) => { c.fillStyle = cor; c.beginPath(); c.ellipse(px + x, py + y, rx, ry, a, 0, 7); c.fill(); });
      break;
    }
    case 'board': c.fillStyle = '#8d96b3'; c.fillRect(px + 2, py + 3, 28, 22); c.fillStyle = '#fff'; c.fillRect(px + 4, py + 5, 24, 18); c.fillStyle = '#e45'; c.fillRect(px + 7, py + 9, 12, 2); c.fillStyle = '#36c'; c.fillRect(px + 7, py + 14, 16, 2); c.fillStyle = '#2a8'; c.fillRect(px + 7, py + 18, 9, 2); break;
    /* ---- RPG ---- */
    case 'tree': {
      const v = hash(p.x, p.y, 3), s = 1 + v * .25;
      shadow(c, px + 16, py + 30, 12, 4); c.fillStyle = '#6b4423'; c.fillRect(px + 13, py + 16, 6, 14);
      c.fillStyle = v > .5 ? '#2f7d3b' : '#2a7036'; c.beginPath(); c.arc(px + 16, py + 12, 13 * s, 0, 7); c.fill();
      c.fillStyle = v > .5 ? '#3d9a4a' : '#368a42'; c.beginPath(); c.arc(px + 12, py + 9, 7 * s, 0, 7); c.fill(); c.beginPath(); c.arc(px + 21, py + 14, 6 * s, 0, 7); c.fill(); break;
    }
    case 'hedge': c.fillStyle = '#2f9a45'; rr(c, px, py + 2, T, T - 2, 8); c.fill(); c.fillStyle = '#44b85a'; rr(c, px + 2, py + 3, T - 4, 12, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(px + 4, py + 24, T - 8, 3); break;
    case 'bush': shadow(c, px + 16, py + 27, 11, 3); c.fillStyle = '#2f7d3b'; c.beginPath(); c.arc(px + 11, py + 20, 8, 0, 7); c.arc(px + 21, py + 20, 8, 0, 7); c.arc(px + 16, py + 15, 8, 0, 7); c.fill(); break;
    case 'rock': shadow(c, px + 16, py + 28, 11, 3); c.fillStyle = '#8c929e'; c.beginPath(); c.ellipse(px + 16, py + 21, 12, 9, 0, 0, 7); c.fill(); c.fillStyle = '#a8aeba'; c.beginPath(); c.ellipse(px + 13, py + 18, 6, 4, 0, 0, 7); c.fill(); break;
    case 'stall': {
      shadow(c, px + pw / 2, py + 30, pw / 2 - 2, 3);
      c.fillStyle = '#7a4d2a'; c.fillRect(px + 3, py + 14, pw - 6, 16); c.fillStyle = '#a06a3f'; c.fillRect(px + 3, py + 14, pw - 6, 5);
      for (let i = 0; i < p.w * 4; i++) { c.fillStyle = i % 2 ? '#f5f0e6' : '#d6453d'; c.fillRect(px + 1 + i * (pw - 2) / (p.w * 4), py + 1, (pw - 2) / (p.w * 4) + .5, 11); }
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(px + 1, py + 12, pw - 2, 2); break;
    }
    case 'fountain': shadow(c, px + pw / 2, py + ph - 3, pw / 2 - 2, 6); c.fillStyle = '#9aa1ad'; c.beginPath(); c.ellipse(px + pw / 2, py + ph / 2 + 6, pw / 2 - 3, ph / 2 - 8, 0, 0, 7); c.fill(); c.fillStyle = '#5ab8f0'; c.beginPath(); c.ellipse(px + pw / 2, py + ph / 2 + 4, pw / 2 - 9, ph / 2 - 14, 0, 0, 7); c.fill(); c.fillStyle = '#c9ecff'; c.fillRect(px + pw / 2 - 2, py + 8 + Math.sin(time / 200) * 2, 4, ph / 2 - 6); c.fillStyle = '#8c929e'; c.fillRect(px + pw / 2 - 4, py + ph / 2 - 2, 8, 8); break;
    case 'house': case 'inn': case 'smithy': {
      const roof = p.t === 'inn' ? '#3d6fb3' : p.t === 'smithy' ? '#59606e' : '#b5452f';
      shadow(c, px + pw / 2, py + ph - 1, pw / 2, 4);
      c.fillStyle = p.t === 'smithy' ? '#b9a98c' : '#eadbb8'; c.fillRect(px + 3, py + ph * .42, pw - 6, ph * .58 - 2);
      c.fillStyle = roof; c.beginPath(); c.moveTo(px - 2, py + ph * .5); c.lineTo(px + pw / 2, py + 2); c.lineTo(px + pw + 2, py + ph * .5); c.closePath(); c.fill();
      c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(px + 3, py + ph * .5, pw - 6, 4);
      c.fillStyle = '#6b4423'; c.fillRect(px + pw / 2 - 6, py + ph - 20, 12, 18);
      c.fillStyle = '#8fd0ff'; c.fillRect(px + 8, py + ph * .55, 9, 9); if (pw > 40) c.fillRect(px + pw - 17, py + ph * .55, 9, 9);
      if (p.t === 'inn') emojiAt(c, '🍺', px + pw / 2, py + ph * .38, 16); if (p.t === 'smithy') emojiAt(c, '⚒️', px + pw / 2, py + ph * .38, 16); break;
    }
    case 'castle': {
      shadow(c, px + pw / 2, py + ph - 1, pw / 2, 5);
      c.fillStyle = '#8f95a3'; c.fillRect(px + 6, py + 26, pw - 12, ph - 26); c.fillStyle = '#a7adbb'; c.fillRect(px + 6, py + 26, pw - 12, 8);
      for (let i = 0; i < 9; i++) { c.fillStyle = '#8f95a3'; c.fillRect(px + 6 + i * ((pw - 12) / 9), py + 20, (pw - 12) / 18, 7); }
      [[px, 0], [px + pw - 26, 0]].forEach(([tx]) => { c.fillStyle = '#7e8493'; c.fillRect(tx, py + 8, 26, ph - 8); c.fillStyle = '#b5452f'; c.beginPath(); c.moveTo(tx - 3, py + 12); c.lineTo(tx + 13, py - 6); c.lineTo(tx + 29, py + 12); c.fill(); c.fillStyle = '#222'; c.fillRect(tx + 10, py + 22, 6, 10); });
      c.fillStyle = '#3b2a1b'; rr(c, px + pw / 2 - 12, py + ph - 30, 24, 30, 11); c.fill(); c.fillStyle = '#d33'; c.fillRect(px + pw / 2 - 1, py + 20, 2, 10); c.fillRect(px + pw / 2 + 1, py + 20, 9, 5); break;
    }
  }
}

/* ---------- personagens (desenhados, com animação de caminhada) ---------- */
const PAL = {
  hero: { skin: '#f1c9a0', hair: '#4a2f1b', shirt: '#3f6ee8', pants: '#2b3558' },
  rita: { skin: '#f4d2b0', hair: '#7a3b1e', shirt: '#e0527a', pants: '#3a3a52' },
  tom: { skin: '#e8bd94', hair: '#222', shirt: '#38a37a', pants: '#44506e' },
  sam: { skin: '#c68c5e', hair: '#1c1c1c', shirt: '#f59a2b', pants: '#33415c' },
  carter: { skin: '#f1c9a0', hair: '#aaa', shirt: '#2d3a66', pants: '#222c4a' },
  lee: { skin: '#e9c39b', hair: '#111', shirt: '#7a3fb5', pants: '#2c2c3c' },
  hayes: { skin: '#e5b78c', hair: '#555', shirt: '#1d1f2b', pants: '#14151f' },
  baker: { skin: '#f1c9a0', hair: '#c96a1c', shirt: '#f5f0e6', pants: '#7a5a3a', hat: '#fff' },
  inn: { skin: '#f4d2b0', hair: '#8a4b2a', shirt: '#a64b5e', pants: '#5b3a2b', hat: null },
  guild: { skin: '#e8bd94', hair: '#b22', shirt: '#5a3f8e', pants: '#2f2447', hat: '#5a3f8e' },
  guard2: { skin: '#e8bd94', hair: '#333', shirt: '#8d97aa', pants: '#555d6e', hat: '#8d97aa' },
  king2: { skin: '#f1c9a0', hair: '#ddd', shirt: '#b8202e', pants: '#4b1a1a', hat: '#ffc83d' },
  guard: { skin: '#e8bd94', hair: '#333', shirt: '#8d97aa', pants: '#555d6e', hat: '#8d97aa' },
  king: { skin: '#f1c9a0', hair: '#ddd', shirt: '#b8202e', pants: '#4b1a1a', hat: '#ffc83d' },
};
function drawPerson(c, cx, fy, dir, walk, moving, pal, t) {
  // estilo "chibi": cabeça grande, corpo curto, contorno suave
  const sw = moving ? Math.sin(walk) : 0;
  const hop = moving ? Math.abs(Math.sin(walk)) * 2.2 : Math.sin(t / 500) * .6;
  const side = dir === 'left' || dir === 'right', f = dir === 'right' ? 1 : -1;
  shadow(c, cx, fy - 1, 10, 3.5);
  const ol = 'rgba(30,20,50,.55)';
  const by = fy - 14 - hop; // topo do corpo
  // pés
  c.fillStyle = '#3a2f4a';
  if (side) { c.fillRect(cx - 4 + sw * 4 * f, fy - 4, 6, 4); c.fillRect(cx - 2 - sw * 4 * f, fy - 4 - (sw * f > 0 ? 1 : 0), 6, 4); }
  else { c.fillRect(cx - 7, fy - 4 - Math.max(0, sw) * 3, 6, 4); c.fillRect(cx + 1, fy - 4 - Math.max(0, -sw) * 3, 6, 4); }
  // corpo
  c.fillStyle = pal.pants; rr(c, cx - 7, by + 7, 14, 6, 2); c.fill();
  c.fillStyle = pal.shirt; c.strokeStyle = ol; c.lineWidth = 1; rr(c, cx - 8, by - 1, 16, 12, 5); c.fill(); c.stroke();
  // braços
  c.fillStyle = pal.shirt;
  if (!side) { c.fillRect(cx - 11, by + 1 + sw * 2, 4, 8); c.fillRect(cx + 7, by + 1 - sw * 2, 4, 8); c.fillStyle = pal.skin; c.fillRect(cx - 11, by + 8 + sw * 2, 4, 3); c.fillRect(cx + 7, by + 8 - sw * 2, 4, 3); }
  else { c.fillRect(cx - 2 + sw * 3 * f, by + 1, 5, 8); c.fillStyle = pal.skin; c.fillRect(cx - 2 + sw * 3 * f, by + 8, 5, 3); }
  // cabeça grande
  const hy = by - 9;
  c.fillStyle = pal.skin; c.strokeStyle = ol; c.beginPath(); c.arc(cx, hy, 10, 0, 7); c.fill(); c.stroke();
  c.fillStyle = pal.hair;
  if (dir === 'up') { c.beginPath(); c.arc(cx, hy, 10.2, 0, 7); c.fill(); }
  else {
    c.beginPath(); c.arc(cx, hy - 1.5, 10.2, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(cx + 9, hy - 3); c.lineTo(cx - 9, hy - 3); c.fill();
    if (side) { c.beginPath(); c.arc(cx - f * 5, hy, 6, 0, 7); c.fill(); } else { c.fillRect(cx - 10, hy - 4, 3, 9); c.fillRect(cx + 7, hy - 4, 3, 9); }
  }
  if (dir === 'down') { c.fillStyle = '#2a2233'; c.beginPath(); c.arc(cx - 3.5, hy + 1.5, 1.7, 0, 7); c.arc(cx + 3.5, hy + 1.5, 1.7, 0, 7); c.fill(); c.fillStyle = 'rgba(255,120,120,.45)'; c.beginPath(); c.arc(cx - 6, hy + 4.5, 2, 0, 7); c.arc(cx + 6, hy + 4.5, 2, 0, 7); c.fill(); c.strokeStyle = '#7a4b3a'; c.lineWidth = 1; c.beginPath(); c.arc(cx, hy + 4, 2, .2, Math.PI - .2); c.stroke(); }
  if (side) { c.fillStyle = '#2a2233'; c.beginPath(); c.arc(cx + f * 4, hy + 1.5, 1.7, 0, 7); c.fill(); c.fillStyle = 'rgba(255,120,120,.45)'; c.beginPath(); c.arc(cx + f * 5, hy + 4.5, 2, 0, 7); c.fill(); }
  if (pal.hat) { c.fillStyle = pal.hat; c.strokeStyle = ol; rr(c, cx - 9, hy - 13, 18, 7, 3); c.fill(); c.stroke(); }
}
