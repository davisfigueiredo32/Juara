import { Pix, mulberry } from './Pix.js';

const LINHA = '#10301f';

// ---------- paletas de copas ----------
const PAL = {
  verde: { escuro: '#1f6b34', medio: '#2f9a47', claro: '#5cc968', brilho: '#9be88a', tronco: '#7a5232', troncoEsc: '#4e3320' },
  esmeralda: { escuro: '#14583f', medio: '#1f8a5f', claro: '#3fb985', brilho: '#7fe0b0', tronco: '#6e4a2e', troncoEsc: '#46301e' },
  oliva: { escuro: '#4a5a22', medio: '#6f8a2f', claro: '#9bb348', brilho: '#c6d96f', tronco: '#7d5a36', troncoEsc: '#50381f' },
  azulada: { escuro: '#1b5a58', medio: '#2a8a80', claro: '#4fb8a8', brilho: '#8fe0cf', tronco: '#6a4a33', troncoEsc: '#43301f' },
  ipeAmarelo: { escuro: '#d19a12', medio: '#ffc928', claro: '#ffe36a', brilho: '#fff4b0', tronco: '#6b4a30', troncoEsc: '#43301f' },
  ipeRosa: { escuro: '#c9457f', medio: '#ff7fb0', claro: '#ffb0cf', brilho: '#ffe0ec', tronco: '#6b4a30', troncoEsc: '#43301f' }
};

function opaco(g, x, y) { return g.a(x, y) > 0; }

function tronco(g, x, y0, y1, larg, pal) {
  g.r(x - larg / 2, y1, larg, y0 - y1, pal.tronco);
  g.r(x + larg / 2 - 1, y1, 1, y0 - y1, pal.troncoEsc);
  g.r(x - larg / 2 - 2, y0 - 2, 2, 2, pal.tronco);
  g.r(x + larg / 2, y0 - 2, 2, 2, pal.troncoEsc);
  g.p(x - 1, y1 + 4, pal.troncoEsc);
  g.p(x, y1 + 9, pal.troncoEsc);
}

function copaBlobs(g, rnd, cx, cy, espalhoX, espalhoY, n, rMin, rMax, pal) {
  const blobs = [];
  for (let i = 0; i < n; i++) {
    blobs.push({
      x: Math.round(cx + (rnd() * 2 - 1) * espalhoX),
      y: Math.round(cy + (rnd() * 2 - 1) * espalhoY),
      r: Math.round(rMin + rnd() * (rMax - rMin))
    });
  }
  blobs.sort((a, b) => a.y - b.y);
  for (const b of blobs) g.e(b.x + 1, b.y + 2, b.r, b.r - 1, pal.escuro);
  for (const b of blobs) {
    g.e(b.x, b.y, b.r, b.r - 1, pal.medio);
    g.e(b.x - 1, b.y - 2, Math.max(2, b.r - 3), Math.max(2, b.r - 4), pal.claro);
  }
  for (const b of blobs) g.e(b.x - 2, b.y - 3, Math.max(1, b.r - 6), Math.max(1, b.r - 7), pal.brilho);
  // folhinhas soltas para textura
  for (let i = 0; i < 40; i++) {
    const x = Math.round(cx + (rnd() * 2 - 1) * (espalhoX + rMax));
    const y = Math.round(cy + (rnd() * 2 - 1) * (espalhoY + rMax));
    if (opaco(g, x, y)) g.p(x, y, rnd() > 0.5 ? pal.escuro : pal.claro);
  }
  return blobs;
}

function frondosa(semente, pal, opc = {}) {
  const g = new Pix(44, 52);
  const rnd = mulberry(semente);
  tronco(g, 22, 51, 30, 5, pal);
  copaBlobs(g, rnd, 22, 20, opc.largura || 8, 6, opc.n || 7, opc.rMin || 7, opc.rMax || 10, pal);
  for (let i = 0; i < (opc.fruta ? 7 : 0); i++) {
    const x = Math.round(10 + rnd() * 24), y = Math.round(10 + rnd() * 20);
    if (opaco(g, x, y)) { g.p(x, y, opc.fruta); g.p(x, y - 1, '#fff0'); }
  }
  g.contorno(LINHA);
  return g;
}

