import { Pix, registrar } from './Pix.js';

const LINHA = '#1a0f26';

function lodo(f) {
  const g = new Pix(24, 24);
  const larg = [8, 9, 8][f];
  const alt = [7, 6, 7][f];
  const cy = 15 + [0, 1, 0][f];
  g.e(12, cy, larg, alt, '#3f2a63');
  g.e(12, cy - 1, larg - 1, alt - 1, '#6a4c93');
  g.e(10, cy - 3, larg - 4, alt - 3, '#a587d1');
  g.e(8, cy - 5, 2, 1, '#e4d4ff');
  // pingos tóxicos
  g.r(5, cy + alt - 1, 2, 3 + (f === 1 ? 1 : 0), '#b4e33d');
  g.r(16, cy + alt - 1, 2, 2 + (f === 2 ? 1 : 0), '#b4e33d');
  g.p(11, cy + alt + 1, '#b4e33d');
  // manchas
  g.r(15, cy - 5, 2, 2, '#b4e33d'); g.p(7, cy + 2, '#b4e33d'); g.p(17, cy + 1, '#8fc22a');
  // olhos bravos
  g.r(8, cy - 3, 3, 4, '#ffffff'); g.r(13, cy - 3, 3, 4, '#ffffff');
  g.r(9, cy - 1, 2, 3, '#e53935'); g.r(13, cy - 1, 2, 3, '#e53935');
  g.p(9, cy - 1, '#1a0f26'); g.p(14, cy - 1, '#1a0f26');
  g.l(7, cy - 5, 11, cy - 4, '#1a0f26'); g.l(16, cy - 5, 12, cy - 4, '#1a0f26');
  // boca com dentes
  g.r(9, cy + 3, 7, 2, '#1a0f26');
  g.p(10, cy + 3, '#ffffff'); g.p(12, cy + 3, '#ffffff'); g.p(14, cy + 3, '#ffffff');
  g.contorno(LINHA);
  return g;
}

function espuma(f) {
  const g = new Pix(24, 24);
  const o = [0, 1, -1][f];
  const bolhas = [[7, 15, 5], [12, 12, 6], [17, 15, 5], [12, 17, 5], [9, 11, 3], [16, 11, 3]];
  for (const b of bolhas) g.e(b[0] + (b[0] < 12 ? -o : o) * 0 + (f === 2 ? 1 : 0), b[1] + (f === 1 ? -1 : 0), b[2], b[2], '#8aa81f');
  for (const b of bolhas) g.e(b[0], b[1] - 1 + (f === 1 ? -1 : 0), b[2] - 1, b[2] - 1, '#c8f04a');
  for (const b of bolhas) g.e(b[0] - 1, b[1] - 2 + (f === 1 ? -1 : 0), Math.max(1, b[2] - 3), Math.max(1, b[2] - 3), '#eaff9a');
  g.p(6, 12, '#ffffff'); g.p(8, 9, '#ffffff'); g.p(15, 9, '#ffffff'); g.p(19, 13, '#ffffff');
  // olhos
  g.r(9, 13, 3, 4, '#ffffff'); g.r(13, 13, 3, 4, '#ffffff');
  g.r(10, 14, 2, 3, '#1a1a2e'); g.r(14, 14, 2, 3, '#1a1a2e');
  g.p(10, 14, '#ffffff'); g.p(14, 14, '#ffffff');
  g.l(8, 12, 11, 13, '#4a5a10'); g.l(17, 12, 14, 13, '#4a5a10');
  g.r(11, 19, 4, 1, '#7a2d8f');
  g.contorno('#2f3a0a');
  return g;
}

function atirador(f) {
  const g = new Pix(24, 26);
  const inchar = f === 1 ? 1 : 0;
  g.e(12, 17, 9 + inchar, 7 + inchar, '#0b0b16');
  g.e(12, 16, 8 + inchar, 6 + inchar, '#23233a');
  g.e(9, 13, 4, 3, '#46466a');
  g.e(8, 12, 2, 1, '#8a8ab8');
  // bico (por onde cospe)
  g.r(10, 6 - inchar, 4, 6, '#23233a');
  g.r(9, 5 - inchar, 6, 2, '#46466a');
  g.r(10, 4 - inchar, 4, 1, '#0b0b16');
  g.p(12, 3 - inchar, f === 1 ? '#b4e33d' : '#0b0b16');
  // olhos
  g.r(7, 15, 4, 3, '#ffffff'); g.r(13, 15, 4, 3, '#ffffff');
  g.r(8, 15, 2, 3, '#e53935'); g.r(14, 15, 2, 3, '#e53935');
  g.l(6, 14, 10, 15, '#0b0b16'); g.l(17, 14, 13, 15, '#0b0b16');
  // pingos de óleo
  g.r(6, 24, 2, 2, '#23233a'); g.r(15, 24, 3, 2 - (f === 2 ? 1 : 0), '#23233a');
  g.p(18, 20, '#7a4fd0'); g.p(5, 19, '#3fbf9a');
  g.contorno('#05050c');
  return g;
}

