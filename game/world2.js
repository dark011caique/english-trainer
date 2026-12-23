'use strict';
/* Fase 2 (B2/C1): novos cenários — Sede da empresa e Interior do castelo. */
WORLD_DEFS.office2 = {
  kind: 'office', name: '🏢 Sede (fase 2)', spawn: [4, 3],
  zones: [
    { id: 'lobby', en: 'Lobby', x: 1, y: 1, w: 8, h: 5, floor: 'marble' },
    { id: 'boardroom', en: 'Boardroom', x: 10, y: 1, w: 7, h: 5, floor: 'wood2' },
    { id: 'cafeteria', en: 'Cafeteria', x: 18, y: 1, w: 5, h: 5, floor: 'tile' },
    { id: 'datacenter', en: 'Data center', x: 1, y: 7, w: 8, h: 6, floor: 'dark' },
    { id: 'exec', en: 'Executive floor', x: 10, y: 7, w: 7, h: 6, floor: 'carpet' },
    { id: 'terrace', en: 'Terrace', x: 18, y: 7, w: 5, h: 6, floor: 'grass' },
  ],
  doors: [[9, 3], [17, 3], [4, 6], [5, 6], [13, 6], [14, 6], [20, 6], [9, 9], [17, 9]],
  props: [
    P_('plant', 1, 1), P_('plant', 8, 1), P_('plant', 1, 5), P_('plant', 8, 5), P_('desk', 3, 1, 3, 1), P_('sofa', 2, 4, 2, 1), P_('sofa', 5, 4, 2, 1),
    P_('table', 11, 3, 5, 2), P_('board', 16, 1), P_('plant', 10, 5), P_('plant', 16, 5), P_('board', 10, 1),
    P_('counter', 18, 1, 3, 1), P_('coffee', 21, 1), P_('fridge', 22, 1), P_('table', 19, 3, 2, 1), P_('plant', 22, 5),
    P_('server', 2, 8), P_('server', 3, 8), P_('server', 5, 8), P_('server', 6, 8), P_('server', 2, 11), P_('server', 3, 11), P_('server', 5, 11), P_('server', 6, 11), P_('plant', 8, 12),
    P_('desk', 11, 8, 2, 1), P_('desk', 14, 8, 2, 1), P_('desk', 11, 11, 2, 1), P_('desk', 14, 11, 2, 1), P_('printer', 16, 12), P_('plant', 10, 12),
    P_('plant', 18, 7), P_('plant', 22, 7), P_('plant', 18, 12), P_('plant', 22, 12), P_('sofa', 20, 11, 2, 1), P_('table', 19, 9, 2, 1),
  ],
};
WORLD_DEFS.rpg2 = {
  kind: 'office', name: '🗡️ Castelo (fase 2)', spawn: [4, 8],
  zones: [
    { id: 'library', en: 'Library', x: 1, y: 1, w: 6, h: 5, floor: 'wood' },
    { id: 'throne', en: 'Throne room', x: 8, y: 1, w: 8, h: 5, floor: 'redcarpet' },
    { id: 'armory', en: 'Armory', x: 17, y: 1, w: 6, h: 5, floor: 'stone' },
    { id: 'courtyard', en: 'Courtyard', x: 1, y: 7, w: 10, h: 6, floor: 'grass' },
    { id: 'dungeon', en: 'Dungeon', x: 12, y: 7, w: 5, h: 6, floor: 'dark' },
    { id: 'lair', en: "Dragon's lair", x: 18, y: 7, w: 5, h: 6, floor: 'dirt' },
  ],
  doors: [[7, 3], [16, 3], [4, 6], [5, 6], [9, 6], [13, 6], [20, 6], [11, 10], [17, 10]],
  props: [
    P_('bookshelf', 1, 1), P_('bookshelf', 2, 1), P_('bookshelf', 3, 1), P_('bookshelf', 5, 1), P_('bookshelf', 6, 1), P_('table', 3, 3, 2, 1),
    P_('throne', 11, 1, 2, 1), P_('pillar', 9, 2), P_('pillar', 14, 2), P_('pillar', 9, 5), P_('pillar', 14, 5),
    P_('stall', 18, 2, 2, 1), P_('stall', 21, 2, 2, 1), P_('table', 19, 4, 3, 1),
    P_('tree', 2, 8), P_('tree', 2, 11), P_('tree', 9, 8), P_('tree', 9, 12), P_('fountain', 5, 9, 2, 2), P_('bush', 3, 12), P_('bush', 8, 11),
    P_('rock', 13, 8), P_('rock', 15, 11), P_('rock', 14, 12), P_('bookshelf', 16, 8),
    P_('rock', 19, 8), P_('rock', 21, 11), P_('rock', 22, 8), P_('rock', 19, 12),
  ],
};

/* pisos e props novos: encapsulam as funções originais */
const _dft = drawFloorTile;
drawFloorTile = function (c, type, x, y) {
  const px = x * T, py = y * T;
  if (type === 'marble') { c.fillStyle = (x + y) % 2 ? '#f7f2e8' : '#e6dfcf'; c.fillRect(px, py, T, T); c.fillStyle = 'rgba(120,100,70,.12)'; c.fillRect(px + 6, py + 6, 8, 1); c.fillRect(px + 18, py + 20, 9, 1); return; }
  if (type === 'redcarpet') { c.fillStyle = '#a3243a'; c.fillRect(px, py, T, T); c.fillStyle = 'rgba(255,200,80,.25)'; c.fillRect(px, py, T, 2); c.fillRect(px, py + T - 2, T, 2); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(px + 14, py, 4, T); return; }
  _dft(c, type, x, y);
};
const _dp = drawProp;
drawProp = function (c, p, time) {
  const px = p.x * T, py = p.y * T, pw = p.w * T;
  if (p.t === 'bookshelf') {
    c.fillStyle = '#6b4423'; c.fillRect(px + 1, py + 1, T - 2, T - 1);
    ['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c', '#9b59b6'].forEach((col, i) => { c.fillStyle = col; c.fillRect(px + 3 + i * 5, py + 4, 4, 10); c.fillStyle = col; c.fillRect(px + 3 + ((i + 2) % 5) * 5, py + 17, 4, 10); });
    c.fillStyle = '#4a2f18'; c.fillRect(px + 1, py + 15, T - 2, 2); return;
  }
  if (p.t === 'throne') { shadow(c, px + pw / 2, py + 30, pw / 2 - 2, 4); c.fillStyle = '#7a1624'; rr(c, px + 6, py - 2, pw - 12, 32, 6); c.fill(); c.fillStyle = '#ffc83d'; c.fillRect(px + 6, py - 2, pw - 12, 4); c.fillRect(px + pw / 2 - 2, py + 6, 4, 16); rr(c, px + 12, py + 14, pw - 24, 12, 4); c.fill(); return; }
  if (p.t === 'pillar') { shadow(c, px + 16, py + 30, 10, 3); c.fillStyle = '#d7d2c4'; c.fillRect(px + 8, py + 2, 16, 27); c.fillStyle = '#efeadc'; c.fillRect(px + 6, py, 20, 5); c.fillRect(px + 6, py + 26, 20, 5); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(px + 20, py + 5, 3, 21); return; }
  _dp(c, p, time);
};