function pinheiro(semente, pal) {
  const g = new Pix(36, 56);
  const rnd = mulberry(semente);
  tronco(g, 18, 55, 44, 4, pal);
  const camadas = 4;
  for (let i = 0; i < camadas; i++) {
    const topo = 3 + i * 11, h = 16, meia = 6 + i * 3;
    for (let y = 0; y < h; y++) {
      const m = Math.round(meia * (y / h)) + 1;
      const irreg = (y % 4 === 3) ? 1 : 0;
      g.r(18 - m - irreg, topo + y, (m + irreg) * 2, 1, pal.escuro);
      g.r(18 - m + 1, topo + y, (m) * 2 - 2, 1, pal.medio);
      g.r(18 - m + 1, topo + y, Math.max(1, Math.round(m * 0.8)), 1, pal.claro);
    }
    for (let k = 0; k < 6; k++) {
      const y = topo + 6 + Math.round(rnd() * 8), x = 18 - meia + Math.round(rnd() * meia * 1.6);
      if (opaco(g, x, y)) g.p(x, y, pal.brilho);
    }
  }
  g.contorno(LINHA);
  return g;
}

function palmeira(semente, pal) {
  const g = new Pix(48, 56);
  const rnd = mulberry(semente);
  const ox = 22, oy = 55, tx = 27, ty = 16;
  const curva = rnd() > 0.5 ? 1 : -1;
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    pts.push([ox + (tx - ox) * t + Math.sin(t * Math.PI) * 3 * curva, oy + (ty - oy) * t]);
  }
  pts.forEach((p, i) => {
    const w = i < 6 ? 4 : 3;
    g.r(p[0] - w / 2, p[1], w, 2, i % 3 === 0 ? '#8a6038' : pal.tronco);
    g.p(p[0] + w / 2 - 1, p[1], pal.troncoEsc);
  });
  const topo = pts[pts.length - 1];
  const fronds = 8;
  for (let f = 0; f < fronds; f++) {
    const ang = (-Math.PI * 0.95) + (Math.PI * 0.9) * (f / (fronds - 1)) + (rnd() - 0.5) * 0.2;
    const comp = 15 + rnd() * 5;
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const x = topo[0] + Math.cos(ang) * comp * t;
      const y = topo[1] + Math.sin(ang) * comp * t * 0.55 + t * t * comp * 0.7;
      g.r(x, y, 2, 1, i % 2 ? pal.medio : pal.claro);
      if (i % 2 === 0 && i > 3) {
        g.p(x, y + 2, pal.escuro);
        g.p(x + (Math.cos(ang) > 0 ? 1 : -1), y + 3, pal.escuro);
      }
    }
  }
  g.e(topo[0], topo[1] + 2, 2, 2, '#6b4a2a');
  g.p(topo[0] - 2, topo[1] + 4, '#7d5a34');
  g.p(topo[0] + 2, topo[1] + 4, '#7d5a34');
  g.contorno(LINHA);
  return g;
}

function chorao(semente, pal) {
  const g = new Pix(48, 54);
  const rnd = mulberry(semente);
  tronco(g, 24, 53, 24, 5, pal);
  copaBlobs(g, rnd, 24, 14, 9, 3, 6, 7, 9, pal);
  for (let x = 8; x <= 40; x += 2) {
    const topo = 20 + Math.round(Math.sin(x * 0.7) * 2);
    const comp = 10 + Math.round(rnd() * 12);
    for (let y = 0; y < comp; y++) {
      if (opaco(g, x, topo + y) && y < 2) continue;
      g.p(x, topo + y, y % 4 === 3 ? pal.claro : (x % 4 === 0 ? pal.medio : pal.escuro));
    }
  }
  g.contorno(LINHA);
  return g;
}

