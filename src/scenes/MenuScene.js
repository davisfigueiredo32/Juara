import Phaser from 'phaser';
import criarBotao from '../ui/criarBotao.js';
import { criarPaisagem } from '../ui/Paisagem.js';
import { painel, estilo } from '../ui/Tema.js';
import { Som } from '../audio/SomJogo.js';
import { lerRecorde } from '../config/Recorde.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.cameras.main.fadeIn(500);
    this.iniciando = false;
    criarPaisagem(this, 'vivo');

    // personagens animados
    const juara = this.add.sprite(120, 470, 'jr_baixo_parada_0').setScale(3.2).setDepth(20);
    juara.play('jr_baixo_parada');
    this.add.ellipse(120, 534, 90, 18, 0x000000, 0.3).setDepth(19);
    this.tweens.add({ targets: juara, y: 464, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const inimigos = [['ini_lodo', 650, 505, 2.2], ['ini_espuma', 725, 470, 1.9], ['ini_atirador', 580, 460, 1.7]];
    for (const [chave, x, y, esc] of inimigos) {
      const s = this.add.sprite(x, y, chave + '_0').setScale(esc).setDepth(20);
      s.play(chave);
      this.tweens.add({ targets: s, y: y - 6, duration: 700 + x, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    // logotipo
    this.add.text(400, 106, 'JUARA', estilo(104, '#1d6b6b', { strokeThickness: 16, stroke: '#0b1f2a' })).setOrigin(0.5).setDepth(30);
    const titulo = this.add.text(400, 98, 'JUARA', estilo(104, '#e9fff4', { strokeThickness: 12, stroke: '#0b3a3a' })).setOrigin(0.5).setDepth(31);
    this.tweens.add({ targets: titulo, y: 92, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const fita = this.add.graphics().setDepth(30);
    fita.fillStyle(0x0b1f2a, 1).fillRect(208, 162, 384, 38);
    fita.fillStyle(0x2a8f5a, 1).fillRect(212, 165, 376, 32);
    fita.fillStyle(0x8fe88a, 0.4).fillRect(212, 165, 376, 8);
    fita.fillStyle(0x0b1f2a, 1).fillTriangle(208, 162, 188, 181, 208, 200).fillTriangle(592, 162, 612, 181, 592, 200);
    fita.fillStyle(0x1d6b3f, 1).fillTriangle(210, 166, 194, 181, 210, 196).fillTriangle(590, 166, 606, 181, 590, 196);
    this.add.text(400, 181, 'A GUARDIÃ DA LAGOA', estilo(22, '#ffffff')).setOrigin(0.5).setDepth(31);

    this.add.text(400, 222, 'Recolha o lixo, derrote os monstros da poluição\ne restaure o equilíbrio da natureza.',
      estilo(15, '#ffffff', { align: 'center' })).setOrigin(0.5).setDepth(30);

    // botões
    const jogar = criarBotao(this, 400, 305, 'JOGAR', () => this.iniciar(), '#2a8f5a', '#3dbd77', { fonte: 38, largura: 280, altura: 62 });
    jogar.setDepth(30);
    this.tweens.add({ targets: jogar, scale: 1.04, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    criarBotao(this, 400, 378, 'COMO JOGAR', () => this.mostrarAjuda(true), '#3b6ea5', '#4d88c9', { fonte: 20, largura: 280 }).setDepth(30);

    this.botaoSom = criarBotao(this, 742, 568, Som.estaMudo() ? 'SOM OFF' : 'SOM ON', () => {
      const mudo = Som.alternarMudo();
      this.botaoSom.definirTexto(mudo ? 'SOM OFF' : 'SOM ON');
    }, '#3b6ea5', '#4d88c9', { fonte: 13, largura: 100, altura: 28 });
    this.botaoSom.setDepth(61);

    const recorde = lerRecorde();
    painel(this, 10, 556, 220, 34).setDepth(61);
    this.add.text(120, 573, recorde > 0 ? 'RECORDE ' + recorde : 'SEM RECORDE AINDA', estilo(14, '#ffe082')).setOrigin(0.5).setDepth(62);

    this.criarAjuda();
    this.input.keyboard.once('keydown-ENTER', () => this.iniciar());
  }

  criarAjuda() {
    const itens = [];
    itens.push(this.add.rectangle(400, 300, 800, 600, 0x061a24, 0.75).setDepth(70).setInteractive());
    itens.push(painel(this, 120, 70, 560, 460).setDepth(71));
    itens.push(this.add.text(400, 105, 'COMO JOGAR', estilo(30, '#ffe082')).setOrigin(0.5).setDepth(72));
    const linhas = [
      'MOVER ........ setas ou W A S D',
      'LANÇA ........ ESPAÇO',
      'ONDA PURIFICADORA ... E',
      'PAUSA ........ P ou ESC   |   SOM ... M',
      'CELULAR ...... joystick e botões na tela',
      '',
      'OBJETIVO: recolha todo o lixo e derrote os',
      'monstros para restaurar a lagoa. São 8 níveis!',
      '',
      'EXTRAS: corte as moitas com a lança, encontre as',
      'sementes luminosas e use a Onda para limpar',
      'as poças de óleo (elas deixam você lenta).',
      'Corações curam. Cada 4 lixos também curam 1.'
    ];
    itens.push(this.add.text(400, 285, linhas.join('\n'), estilo(15, '#ffffff', { align: 'center', lineSpacing: 6 })).setOrigin(0.5).setDepth(72));
    itens.push(criarBotao(this, 400, 490, 'ENTENDI', () => this.mostrarAjuda(false), '#2a8f5a', '#3dbd77', { fonte: 20, largura: 200, depth: 72 }));
    itens.forEach((o) => o.setVisible(false));
    this.ajuda = itens;
  }

  mostrarAjuda(mostrar) {
    this.ajuda.forEach((o) => o.setVisible(mostrar));
  }

  iniciar() {
    if (this.iniciando) return;
    this.iniciando = true;
    Som.clique();
    Som.iniciarMusica();
    this.cameras.main.fadeOut(350);
    this.time.delayedCall(360, () => this.scene.start('GameScene', { nivel: 1 }));
  }
}