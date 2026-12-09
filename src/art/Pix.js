// Kit de pixel art: desenha em um canvas pequeno (1 unidade = 1 pixel de arte),
// aplica contorno automático e amplia sem suavização.
export function mulberry(semente) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Pix {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.c = document.createElement('canvas');
    this.c.width = w;
    this.c.height = h;
    this.x = this.c.getContext('2d');
  }

  r(x, y, w, h, cor) {
    this.x.fillStyle = cor;
    this.x.fillRect(Math.round(x), Math.round(y), w, h);
  }

  p(x, y, cor) {
    this.r(x, y, 1, 1, cor);
  }

  // elipse preenchida em pixels
  e(cx, cy, rx, ry, cor) {
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        if ((x * x) / (rx * rx + 0.35) + (y * y) / (ry * ry + 0.35) <= 1) this.p(cx + x, cy + y, cor);
      }
    }
  }

  // alfa do pixel (para só pintar detalhes por cima do que já existe)
  a(x, y) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0;
    return this.x.getImageData(x, y, 1, 1).data[3];
  }

  // linha de pixels (Bresenham)
  l(x0, y0, x1, y1, cor) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    for (;;) {
      this.p(x0, y0, cor);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
  }

  // contorno de 1 pixel ao redor de tudo que foi desenhado
  contorno(cor) {
    const img = this.x.getImageData(0, 0, this.w, this.h);
    const d = img.data;
    const w = this.w, h = this.h;
    const alfa = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
    const marcar = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (alfa(x, y) > 0) continue;
        if (alfa(x - 1, y) > 0 || alfa(x + 1, y) > 0 || alfa(x, y - 1) > 0 || alfa(x, y + 1) > 0) marcar.push([x, y]);
      }
    }
    this.x.fillStyle = cor;
    for (const m of marcar) this.x.fillRect(m[0], m[1], 1, 1);
    return this;
  }

  // gera o canvas ampliado (e opcionalmente espelhado)
  ampliar(escala = 2, espelhar = false) {
    const out = document.createElement('canvas');
    out.width = this.w * escala;
    out.height = this.h * escala;
    const ctx = out.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (espelhar) {
      ctx.translate(out.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(this.c, 0, 0, out.width, out.height);
    return out;
  }
}

export function registrar(scene, chave, canvas) {
  if (scene.textures.exists(chave)) scene.textures.remove(chave);
  scene.textures.addCanvas(chave, canvas);
}

// ruído de valor suave para manchas de terreno
export function ruidoSuave(x, y, semente) {
  const hash = (ix, iy) => {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(semente, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}