function seca(semente) {
  const g = new Pix(44, 52);
  const rnd = mulberry(semente);
  const pal = { tronco: '#6a5a4a', troncoEsc: '#3f352b' };
  const ramo = (x, y, ang, comp, prof) => {
    const x1 = x + Math.cos(ang) * comp, y1 = y + Math.sin(ang) * comp;
    g.l(x, y, x1, y1, prof > 1 ? pal.tronco : '#857463');
    if (prof > 2) g.l(x + 1, y, x1 + 1, y1, pal.troncoEsc);
    if (prof > 0) {
      ramo(x1, y1, ang - 0.5 - rnd() * 0.3, comp * 0.72, prof - 1);
      ramo(x1, y1, ang + 0.5 + rnd() * 0.3, comp * 0.72, prof - 1);
    } else if (rnd() > 0.55) {
      g.p(x1, y1, '#a07a3a');
    }
  };
  g.r(20, 34, 4, 17, pal.tronco);
  g.r(23, 34, 1, 17, pal.troncoEsc);
  g.r(17, 49, 3, 2, pal.tronco); g.r(24, 49, 3, 2, pal.troncoEsc);
  ramo(22, 34, -Math.PI / 2, 12, 4);
  g.contorno('#241d17');
  return g;
}

// ---------- arbustos ----------
function arbusto(semente, pal, detalhe) {
  const g = new Pix(26, 18);
  const rnd = mulberry(semente);
  const blobs = [[7, 11, 6], [13, 8, 7], [19, 11, 6], [13, 12, 7]];
  for (const b of blobs) g.e(b[0] + 1, b[1] + 1, b[2], b[2] - 2, pal.escuro);
  for (const b of blobs) { g.e(b[0], b[1], b[2], b[2] - 2, pal.medio); }
  for (const b of blobs) g.e(b[0] - 1, b[1] - 2, b[2] - 3, Math.max(1, b[2] - 5), pal.claro);
  for (let i = 0; i < 18; i++) {
    const x = Math.round(3 + rnd() * 20), y = Math.round(3 + rnd() * 12);
    if (opaco(g, x, y)) g.p(x, y, rnd() > 0.5 ? pal.escuro : pal.brilho);
  }
  if (detalhe) {
    for (let i = 0; i < 9; i++) {
      const x = Math.round(4 + rnd() * 18), y = Math.round(4 + rnd() * 10);
      if (opaco(g, x, y)) { g.p(x, y, detalhe[0]); if (detalhe[1]) g.p(x + 1, y, detalhe[1]); }
    }
  }
  g.contorno(LINHA);
  return g;
}

// ---------- detalhes de chão (viram parte do terreno) ----------
function tufo(semente, cores) {
  const g = new Pix(9, 9);
  const rnd = mulberry(semente);
  const n = 4 + Math.round(rnd() * 2);
  for (let i = 0; i < n; i++) {
    const x = 1 + Math.round((i / (n - 1)) * 6);
    const h = 3 + Math.round(rnd() * 4);
    const dx = Math.round((rnd() - 0.5) * 3);
    g.l(x, 8, x + dx, 8 - h, cores[i % cores.length]);
  }
  return g;
}

function florzinha(cor, centro, tipo) {
  const g = new Pix(7, 9);
  g.l(3, 8, 3, 4, '#2c8a40');
  g.p(2, 6, '#3fae55'); g.p(4, 7, '#3fae55');
  if (tipo === 'margarida') {
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]]) g.p(3 + dx, 3 + dy, cor);
    g.p(3, 3, centro);
  } else if (tipo === 'sino') {
    g.r(2, 2, 3, 3, cor); g.p(1, 4, cor); g.p(5, 4, cor); g.p(3, 5, centro);
  } else {
    g.r(2, 2, 3, 3, cor); g.p(3, 1, cor); g.p(3, 5, cor); g.p(3, 3, centro);
  }
  return g;
}

function seixo(semente) {
  const g = new Pix(7, 5);
  const rnd = mulberry(semente);
  const w = 3 + Math.round(rnd() * 2);
  g.e(3, 2, Math.floor(w / 2), 1, '#9a9a9a');
  g.p(2, 1, '#c8c8c8');
  g.r(2, 3, w, 1, '#6a6a6a');
  return g;
}

