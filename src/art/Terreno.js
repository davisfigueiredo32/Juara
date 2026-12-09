import { ruidoSuave, mulberry } from './Pix.js';

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

class Tela {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.canvas = document.createElement('canvas');
    this.canvas.width = w;
    this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d');
    this.img = this.ctx.createImageData(w, h);
  }
  px(x, y, cor, alfa = 255) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.img.data[i] = cor[0];
    this.img.data[i + 1] = cor[1];
    this.img.data[i + 2] = cor[2];
    this.img.data[i + 3] = alfa;
  }
  fim() {
    this.ctx.putImageData(this.img, 0, 0);
    return this.canvas;
  }
}

const PALETAS_CHAO = {
  sujo: {
    base: ['#7d8a52', '#86935a', '#74814c'], mancha: '#8a6d3b', claro: '#97a465', escuro: '#5f6b3c',
    trilha: '#a58a5a', trilhaEsc: '#8a7048'
  },
  vivo: {
    base: ['#4caf50', '#52b856', '#47a64b'], mancha: '#3d9444', claro: '#6bc864', escuro: '#368c3e',
    trilha: '#c4a46a', trilhaEsc: '#a98a54'
  }
};

// Chão de 800x600, pixels de 2x2. Gera manchas, trilha de terra e detalhes de relva.
export function gerarChao(estado, semente, detalhes) {
  const pal = PALETAS_CHAO[estado];
  const W = 400, H = 300;
  const tela = new Tela(W, H);
  const base = pal.base.map(rgb);
  const mancha = rgb(pal.mancha), claro = rgb(pal.claro), escuro = rgb(pal.escuro);
  const trilha = rgb(pal.trilha), trilhaEsc = rgb(pal.trilhaEsc);
  const rnd = mulberry(semente * 7 + 3);

  const pontosTrilha = [[200, 300], [190, 260], [214, 225], [198, 200], [150, 185]];
  const distTrilha = (x, y) => {
    let melhor = 999;
    for (let i = 0; i < pontosTrilha.length - 1; i++) {
      const [ax, ay] = pontosTrilha[i], [bx, by] = pontosTrilha[i + 1];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      melhor = Math.min(melhor, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
    }
    return melhor;
  };

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const r = rnd();
      let cor = base[r < 0.6 ? 0 : r < 0.85 ? 1 : 2];
      const n1 = ruidoSuave(x / 28, y / 28, semente);
      const n2 = ruidoSuave(x / 9, y / 9, semente + 11);
      if (n1 > 0.7) cor = estado === 'sujo' ? mancha : escuro;
      else if (n1 < 0.3) cor = r > 0.5 ? claro : cor;
      if (n2 > 0.78) cor = escuro;
      const d = distTrilha(x, y) + (n2 - 0.5) * 6;
      if (d < 6) cor = rnd() > 0.2 ? trilha : trilhaEsc;
      else if (d < 7.5 && rnd() > 0.5) cor = trilhaEsc;
      tela.px(x, y, cor);
    }
  }

  // folhinhas de relva espalhadas (pequenos traços)
  for (let i = 0; i < 900; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * H);
    if (distTrilha(x, y) < 8) continue;
    const c = rnd() > 0.5 ? claro : escuro;
    tela.px(x, y, c); tela.px(x, y - 1, c);
  }

  const ctx = tela.fim();
  // amplia 2x sem suavização
  const out = document.createElement('canvas');
  out.width = 800;
  out.height = 600;
  const o = out.getContext('2d');
  o.imageSmoothingEnabled = false;
  o.drawImage(ctx, 0, 0, 800, 600);

  // detalhes (tufos, florzinhas, seixos...) assados no chão
  for (const d of detalhes || []) {
    o.drawImage(d.canvas, Math.round(d.x - d.canvas.width / 2), Math.round(d.y - d.canvas.height));
  }
  return out;
}

// Lagoa 400x280 com 4 quadros de água animada, areia e espuma
export function gerarLagoaQuadros(limpa, quadros = 4) {
  const W = 200, H = 140;
  const areia = (limpa ? ['#ecdca4', '#e0cf92', '#f4e8b8'] : ['#cbb97b', '#bba96b', '#d6c68b']).map(rgb);
  const areiaMolhada = rgb(limpa ? '#cdb97a' : '#a99764');
  const aguas = (limpa
    ? ['#1f6fae', '#2a7fbf', '#3a92d1', '#5aaee4']
    : ['#435028', '#5b6b3a', '#6b7a44', '#7a7a3a']).map(rgb);
  const espuma = rgb(limpa ? '#bfe9ff' : '#aab070');
  const brilho = rgb(limpa ? '#ffffff' : '#c8cc90');
  const lista = [];

  for (let q = 0; q < quadros; q++) {
    const tela = new Tela(W, H);
    const rnd = mulberry(50 + q * 13 + (limpa ? 1 : 0));
    const fase = q / quadros;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x + 0.5 - W / 2, dy = y + 0.5 - H / 2;
        const nA = Math.hypot(dx / 95, dy / 65);
        if (nA > 1) continue;
        const nW = Math.hypot(dx / 85, dy / 55);
        const r = rnd();
        if (nW > 1.03) {
          let cor = areia[r < 0.62 ? 0 : r < 0.88 ? 1 : 2];
          if (nW < 1.1) cor = areiaMolhada;
          tela.px(x, y, cor);
        } else if (nW > 0.93) {
          // espuma que pulsa
          const pulso = ruidoSuave(x / 6 + fase * 6, y / 6, 3);
          tela.px(x, y, pulso > 0.5 ? espuma : aguas[3]);
        } else {
          // ondas: faixas que deslizam com o quadro
          const onda = Math.sin((x * 0.32 + y * 0.9) + fase * Math.PI * 2) + Math.sin((x * 0.15 - y * 0.5) - fase * Math.PI * 2) * 0.6;
          const n = ruidoSuave(x / 7 + fase * 5, y / 4, 8);
          let idx = 1;
          if (onda + n * 1.1 > 1.45) idx = 3;
          else if (onda + n * 1.1 > 0.7) idx = 2;
          else if (onda + n * 1.1 < -0.9) idx = 0;
          tela.px(x, y, aguas[idx]);
        }
      }
    }
    // reflexos do céu e brilhos que mudam a cada quadro
    for (let i = 0; i < 16; i++) {
      const x = 28 + Math.floor(rnd() * 144), y = 24 + Math.floor(rnd() * 92);
      if (Math.hypot((x - 100) / 80, (y - 70) / 50) > 0.9) continue;
      const c = 3 + Math.floor(rnd() * 5);
      for (let k = 0; k < c; k++) tela.px(x + k, y, brilho);
    }
    const c = tela.fim();
    const out = document.createElement('canvas');
    out.width = 400;
    out.height = 280;
    const o = out.getContext('2d');
    o.imageSmoothingEnabled = false;
    o.drawImage(c, 0, 0, 400, 280);
    lista.push(out);
  }
  return lista;
}