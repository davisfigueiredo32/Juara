import Phaser from 'phaser';
import { Som } from '../audio/SomJogo.js';
import { estilo, corNumero } from './Tema.js';

// Botão com sombra, brilho e efeito de pressionar. Mesmo uso de antes; op é opcional:
// { fonte, largura, altura, depth }
export default function criarBotao(scene, x, y, texto, aoClicar, cor = '#2a8f5a', corHover = '#34b36f', op = {}) {
  const fonte = op.fonte || 28;
  const rotulo = scene.add.text(0, 0, texto, estilo(fonte)).setOrigin(0.5);
  const w = op.largura || Math.max(190, rotulo.width + 56);
  const h = op.altura || rotulo.height + 20;
  const fundo = scene.add.graphics();

  const desenhar = (css, pressionado) => {
    const dy = pressionado ? 4 : 0;
    const base = corNumero(css);
    const clara = Phaser.Display.Color.ValueToColor(base).lighten(22).color;
    const escura = Phaser.Display.Color.ValueToColor(base).darken(35).color;
    fundo.clear();
    fundo.fillStyle(0x000000, 0.35).fillRoundedRect(-w / 2, -h / 2 + 7, w, h, 9);
    fundo.fillStyle(escura, 1).fillRoundedRect(-w / 2, -h / 2 + 5 - (pressionado ? 3 : 0), w, h, 9);
    fundo.fillStyle(base, 1).fillRoundedRect(-w / 2, -h / 2 + dy, w, h, 9);
    fundo.fillStyle(clara, 0.55).fillRoundedRect(-w / 2 + 5, -h / 2 + 4 + dy, w - 10, h / 3, 6);
    fundo.lineStyle(3, 0x0b1f2a, 1).strokeRoundedRect(-w / 2, -h / 2 + dy, w, h, 9);
    rotulo.y = dy;
  };
  desenhar(cor, false);

  const botao = scene.add.container(x, y, [fundo, rotulo]);
  botao.setSize(w, h);
  botao.setInteractive({ useHandCursor: true });
  if (op.depth !== undefined) botao.setDepth(op.depth);

  botao.on('pointerover', () => desenhar(corHover, false));
  botao.on('pointerout', () => desenhar(cor, false));
  botao.on('pointerdown', () => {
    desenhar(corHover, true);
    Som.clique();
    aoClicar();
  });
  botao.on('pointerup', () => desenhar(corHover, false));
  botao.definirTexto = (novo) => rotulo.setText(novo);

  return botao;
}