function concha(tipo) {
  const g = new Pix(8, 6);
  if (tipo === 0) {
    g.e(4, 3, 3, 2, '#ffd9c4'); g.l(4, 1, 4, 4, '#e8a88c'); g.l(2, 2, 3, 4, '#e8a88c'); g.l(6, 2, 5, 4, '#e8a88c');
  } else {
    g.l(4, 0, 4, 5, '#ff8f6a'); g.l(0, 2, 7, 3, '#ff8f6a'); g.l(1, 0, 6, 5, '#ff8f6a'); g.p(4, 3, '#ffd0b8');
  }
  return g;
}

// ---------- pedras, troncos, cogumelos ----------
function pedra(semente, w, h, musgo) {
  const g = new Pix(w, h);
  const rnd = mulberry(semente);
  g.e(Math.floor(w / 2), Math.floor(h / 2) + 1, Math.floor(w / 2) - 1, Math.floor(h / 2) - 1, '#6f7479');
  g.e(Math.floor(w / 2) - 1, Math.floor(h / 2), Math.floor(w / 2) - 2, Math.floor(h / 2) - 2, '#9aa0a6');
  g.e(Math.floor(w / 2) - 3, Math.floor(h / 2) - 2, Math.max(2, Math.floor(w / 4)), Math.max(1, Math.floor(h / 4)), '#c4cacf');
  for (let i = 0; i < 8; i++) {
    const x = Math.round(2 + rnd() * (w - 4)), y = Math.round(2 + rnd() * (h - 4));
    if (opaco(g, x, y)) g.p(x, y, '#5a5f64');
  }
  if (musgo) {
    for (let i = 0; i < 12; i++) {
      const x = Math.round(2 + rnd() * (w - 4)), y = Math.round(1 + rnd() * (h / 2));
      if (opaco(g, x, y)) g.p(x, y, rnd() > 0.5 ? '#4f9a46' : '#6dbd5a');
    }
  }
  g.contorno('#26292c');
  return g;
}

function tronco_caido() {
  const g = new Pix(34, 13);
  g.r(2, 3, 28, 8, '#7a5232');
  g.r(2, 3, 28, 2, '#9a6c42');
  g.r(2, 9, 28, 2, '#4e3320');
  g.e(30, 7, 3, 4, '#c79a62');
  g.e(30, 7, 1, 2, '#8a6038');
  for (let i = 0; i < 4; i++) g.l(6 + i * 6, 5, 8 + i * 6, 8, '#5d3d25');
  g.e(10, 2, 4, 2, '#4f9a46'); g.e(20, 2, 3, 1, '#6dbd5a');
  g.contorno('#2a1a10');
  return g;
}

function cogumelo(cor) {
  const g = new Pix(10, 10);
  g.r(4, 5, 2, 4, '#f3ead6');
  g.e(5, 4, 4, 3, cor);
  g.r(1, 5, 8, 1, '#7a2230');
  g.p(3, 3, '#ffffff'); g.p(6, 2, '#ffffff'); g.p(7, 4, '#ffffff');
  g.contorno('#2a1018');
  return g;
}

// ---------- plantas aquáticas ----------
function junco(semente, taboa) {
  const g = new Pix(14, 28);
  const rnd = mulberry(semente);
  const n = taboa ? 3 : 5;
  for (let i = 0; i < n; i++) {
    const x = 2 + Math.round((i / (n - 1)) * 9);
    const topo = 2 + Math.round(rnd() * 8);
    const dx = Math.round((rnd() - 0.5) * 4);
    g.l(x, 27, x + dx, topo, i % 2 ? '#3f9a4a' : '#2b7a3a');
    if (taboa) g.r(x + dx - 1, topo - 1, 2, 5, '#7a4a2a');
  }
  g.contorno('#12361e');
  return g;
}

function vitoriaRegia(flor) {
  const g = new Pix(22, 11);
  g.e(11, 6, 10, 4, '#1f7a3f');
  g.e(11, 5, 9, 3, '#35a653');
  g.e(9, 4, 4, 1, '#5fd07a');
  g.r(11, 5, 11, 1, '#1d6d9a');
  g.r(11, 6, 11, 1, '#1d6d9a');
  if (flor) {
    g.e(11, 4, 2, 2, '#ff8fb8'); g.p(11, 2, '#ffd0e0'); g.p(9, 3, '#ffd0e0'); g.p(13, 3, '#ffd0e0'); g.p(11, 4, '#ffe27a');
  }
  g.contorno('#12361e');
  return g;
}

