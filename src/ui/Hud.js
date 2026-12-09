import { painel, estilo } from './Tema.js';
import criarBotao from './criarBotao.js';

const D = 100;

// Interface do jogo: vida em corações, equilíbrio ambiental, missões, pontuação e recarga da Onda
export default class Hud {
  constructor(scene, o) {
    this.scene = scene;
    this.vidaMaxima = o.vidaMaxima;
    this.extras = o.extras;
    this.ultimoEq = -1;
    this.ultimaVida = -1;

    const px = 10, py = 10, pw = 270;
    const linhas = 2 + this.extras.length;
    const ph = 98 + linhas * 19;

    painel(scene, px, py, pw, ph).setDepth(D).setScrollFactor(0);

    this.coracoes = [];
    for (let i = 0; i < this.vidaMaxima; i++) {
      this.coracoes.push(scene.add.image(px + 26 + i * 27, py + 23, 'icone_coracao').setScale(1.3).setDepth(D + 1).setScrollFactor(0));
    }

    scene.add.image(px + 24, py + 52, 'icone_gota').setScale(1.1).setDepth(D + 1).setScrollFactor(0);
    this.bx = px + 44;
    this.by = py + 44;
    this.bw = pw - 58;
    this.bh = 17;
    const fundo = scene.add.graphics().setDepth(D + 1).setScrollFactor(0);
    fundo.fillStyle(0x061a24, 1).fillRect(this.bx, this.by, this.bw, this.bh);
    fundo.lineStyle(2, 0x7fd1c4, 1).strokeRect(this.bx, this.by, this.bw, this.bh);
    this.barra = scene.add.graphics().setDepth(D + 2).setScrollFactor(0);
    this.textoEq = scene.add.text(this.bx + this.bw / 2, this.by + this.bh / 2, '', estilo(12))
      .setOrigin(0.5).setDepth(D + 3).setScrollFactor(0);

    scene.add.text(px + 14, py + 70, 'MISSÃO: RESTAURAR A LAGOA', estilo(12, '#ffe082')).setDepth(D + 1).setScrollFactor(0);
    this.textos = [];
    for (let i = 0; i < linhas; i++) {
      this.textos.push(scene.add.text(px + 14, py + 88 + i * 19, '', estilo(14)).setDepth(D + 1).setScrollFactor(0));
    }

    // painel da direita
    painel(scene, 600, 10, 190, 78).setDepth(D).setScrollFactor(0);
    this.textoNivel = scene.add.text(695, 24, '', estilo(18, '#ffe082')).setOrigin(0.5).setDepth(D + 1).setScrollFactor(0);
    this.textoPontos = scene.add.text(695, 48, '', estilo(16)).setOrigin(0.5).setDepth(D + 1).setScrollFactor(0);
    this.textoRecorde = scene.add.text(695, 69, '', estilo(12, '#bfe8d0')).setOrigin(0.5).setDepth(D + 1).setScrollFactor(0);

    this.botaoPausa = criarBotao(scene, 646, 112, 'PAUSA', () => scene.alternarPausa(), '#3b6ea5', '#4d88c9',
      { fonte: 13, largura: 90, altura: 28, depth: D + 2 });
    this.botaoSom = criarBotao(scene, 746, 112, 'SOM', () => scene.alternarSom(), '#3b6ea5', '#4d88c9',
      { fonte: 13, largura: 90, altura: 28, depth: D + 2 });

    // recarga da Onda Purificadora
    painel(scene, 290, 562, 220, 30).setDepth(D).setScrollFactor(0);
    this.textoOnda = scene.add.text(300, 577, 'ONDA [E]', estilo(12, '#9fefff')).setOrigin(0, 0.5).setDepth(D + 1).setScrollFactor(0);
    this.ondaGraf = scene.add.graphics().setDepth(D + 1).setScrollFactor(0);
  }

  rotularSom(mudo) {
    this.botaoSom.definirTexto(mudo ? 'SOM OFF' : 'SOM ON');
  }

  atualizar(e) {
    if (e.vida !== this.ultimaVida) {
      this.ultimaVida = e.vida;
      this.coracoes.forEach((c, i) => {
        if (i < e.vida) c.clearTint().setAlpha(1);
        else c.setTintFill(0x1b2a33).setAlpha(0.8);
      });
    }

    const eq = Math.round(e.equilibrio * 100);
    if (eq !== this.ultimoEq) {
      this.ultimoEq = eq;
      this.barra.clear();
      const largura = Math.max(0, (this.bw - 4) * e.equilibrio);
      this.barra.fillStyle(0x2a9df4, 1).fillRect(this.bx + 2, this.by + 2, largura, this.bh - 4);
      this.barra.fillStyle(0x9fefff, 0.65).fillRect(this.bx + 2, this.by + 2, largura, 4);
      this.textoEq.setText(eq + '%');
    }

    const t = this.textos;
    t[0].setText('Lixo      ' + e.lixo + '/' + e.totalLixo).setColor(e.lixo >= e.totalLixo ? '#8fe88a' : '#ffffff');
    t[1].setText('Monstros  ' + e.mons + '/' + e.totalMons).setColor(e.mons >= e.totalMons ? '#8fe88a' : '#ffffff');
    this.extras.forEach((id, i) => {
      const x = e.extras[id];
      t[2 + i].setText((x.ok ? '✔ ' : '+ ') + x.rotulo + ' ' + x.feito + '/' + x.total)
        .setColor(x.ok ? '#8fe88a' : '#ffe082');
    });

    this.textoNivel.setText('NÍVEL ' + e.nivel + '/' + e.nivelMax);
    this.textoPontos.setText('PONTOS ' + e.pontos);
    this.textoRecorde.setText('RECORDE ' + e.recorde);

    const pronta = e.ondaRestante <= 0;
    const prop = pronta ? 1 : 1 - e.ondaRestante / e.ondaTotal;
    this.ondaGraf.clear();
    this.ondaGraf.fillStyle(0x061a24, 1).fillRect(370, 570, 130, 14);
    this.ondaGraf.fillStyle(pronta ? 0x9fefff : 0x2a7fbf, 1).fillRect(372, 572, 126 * prop, 10);
    if (pronta) this.ondaGraf.fillStyle(0xffffff, 0.4 + 0.3 * Math.sin(this.scene.time.now / 150)).fillRect(372, 572, 126, 3);
  }
}