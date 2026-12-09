import Phaser from 'phaser';
import { criarTodasTexturas, criarAnimacoes } from '../art/Texturas.js';
import { criarTexturasInimigos, criarAnimacoesInimigos } from '../art/TexturasInimigos.js';
import { registrarTexturasNovas, criarAnimacoesNovas } from '../art/Registro.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    // texturas base (lança, ícones, flores de renascimento)
    criarTodasTexturas(this);
    criarAnimacoes(this);

    // arte nova: Juara, vegetação, água animada e inimigos
    registrarTexturasNovas(this);
    criarAnimacoesNovas(this);
    criarTexturasInimigos(this);
    criarAnimacoesInimigos(this);

    this.scene.start('MenuScene');
  }
}