// ---------- fauna e objetos ----------
function garca(voo) {
  const g = new Pix(24, 28);
  const B = '#f4f6fa', S = '#c4ccd8', P = '#f2a23a';
  if (!voo) {
    g.l(12, 26, 12, 18, P); g.l(15, 26, 15, 18, P);
    g.e(13, 15, 6, 4, B); g.e(12, 14, 4, 2, S);
    g.l(17, 12, 19, 6, B); g.l(18, 12, 20, 6, B);
    g.e(20, 5, 2, 2, B); g.l(22, 5, 26, 6, P);
    g.p(20, 4, '#20303f');
    g.r(6, 15, 4, 2, S);
  } else {
    g.e(12, 14, 5, 3, B);
    g.l(12, 14, 1, 5 + voo * 5, B); g.l(13, 13, 2, 3 + voo * 5, B);
    g.l(12, 14, 23, 5 + voo * 5, B); g.l(11, 13, 22, 3 + voo * 5, B);
    g.e(20, 11, 2, 2, B); g.l(22, 11, 25, 12, P); g.p(20, 10, '#20303f');
    g.l(8, 15, 2, 19, P);
  }
  g.contorno('#26303c');
  return g;
}

function peixe() {
  const g = new Pix(12, 7);
  g.e(5, 3, 4, 2, '#ffb347'); g.e(4, 2, 2, 1, '#ffe0a0');
  g.l(9, 3, 11, 1, '#ff8f2a'); g.l(9, 3, 11, 5, '#ff8f2a');
  g.p(3, 2, '#20303f');
  g.contorno('#6a2f0e');
  return g;
}

function semente(quadro) {
  const g = new Pix(14, 14);
  g.e(7, 7, quadro ? 6 : 5, quadro ? 6 : 5, 'rgba(140,255,230,0.35)');
  g.e(7, 7, 3, 4, '#ffd23f');
  g.e(6, 6, 1, 2, '#fff4b0');
  g.r(7, 2, 1, 2, '#3fae55'); g.p(8, 3, '#3fae55'); g.p(9, 2, '#6fe08a');
  g.contorno('#7a4a0a');
  return g;
}

function poca() {
  const g = new Pix(34, 16);
  g.e(17, 8, 15, 6, '#14101c');
  g.e(15, 7, 11, 4, '#251c36');
  g.e(12, 6, 5, 2, '#3a2a58');
  g.l(8, 7, 14, 5, '#7a4fd0'); g.l(18, 9, 26, 8, '#3fbf9a'); g.l(10, 10, 16, 10, '#b04fa0');
  g.p(24, 5, '#d8c8ff'); g.p(13, 5, '#d8c8ff');
  g.contorno('#0a0710');
  return g;
}

function folha(cor, clara) {
  const g = new Pix(6, 6);
  g.l(0, 5, 4, 1, cor); g.l(1, 5, 5, 2, cor); g.l(1, 4, 4, 1, clara);
  g.p(0, 5, '#6a4a2a');
  return g;
}

function nuvem() {
  const g = new Pix(44, 18);
  g.e(11, 11, 10, 5, '#dff1f8'); g.e(22, 8, 11, 6, '#dff1f8'); g.e(33, 11, 9, 5, '#dff1f8');
  g.e(11, 9, 8, 3, '#ffffff'); g.e(22, 6, 9, 4, '#ffffff'); g.e(33, 9, 7, 3, '#ffffff');
  g.r(6, 14, 32, 2, '#bcd9e6');
  return g;
}

