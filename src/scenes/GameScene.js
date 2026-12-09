import Phaser from 'phaser';
import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import Hud from '../ui/Hud.js';
import TouchControls from '../ui/TouchControls.js';
import criarBotao from '../ui/criarBotao.js';
import { painel, estilo } from '../ui/Tema.js';
import { explosao } from '../art/Efeitos.js';
import { Som } from '../audio/SomJogo.js';
import { configNivel, NIVEL_MAXIMO } from '../config/Niveis.js';
import { lerRecorde, salvarRecorde } from '../config/Recorde.js';
import { prof } from '../config/Camadas.js';
import { construirAmbiente, tonarVegetacao, atualizarFauna } from '../world/Ambiente.js';
import { criarInterativos, golpearMoitas, atualizarInterativos, limparPocas } from '../world/Interativos.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(dados) {
    dados = dados || {};
    this.nivel = Math.min(Math.max(dados.nivel || 1, 1), NIVEL_MAXIMO);
    this.pontos = dados.pontos || 0;
    this.vidaInicial = dados.vida;
    this.estat = dados.estat ? { ...dados.estat } : { lixo: 0, inimigos: 0, tempo: 0 };
    this.estatInicio = { ...this.estat };
    this.pontosInicio = this.pontos;
  }

  create() {
    this.cfg = configNivel(this.nivel);
    this.recorde = lerRecorde();

    this.finalizando = false;
    this.pausado = false;
    this.tempoInicio = this.time.now;
    this.tempoPausadoTotal = 0;
    this.inicioPausa = 0;
    this.ultimoTom = -1;
    this.cameras.main.fadeIn(350);

    this.obstaculos = this.physics.add.staticGroup();
    this.inimigos = [];
    this.projeteis = [];
    this.coracoes = [];
    this.ocupados = [];
    this.totalInimigos = 0;
    this.inimigosDerrotados = 0;

    // cenário (chão, lagoa animada, árvores, plantas, fauna e efeitos)
    this.amb = construirAmbiente(this);

    this.controleToque = new TouchControls(this);

    this.player = new Player(this, 400, 500);
    if (this.vidaInicial) {
      this.player.vida = Phaser.Math.Clamp(this.vidaInicial, 1, this.player.vidaMaxima);
    }
    this.player.intervaloAtaque = Math.max(260, 400 - (this.nivel - 1) * 20);
    this.player.intervaloOnda = Math.max(2500, 4000 - (this.nivel - 1) * 200);
    this.player.danoLanca = this.nivel >= 5 ? 2 : 1;
    this.physics.add.collider(this.player, this.obstaculos);

    this.criarInimigos();
    this.criarLixo();
    criarInterativos(this);
    this.criarInterface();
    this.criarTeclas();
    this.mostrarFaixaNivel();

    this.atualizarInterface();

    Som.iniciarMusica();

    this.events.once('shutdown', () => {
      this.time.paused = false;
    });
  }

  update(time, delta) {
    if (this.finalizando || this.pausado) return;

    // remove os destruídos ANTES de usá-los (a Onda pode matar no meio do quadro)
    this.inimigos = this.inimigos.filter((inimigo) => inimigo.active);

    this.player.atualizar();
    atualizarInterativos(this);
    atualizarFauna(this, this.amb);

    for (const inimigo of this.inimigos) {
      if (inimigo.active) inimigo.atualizar(this.player);
    }

    this.verificarAtaque();
    this.atualizarProjeteis(delta);
    this.atualizarCoracoes();

    this.inimigos = this.inimigos.filter((inimigo) => inimigo.active);
    this.inimigosDerrotados = this.totalInimigos - this.inimigos.length;

    this.atualizarInterface();

    if (this.player.vida <= 0) {
      this.finalizar(false);
    } else if (this.lixoRecolhido >= this.totalLixo && this.inimigos.length === 0) {
      this.finalizar(true);
    }
  }

  // ---------- Fluxo do jogo ----------

  tempoDoNivel() {
    return Math.round((this.time.now - this.tempoInicio - this.tempoPausadoTotal) / 1000);
  }

  finalizar(vitoria) {
    if (this.finalizando) return;
    this.finalizando = true;

    this.player.body.setVelocity(0, 0);
    this.player.setAlpha(1).clearTint();
    for (const inimigo of this.inimigos) {
      if (inimigo.active) inimigo.body.setVelocity(0, 0);
    }

    const tempoNivel = this.tempoDoNivel();
    this.estat.tempo += tempoNivel;
    this.estat.lixo += this.lixoRecolhido;
    this.estat.inimigos += this.inimigosDerrotados;

    let bonus = 0;
    if (vitoria) {
      bonus = this.nivel * 100 + Math.max(0, this.player.vida) * 20;
      this.pontos += bonus;
    }

    this.recorde = Math.max(this.recorde, this.pontos);
    salvarRecorde(this.recorde);

    const final = vitoria && this.nivel >= NIVEL_MAXIMO;

    let mensagem;
    if (!vitoria) {
      mensagem = 'Juara foi derrotada...';
      Som.derrota();
      this.player.anims.stop();
      this.player.setTexture('jr_baixo_derrota');
    } else if (final) {
      mensagem = 'A LAGOA JUARA ESTÁ SALVA!';
      Som.vitoriaFinal();
      this.player.anims.play('jr_vitoria');
    } else {
      mensagem = 'NÍVEL ' + this.nivel + ' CONCLUÍDO!';
      Som.nivelConcluido();
      this.player.anims.play('jr_vitoria');
    }

    if (vitoria) {
      const cores = [0xffd23f, 0xff7fb0, 0x9fefff, 0x8fe88a, 0xffffff];
      for (let i = 0; i < 6; i++) {
        this.time.delayedCall(i * 140, () => {
          explosao(this, Phaser.Math.Between(150, 650), Phaser.Math.Between(120, 420), cores, 14);
        });
      }
    }

    painel(this, 120, 215, 560, vitoria ? 140 : 110, {
      borda: vitoria ? 0x8fe88a : 0xff8a80
    }).setDepth(300);
    this.add.text(400, vitoria ? 262 : 270, mensagem, estilo(36, vitoria ? '#b8f5d0' : '#ffb3b3'))
      .setOrigin(0.5).setDepth(301);
    if (vitoria) {
      this.add.text(400, 315, 'Bônus: +' + bonus + ' pontos', estilo(22, '#ffe082')).setOrigin(0.5).setDepth(301);
    }

    this.time.delayedCall(1300, () => {
      this.cameras.main.fadeOut(400);
    });

    this.time.delayedCall(1700, () => {
      if (vitoria && !final) {
        this.scene.restart({
          nivel: this.nivel + 1,
          pontos: this.pontos,
          vida: Math.min(this.player.vidaMaxima, this.player.vida + 2),
          estat: this.estat
        });
      } else {
        this.scene.start('EndScene', {
          vitoria: vitoria,
          final: final,
          nivel: this.nivel,
          pontos: this.pontos,
          recorde: this.recorde,
          estat: this.estat,
          vidaFinal: this.player.vida,
          tentarNovamente: {
            nivel: this.nivel,
            pontos: this.pontosInicio,
            estat: this.estatInicio
          }
        });
      }
    });
  }

  retomarSistemas() {
    this.physics.resume();
    this.tweens.resumeAll();
    this.time.paused = false;
  }

  alternarPausa() {
    if (this.finalizando) return;

    this.pausado = !this.pausado;
    Som.pausa();

    if (this.pausado) {
      this.physics.pause();
      this.tweens.pauseAll();
      this.time.paused = true;
      this.inicioPausa = this.time.now;
      this.menuPausa.forEach((o) => o.setVisible(true));
    } else {
      this.retomarSistemas();
      this.tempoPausadoTotal += this.time.now - this.inicioPausa;
      this.menuPausa.forEach((o) => o.setVisible(false));
    }
  }

  alternarSom() {
    const mudo = Som.alternarMudo();
    this.hud.rotularSom(mudo);
    if (this.botaoSomPausa) this.botaoSomPausa.definirTexto(mudo ? 'SOM: OFF' : 'SOM: ON');
  }

  criarTeclas() {
    this.input.keyboard.on('keydown-P', () => this.alternarPausa());
    this.input.keyboard.on('keydown-ESC', () => this.alternarPausa());
    this.input.keyboard.on('keydown-M', () => this.alternarSom());
  }

  mostrarFaixaNivel() {
    const fundo = painel(this, 150, 195, 500, 160).setDepth(300);
    const titulo = this.add.text(400, 235, 'NÍVEL ' + this.nivel, estilo(54)).setOrigin(0.5).setDepth(301);
    const nome = this.add.text(400, 288, this.cfg.nome, estilo(24, '#bfe8d0')).setOrigin(0.5).setDepth(301);
    const novidade = this.add.text(400, 325, this.cfg.novidade, estilo(14, '#ffe082', { wordWrap: { width: 460 }, align: 'center' }))
      .setOrigin(0.5).setDepth(301);

    this.tweens.add({
      targets: [fundo, titulo, nome, novidade],
      alpha: 0,
      delay: 1800,
      duration: 600,
      onComplete: () => {
        fundo.destroy();
        titulo.destroy();
        nome.destroy();
        novidade.destroy();
      }
    });

    Som.nivelInicio();
  }

  // ---------- Combate ----------

  aplicarOnda(x, y, raio) {
    for (const inimigo of [...this.inimigos]) {
      if (!inimigo.active) continue;

      const c = inimigo.body.center;
      const distancia = Phaser.Math.Distance.Between(x, y, c.x, c.y);

      if (distancia <= raio) {
        const direcao = new Phaser.Math.Vector2(c.x - x, c.y - y);
        direcao.normalize();
        inimigo.receberDano(direcao);
      }
    }

    this.projeteis = this.projeteis.filter((p) => {
      const distancia = Phaser.Math.Distance.Between(x, y, p.obj.x, p.obj.y);
      if (distancia <= raio) {
        explosao(this, p.obj.x, p.obj.y, [0xb4e33d, 0xbff3ff], 4);
        p.obj.destroy();
        return false;
      }
      return true;
    });

    limparPocas(this, x, y, raio);
  }

  verificarAtaque() {
    const lanca = this.player.lanca;
    if (!lanca) return;

    const areaLanca = lanca.getBounds();

    for (const inimigo of this.inimigos) {
      if (!inimigo.active) continue;
      if (lanca.atingidos.has(inimigo)) continue;

      const b = inimigo.body;
      const areaInimigo = new Phaser.Geom.Rectangle(b.x - 6, b.y - 14, b.width + 12, b.height + 14);

      if (Phaser.Geom.Intersects.RectangleToRectangle(areaLanca, areaInimigo)) {
        lanca.atingidos.add(inimigo);
        inimigo.receberDano(this.player.direcaoFrente, this.player.danoLanca);
      }
    }

    golpearMoitas(this, lanca);
  }

  dispararProjetil(x, y, alvoX, alvoY, dano) {
    if (this.finalizando) return;

    const angulo = Math.atan2(alvoY - y, alvoX - x);
    const velocidade = 165 + this.nivel * 4;

    const obj = this.add.circle(x, y, 6, 0xb4e33d)
      .setStrokeStyle(2, 0x2a1a3d)
      .setDepth(46);

    this.projeteis.push({
      obj: obj,
      vx: Math.cos(angulo) * velocidade,
      vy: Math.sin(angulo) * velocidade,
      ate: this.time.now + 2800,
      dano: dano
    });

    Som.tiro();
  }

  atualizarProjeteis(delta) {
    const dt = delta / 1000;
    const agora = this.time.now;
    const paredes = this.obstaculos.getChildren();
    const alvo = this.player.body.center;

    this.projeteis = this.projeteis.filter((p) => {
      const o = p.obj;
      o.x += p.vx * dt;
      o.y += p.vy * dt;

      let remover = agora > p.ate || o.x < -10 || o.x > 810 || o.y < -10 || o.y > 610;

      if (!remover) {
        const distancia = Phaser.Math.Distance.Between(o.x, o.y, alvo.x, alvo.y);
        if (distancia < 18) {
          this.player.receberDano(o.x - p.vx * 0.1, o.y - p.vy * 0.1, p.dano);
          remover = true;
        }
      }

      if (!remover) {
        for (const parede of paredes) {
          if (parede.agua || !parede.body) continue;
          const b = parede.body;
          if (o.x > b.x && o.x < b.x + b.width && o.y > b.y && o.y < b.y + b.height) {
            remover = true;
            break;
          }
        }
      }

      if (remover) {
        explosao(this, o.x, o.y, [0xb4e33d, 0x2a1a3d], 4);
        o.destroy();
        return false;
      }
      return true;
    });
  }

  aoInimigoMorrer(inimigo) {
    this.pontos += inimigo.pontos;
    this.textoFlutuante(inimigo.x, inimigo.y - 30, '+' + inimigo.pontos, '#ffe082');

    if (Math.random() < inimigo.chanceCoracao) {
      this.soltarCoracao(inimigo.x, inimigo.y);
    }
  }

  soltarCoracao(x, y) {
    const obj = this.add.image(x, y, 'icone_coracao').setDepth(prof(y) + 1).setScale(1.8);

    this.tweens.add({
      targets: obj,
      y: y - 5,
      duration: 500,
      yoyo: true,
      repeat: -1
    });

    this.coracoes.push({ obj: obj, ate: this.time.now + 9000 });
  }

  atualizarCoracoes() {
    const agora = this.time.now;
    const centro = this.player.body.center;

    this.coracoes = this.coracoes.filter((c) => {
      const o = c.obj;
      const distancia = Phaser.Math.Distance.Between(o.x, o.y, centro.x, centro.y);

      if (distancia < 26) {
        this.player.curar(1);
        Som.cura();
        this.textoFlutuante(o.x, o.y - 14, '+1 vida', '#ff8a80');
        explosao(this, o.x, o.y, [0xff8a80, 0xffcdd2], 8);
        this.tweens.killTweensOf(o);
        o.destroy();
        return false;
      }

      if (agora > c.ate) {
        this.tweens.killTweensOf(o);
        o.destroy();
        return false;
      }

      if (agora > c.ate - 2000) {
        o.setAlpha(Math.floor(agora / 150) % 2 === 0 ? 0.3 : 1);
      }
      return true;
    });
  }

  textoFlutuante(x, y, texto, cor) {
    const t = this.add.text(x, y, texto, estilo(15, cor)).setOrigin(0.5).setDepth(75);

    this.tweens.add({
      targets: t,
      y: y - 30,
      alpha: 0,
      duration: 800,
      onComplete: () => t.destroy()
    });
  }

  // ---------- Posicionamento ----------

  posicaoLivre(raio, distanciaJogador) {
    for (let tentativa = 0; tentativa < 400; tentativa++) {
      const x = Phaser.Math.Between(75, 725);
      const y = Phaser.Math.Between(125, 545);

      const dxAgua = (x - 400) / (205 + raio);
      const dyAgua = (y - 300) / (142 + raio);
      if (dxAgua * dxAgua + dyAgua * dyAgua < 1) continue;

      if (Phaser.Math.Distance.Between(x, y, 400, 500) < distanciaJogador) continue;

      let livre = true;
      for (const o of this.ocupados) {
        if (Phaser.Math.Distance.Between(x, y, o.x, o.y) < o.raio + raio + 8) {
          livre = false;
          break;
        }
      }
      if (!livre) continue;

      this.ocupados.push({ x: x, y: y, raio: raio });
      return { x: x, y: y };
    }

    return { x: Phaser.Math.Between(110, 690), y: 548 };
  }

  criarInimigos() {
    const lista = [];
    for (const tipo of ['lodo', 'espuma', 'atirador', 'bruto', 'fumaca']) {
      for (let i = 0; i < this.cfg[tipo]; i++) {
        lista.push(tipo);
      }
    }

    for (const tipo of lista) {
      const pos = this.posicaoLivre(26, 230);
      const inimigo = new Enemy(this, pos.x, pos.y, tipo, this.nivel);
      this.physics.add.collider(inimigo, this.obstaculos);

      this.physics.add.overlap(inimigo, this.player, () => {
        this.player.receberDano(inimigo.x, inimigo.y, inimigo.dano);
      });

      this.inimigos.push(inimigo);
      this.totalInimigos += 1;
    }
  }

  criarLixo() {
    this.lixos = this.physics.add.staticGroup();
    this.totalLixo = 0;
    this.lixoRecolhido = 0;

    const tipos = ['garrafa', 'lata', 'saco'];

    for (let i = 0; i < this.cfg.lixo; i++) {
      const pos = this.posicaoLivre(18, 90);
      const tipo = tipos[i % tipos.length];

      this.add.ellipse(pos.x, pos.y + 10, 20, 6, 0x000000, 0.25).setDepth(4);
      const lixo = this.add.image(pos.x, pos.y, tipo).setDepth(prof(pos.y) + 1);
      this.physics.add.existing(lixo, true);
      this.lixos.add(lixo);
      this.totalLixo += 1;

      this.tweens.add({
        targets: lixo,
        y: pos.y - 3,
        duration: Phaser.Math.Between(600, 900),
        yoyo: true,
        repeat: -1
      });
    }

    this.physics.add.overlap(this.player, this.lixos, (jogador, lixo) => {
      this.coletarLixo(lixo);
    });
  }

  coletarLixo(lixo) {
    if (!lixo.active) return;

    this.tweens.killTweensOf(lixo);
    explosao(this, lixo.x, lixo.y, [0x2a9df4, 0xbff3ff, 0xffffff], 10);
    this.textoFlutuante(lixo.x, lixo.y - 14, '+10', '#bff3ff');
    lixo.destroy();

    this.lixoRecolhido += 1;
    this.pontos += 10;
    Som.coleta();
    this.player.coletar();

    if (this.lixoRecolhido % 4 === 0) {
      this.player.curar(1);
      Som.cura();
    }
  }

  // ---------- Interface ----------

  criarInterface() {
    const idsExtras = ['sementes'];
    if (this.cfg.pocas > 0) idsExtras.push('pocas');

    this.hud = new Hud(this, { vidaMaxima: this.player.vidaMaxima, extras: idsExtras });
    this.hud.rotularSom(Som.estaMudo());

    // menu de pausa
    const itens = [];
    const overlay = this.add.rectangle(400, 300, 800, 600, 0x061a24, 0.7).setDepth(400).setVisible(false);
    overlay.setInteractive();
    itens.push(overlay);

    const p = painel(this, 220, 120, 360, 360).setDepth(401);
    itens.push(p);
    itens.push(this.add.text(400, 165, 'PAUSADO', estilo(40, '#ffe082')).setOrigin(0.5).setDepth(402));
    itens.push(this.add.text(400, 205, 'Nível ' + this.nivel + ' - ' + this.cfg.nome, estilo(13, '#bfe8d0')).setOrigin(0.5).setDepth(402));

    const larg = 260;
    itens.push(criarBotao(this, 400, 262, 'CONTINUAR', () => this.alternarPausa(), '#2a8f5a', '#34b36f',
      { fonte: 22, largura: larg, depth: 402 }));
    itens.push(criarBotao(this, 400, 322, 'REINICIAR NÍVEL', () => {
      this.retomarSistemas();
      this.scene.restart({ nivel: this.nivel, pontos: this.pontosInicio, vida: this.vidaInicial, estat: this.estatInicio });
    }, '#b8731f', '#d58b2d', { fonte: 20, largura: larg, depth: 402 }));
    this.botaoSomPausa = criarBotao(this, 400, 382, Som.estaMudo() ? 'SOM: OFF' : 'SOM: ON', () => this.alternarSom(),
      '#3b6ea5', '#4d88c9', { fonte: 22, largura: larg, depth: 402 });
    itens.push(this.botaoSomPausa);
    itens.push(criarBotao(this, 400, 442, 'MENU PRINCIPAL', () => {
      this.retomarSistemas();
      this.scene.start('MenuScene');
    }, '#8a2f3c', '#aa4050', { fonte: 20, largura: larg, depth: 402 }));

    itens.forEach((o) => o.setVisible(false));
    this.menuPausa = itens;
  }

  atualizarInterface() {
    const feitos = this.lixoRecolhido + this.inimigosDerrotados;
    const total = this.totalLixo + this.totalInimigos;
    const progresso = total > 0 ? feitos / total : 0;

    this.hud.atualizar({
      vida: this.player.vida,
      equilibrio: progresso,
      lixo: this.lixoRecolhido,
      totalLixo: this.totalLixo,
      mons: this.inimigosDerrotados,
      totalMons: this.totalInimigos,
      extras: this.extras,
      nivel: this.nivel,
      nivelMax: NIVEL_MAXIMO,
      pontos: this.pontos,
      recorde: Math.max(this.recorde, this.pontos),
      ondaRestante: this.player.ondaRestante(),
      ondaTotal: this.player.intervaloOnda
    });

    this.gramaViva.setAlpha(progresso);
    this.amb.lagoaLimpa.setAlpha(progresso);
    this.amb.penumbra.setAlpha(this.cfg.penumbra * (1 - progresso * 0.75));

    if (Math.abs(progresso - this.ultimoTom) > 0.02) {
      this.ultimoTom = progresso;
      tonarVegetacao(this.amb, progresso);
    }

    // flores do renascimento brotam com um pequeno salto
    const floresVisiveis = Math.floor(progresso * this.amb.flores.length);
    this.amb.flores.forEach((flor, i) => {
      if (i < floresVisiveis && !flor.visible) {
        flor.setVisible(true).setScale(0);
        this.tweens.add({ targets: flor, scale: 1, duration: 420, ease: 'Back.easeOut' });
        explosao(this, flor.x, flor.y, [0xffffff, 0xff8fab, 0xffd54f], 5);
      }
    });
  }
}