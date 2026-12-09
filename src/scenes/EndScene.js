import Phaser from 'phaser';
import criarBotao from '../ui/criarBotao.js';
import { criarPaisagem } from '../ui/Paisagem.js';
import { painel, estilo, estrela } from '../ui/Tema.js';
import { NIVEL_MAXIMO } from '../config/Niveis.js';

export default class EndScene extends Phaser.Scene {
  constructor() {
    super('EndScene');
  }

  init(dados) {
    this.dados = dados || {};
  }

  create() {
    const d = this.dados;
    const vitoria = d.vitoria === true;
    const estat = d.estat || { lixo: 0, inimigos: 0, tempo: 0 };

    this.cameras.main.fadeIn(500);
    criarPaisagem(this, vitoria ? 'vivo' : 'sujo');
    this.add.rectangle(400, 300, 800, 600, 0x061a24, vitoria ? 0.35 : 0.5).setDepth(62);

    painel(this, 195, 40, 540, 462, { borda: vitoria ? 0x8fe88a : 0xff8a80 }).setDepth(70);

    const titulo = vitoria ? 'LAGOA RESTAURADA!' : 'A POLUIÇÃO VENCEU...';
    this.add.text(465, 82, titulo, estilo(32, vitoria ? '#b8f5d0' : '#ffb3b3')).setOrigin(0.5).setDepth(72);
    this.add.text(465, 114, vitoria ? 'Você concluiu os ' + NIVEL_MAXIMO + ' níveis!' : 'Você chegou ao nível ' + (d.nivel || 1) + ' de ' + NIVEL_MAXIMO,
      estilo(14, '#bfe8d0')).setOrigin(0.5).setDepth(72);

    // estrelas de desempenho
    let estrelas = 0;
    if (vitoria) {
      const media = estat.tempo / NIVEL_MAXIMO;
      estrelas = 1 + ((d.vidaFinal || 0) >= 3 ? 1 : 0) + (media <= 90 ? 1 : 0);
    }
    for (let i = 0; i < 3; i++) {
      const e = estrela(this, 405 + i * 60, 160, 24, i < estrelas).setDepth(72);
      if (i < estrelas) {
        e.setAlpha(0);
        this.tweens.add({ targets: e, alpha: 1, duration: 400, delay: 500 + i * 300 });
      }
    }

    const col = (x, y, rotulo, valor, cor) => {
      this.add.text(x, y, rotulo, estilo(12, '#8fd1c4')).setOrigin(0.5).setDepth(72);
      this.add.text(x, y + 18, String(valor), estilo(20, cor || '#ffffff')).setOrigin(0.5).setDepth(72);
    };
    col(325, 212, 'PONTOS', d.pontos || 0, '#ffe082');
    col(465, 212, 'RECORDE', d.recorde || 0, '#ffe082');
    col(605, 212, 'TEMPO', estat.tempo + 's');
    col(325, 266, 'LIXO RECOLHIDO', estat.lixo);
    col(465, 266, 'MONSTROS', estat.inimigos);
    col(605, 266, 'NÍVEL', (d.nivel || 1) + '/' + NIVEL_MAXIMO);

    const mensagem = vitoria
      ? 'Graças à Juara, a lagoa voltou a respirar: a água está limpa, a vegetação renasceu e os animais estão a salvo.\n\n' +
        'Na vida real, a natureza também depende de nós. Descarte o lixo no lugar certo, nunca jogue resíduos em rios e lagoas, ' +
        'reduza o uso de plástico e ajude a proteger os habitats ao seu redor.\n\n' +
        'Pequenas atitudes de cada pessoa salvam ecossistemas inteiros.'
      : 'Mas a luta pela natureza não termina aqui. Toda lagoa merece uma nova chance.\n\n' +
        'Na vida real, o lixo jogado na rua ou nos rios chega às lagoas e ao mar e prejudica os animais e as plantas. ' +
        'Descartar corretamente e reduzir o plástico faz toda a diferença.\n\n' +
        'Tente novamente e proteja a Lagoa Juara!';

    this.add.text(465, 392, mensagem, estilo(13, '#ffffff', { align: 'center', wordWrap: { width: 490 }, lineSpacing: 2, strokeThickness: 3 }))
      .setOrigin(0.5).setDepth(72);

    // Juara no seu momento final
    const juara = this.add.sprite(98, 400, vitoria ? 'jr_baixo_vitoria_0' : 'jr_baixo_derrota').setScale(3.4).setDepth(72);
    this.add.ellipse(98, 470, 100, 18, 0x000000, 0.3).setDepth(71);
    if (vitoria) {
      juara.play('jr_vitoria');
      this.tweens.add({ targets: juara, y: 392, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeOut' });
      const cores = ['folha_verde', 'folha_amarela', 'folha_laranja'];
      for (const f of cores) {
        this.add.particles(0, -10, f, {
          x: { min: 0, max: 820 }, lifespan: 6500, speedY: { min: 60, max: 120 }, speedX: { min: -30, max: 30 },
          rotate: { start: 0, end: 540 }, frequency: 350, scale: 1.6
        }).setDepth(63);
      }
    }

    const rotulo = vitoria ? 'JOGAR DE NOVO' : 'TENTAR NÍVEL ' + (d.nivel || 1);
    criarBotao(this, 330, 545, rotulo, () => {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(310, () => {
        if (vitoria) this.scene.start('GameScene', { nivel: 1 });
        else this.scene.start('GameScene', d.tentarNovamente || { nivel: 1 });
      });
    }, '#2a8f5a', '#3dbd77', { fonte: 22 }).setDepth(80);

    criarBotao(this, 600, 545, 'MENU', () => {
      this.cameras.main.fadeOut(300);
      this.time.delayedCall(310, () => this.scene.start('MenuScene'));
    }, '#3b6ea5', '#4d88c9', { fonte: 22, largura: 170 }).setDepth(80);
  }
}