// ---------- registro ----------
export function gerarVegetacao() {
  const t = {};
  const arv = [];
  const add = (chave, pix, meta) => { t[chave] = pix; if (meta) arv.push({ chave, ...meta }); };

  add('arv_carvalho_0', frondosa(11, PAL.verde), { tipo: 'copa', solido: true });
  add('arv_carvalho_1', frondosa(23, PAL.esmeralda, { n: 8, rMax: 11 }), { tipo: 'copa', solido: true });
  add('arv_carvalho_2', frondosa(37, PAL.oliva, { n: 6 }), { tipo: 'copa', solido: true });
  add('arv_frutifera', frondosa(51, PAL.azulada, { n: 7, fruta: '#ff4d4d' }), { tipo: 'copa', solido: true });
  add('arv_pinheiro_0', pinheiro(5, PAL.esmeralda), { tipo: 'cone', solido: true });
  add('arv_pinheiro_1', pinheiro(9, PAL.azulada), { tipo: 'cone', solido: true });
  add('arv_palmeira_0', palmeira(3, PAL.verde), { tipo: 'palma', solido: true });
  add('arv_palmeira_1', palmeira(8, PAL.oliva), { tipo: 'palma', solido: true });
  add('arv_chorao', chorao(17, PAL.verde), { tipo: 'chorao', solido: true });
  add('arv_ipe_amarelo', frondosa(61, PAL.ipeAmarelo, { n: 8, rMax: 10 }), { tipo: 'ipe', solido: true });
  add('arv_ipe_rosa', frondosa(71, PAL.ipeRosa, { n: 8, rMax: 10 }), { tipo: 'ipe', solido: true });
  add('arv_seca', seca(4), { tipo: 'seca', solido: true });

  add('arb_verde', arbusto(1, PAL.verde));
  add('arb_rosa', arbusto(2, PAL.esmeralda, ['#ff7fb0', '#ffc0d8']));
  add('arb_amarelo', arbusto(3, PAL.oliva, ['#ffd23f', '#fff0a0']));
  add('arb_frutas', arbusto(4, PAL.verde, ['#e8373d', '#ff8a8a']));
  add('arb_seco', arbusto(5, { escuro: '#5a4a28', medio: '#7d6a38', claro: '#a08a4c', brilho: '#c4aa66' }, ['#8a5a28']));

  add('tufo_0', tufo(1, ['#3f9a4a', '#58b85a', '#2b7a3a']));
  add('tufo_1', tufo(2, ['#4aa84f', '#6fcf6a', '#35863f']));
  add('tufo_2', tufo(3, ['#7fa84a', '#a0c860', '#5a8a36']));
  add('flor_margarida', florzinha('#ffffff', '#ffd23f', 'margarida'));
  add('flor_sino', florzinha('#7a9cff', '#ffffff', 'sino'));
  add('flor_rosinha', florzinha('#ff7fb0', '#ffe27a', 'tulipa'));
  add('flor_laranja', florzinha('#ff9a3d', '#fff0a0', 'tulipa'));
  add('flor_roxa', florzinha('#b07aff', '#ffe27a', 'sino'));
  for (let i = 0; i < 3; i++) add('seixo_' + i, seixo(i + 7));
  add('concha_0', concha(0));
  add('concha_1', concha(1));

  add('pedra_g', pedra(31, 30, 20, true));
  add('pedra_m', pedra(32, 22, 15, false));
  add('pedra_p', pedra(33, 14, 10, false));
  add('tronco_caido', tronco_caido());
  add('cogumelo_0', cogumelo('#e8373d'));
  add('cogumelo_1', cogumelo('#ff9a3d'));

  add('junco_0', junco(1, false));
  add('junco_1', junco(2, false));
  add('taboa_0', junco(3, true));
  add('vitoria_0', vitoriaRegia(false));
  add('vitoria_1', vitoriaRegia(true));

  add('garca_0', garca(0));
  add('garca_voo_0', garca(1));
  add('garca_voo_1', garca(-1));
  add('peixe', peixe());
  add('semente_0', semente(0));
  add('semente_1', semente(1));
  add('poca', poca());
  add('nuvem', nuvem());
  add('folha_verde', folha('#4cc46a', '#8fe88a'));
  add('folha_laranja', folha('#e8872a', '#ffc46a'));
  add('folha_amarela', folha('#e8c52a', '#fff08a'));

  return { texturas: t, arvores: arv };
}