function bruto(f) {
  const g = new Pix(30, 30);
  const p = f === 1 ? 1 : 0;
  // pernas (latas)
  g.r(8, 22, 5, 6 - p, '#9aa3ab'); g.r(17, 22, 5, 5 + p, '#9aa3ab');
  g.r(8, 22, 2, 6 - p, '#c9d0d6'); g.r(17, 22, 2, 5 + p, '#c9d0d6');
  g.r(7, 27 - p, 7, 2, '#3a3a3a'); g.r(16, 26 + p, 7, 2, '#3a3a3a');
  // corpo: caixa de papelão + saco
  g.r(6, 11, 18, 12, '#9a7240');
  g.r(6, 11, 18, 2, '#c49a5c');
  g.r(6, 20, 18, 3, '#6a4a28');
  g.r(13, 11, 4, 12, '#b88a50');
  g.r(8, 15, 5, 4, '#2b2b3a'); g.r(9, 15, 2, 2, '#4f4f66');
  g.r(17, 14, 5, 5, '#e8e8e8'); g.p(18, 15, '#e53935'); g.p(20, 17, '#2a9df4');
  // braços (garrafas)
  g.r(1, 12 + p, 5, 9, '#7fd0e8'); g.r(2, 12 + p, 2, 9, '#c8f4ff'); g.r(2, 10 + p, 3, 2, '#e53935');
  g.r(24, 12 - p, 5, 9, '#7fd0e8'); g.r(25, 12 - p, 2, 9, '#c8f4ff'); g.r(25, 10 - p, 3, 2, '#e53935');
  // cabeça (lata grande)
  g.r(8, 2, 14, 10, '#aeb6bd'); g.r(8, 2, 14, 2, '#e0e5e9'); g.r(8, 10, 14, 2, '#6f7880');
  g.r(10, 5, 4, 3, '#ff3b30'); g.r(16, 5, 4, 3, '#ff3b30');
  g.p(11, 5, '#ffe0a0'); g.p(17, 5, '#ffe0a0');
  g.l(9, 4, 14, 5, '#2a1a10'); g.l(21, 4, 16, 5, '#2a1a10');
  g.r(12, 9, 6, 1, '#2a1a10'); g.p(13, 9, '#ffffff'); g.p(16, 9, '#ffffff');
  g.r(13, 0, 4, 2, '#4a4a4a');
  // moscas / sujeira
  g.p(4, 6, '#222'); g.p(26, 7, '#222');
  g.contorno('#1c130c');
  return g;
}

function fumaca(f) {
  const g = new Pix(26, 24);
  const o = [0, 1, -1][f];
  const nuvens = [[8, 14, 6], [13, 10, 7], [18, 14, 6], [13, 16, 7], [6, 11, 3], [20, 11, 3]];
  for (const n of nuvens) g.e(n[0] + (n[0] > 13 ? o : -o), n[1], n[2], n[2] - 1, '#4a4f58');
  for (const n of nuvens) g.e(n[0] + (n[0] > 13 ? o : -o), n[1] - 1, n[2] - 1, n[2] - 2, '#7d838d');
  for (const n of nuvens) g.e(n[0] - 1 + (n[0] > 13 ? o : -o), n[1] - 3, Math.max(1, n[2] - 4), Math.max(1, n[2] - 5), '#b0b6bf');
  // fiapos
  g.l(9, 21, 8, 23 - f, '#4a4f58'); g.l(13, 22, 14, 24 - f, '#4a4f58'); g.l(18, 21, 19, 23, '#4a4f58');
  // olhos brilhantes
  g.r(9, 12, 3, 3, '#ffe27a'); g.r(15, 12, 3, 3, '#ffe27a');
  g.p(10, 13, '#e53935'); g.p(16, 13, '#e53935');
  g.l(8, 11, 12, 12, '#23262c'); g.l(19, 11, 15, 12, '#23262c');
  g.r(11, 17, 5, 1, '#23262c');
  g.contorno('#23262c');
  return g;
}

const GERADORES = { lodo, espuma, atirador, bruto, fumaca };

export function criarTexturasInimigos(scene) {
  for (const nome of Object.keys(GERADORES)) {
    for (let f = 0; f < 3; f++) {
      registrar(scene, 'ini_' + nome + '_' + f, GERADORES[nome](f).ampliar(2));
    }
  }
}

export function criarAnimacoesInimigos(scene) {
  const fps = { lodo: 5, espuma: 7, atirador: 4, bruto: 3, fumaca: 6 };
  for (const nome of Object.keys(GERADORES)) {
    const chave = 'ini_' + nome;
    if (scene.anims.exists(chave)) continue;
    scene.anims.create({
      key: chave,
      frames: [{ key: chave + '_0' }, { key: chave + '_1' }, { key: chave + '_0' }, { key: chave + '_2' }],
      frameRate: fps[nome],
      repeat: -1
    });
  }
}