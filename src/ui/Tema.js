import Phaser from 'phaser';

export const FONTE = '"Courier New", Courier, monospace';

export const COR = {
  marinho: 0x0b1f2a,
  azulEscuro: 0x12394a,
  agua: 0x2a9df4,
  aguaClara: 0x9fefff,
  verdeAgua: 0x7fd1c4,
  ouro: 0xffe082,
  vermelho: 0xe53935
};

export function estilo(tamanho, cor = '#ffffff', extra = {}) {
  return {
    fontFamily: FONTE,
    fontSize: tamanho + 'px',
    fontStyle: 'bold',
    color: cor,
    stroke: '#0b1f2a',
    strokeThickness: Math.max(3, Math.round(tamanho / 5)),
    ...extra
  };
}

// Painel com borda de pixel art e cantos dourados
export function painel(scene, x, y, w, h, op = {}) {
  const alfa = op.alfa === undefined ? 0.85 : op.alfa;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.28).fillRect(x + 3, y + 4, w, h);
  g.fillStyle(COR.marinho, alfa).fillRect(x, y, w, h);
  g.fillStyle(COR.azulEscuro, alfa).fillRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle(0xffffff, 0.07).fillRect(x + 3, y + 3, w - 6, Math.min(20, h / 3));
  g.lineStyle(2, op.borda === undefined ? COR.verdeAgua : op.borda, 1).strokeRect(x + 1, y + 1, w - 2, h - 2);
  g.fillStyle(op.cantos === undefined ? COR.ouro : op.cantos, 1);
  g.fillRect(x, y, 4, 4);
  g.fillRect(x + w - 4, y, 4, 4);
  g.fillRect(x, y + h - 4, 4, 4);
  g.fillRect(x + w - 4, y + h - 4, 4, 4);
  return g;
}

export function estrela(scene, x, y, raio, cheia) {
  const g = scene.add.graphics();
  const pontos = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? raio : raio * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pontos.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r });
  }
  g.fillStyle(cheia ? 0xffd23f : 0x23353f, 1);
  g.lineStyle(3, cheia ? 0x9a6a00 : 0x0b1f2a, 1);
  g.fillPoints(pontos, true);
  g.strokePoints(pontos, true);
  return g;
}

export function corNumero(css) {
  return Phaser.Display.Color.HexStringToColor(css).color;
}