import Phaser from 'phaser';
import { explosao } from '../art/Efeitos.js';
import { Som } from '../audio/SomJogo.js';
import { prof } from '../config/Camadas.js';

// Cria moitas, sementes luminosas e poças de óleo. Devolve o estado das missões secundárias.
export function criarInterativos(scene) {
  const cfg = scene.cfg;
  scene.moitas = [];
  scene.sementes = [];
  scene.pocas = [];
  scene.extras = {
    sementes: { feito: 0, total: cfg.sementes, ok: false, rotulo: 'Sementes' },
    pocas: { feito: 0, total: cfg.pocas, ok: cfg.pocas === 0, rotulo: 'Poças' }
  };

  const escondidas = Math.floor(cfg.sementes / 2);
  const tiposMoita = ['arb_verde', 'arb_rosa', 'arb_amarelo', 'arb_frutas'];

  // moitas que podem ser cortadas com a lança
  for (let i = 0; i < 9; i++) {
    const p = scene.posicaoLivre(20, 110);
    const s = scene.add.image(p.x, p.y, tiposMoita[i % 4]).setOrigin(0.5, 1).setDepth(prof(p.y)).setScale(1.05);
    scene.add.ellipse(p.x, p.y - 1, 40, 9, 0x000000, 0.2).setDepth(4);
    const m = { s, x: p.x, y: p.y, viva: true, semente: i < escondidas };
    if (m.semente) {
      scene.time.addEvent({
        delay: 2200, loop: true,
        callback: () => {
          if (!m.viva) return;
          const b = scene.add.rectangle(p.x + Phaser.Math.Between(-14, 14), p.y - Phaser.Math.Between(8, 30), 3, 3, 0xfff4b0).setDepth(60);
          scene.tweens.add({ targets: b, y: b.y - 10, alpha: 0, duration: 800, onComplete: () => b.destroy() });
        }
      });
    }
    scene.moitas.push(m);
  }

  // sementes à vista, para quem explora os cantos
  for (let i = 0; i < cfg.sementes - escondidas; i++) {
    const p = scene.posicaoLivre(14, 150);
    criarSemente(scene, p.x, p.y);
  }

  // poças de óleo
  for (let i = 0; i < cfg.pocas; i++) {
    const p = scene.posicaoLivre(34, 140);
    const s = scene.add.image(p.x, p.y, 'poca').setDepth(2.5);
    scene.tweens.add({ targets: s, alpha: { from: 0.92, to: 1 }, duration: 900, yoyo: true, repeat: -1 });
    scene.pocas.push({ s, x: p.x, y: p.y, rx: 32, ry: 13, limpa: false });
  }
}

function criarSemente(scene, x, y, queda = false) {
  const s = scene.add.image(x, y, 'semente_0').setDepth(prof(y) + 1);
  const brilho = scene.tweens.add({ targets: s, scale: { from: 1, to: 1.25 }, duration: 600, yoyo: true, repeat: -1 });
  const obj = { s, x, y, pronta: !queda, brilho };
  if (queda) {
    s.setScale(0.2);
    scene.tweens.add({
      targets: s, y: y + 20, scale: 1, duration: 420, ease: 'Bounce.easeOut',
      onComplete: () => { obj.pronta = true; obj.y = s.y; }
    });
  }
  scene.sementes.push(obj);
  return obj;
}

const PREMIOS = [
  { ate: 0.5, tipo: 'nada' },
  { ate: 0.8, tipo: 'pontos' },
  { ate: 1.0, tipo: 'coracao' }
];

// Chamado a cada quadro de ataque: a lança corta as moitas tocadas
export function golpearMoitas(scene, lanca) {
  const area = lanca.getBounds();
  for (const m of scene.moitas) {
    if (!m.viva) continue;
    const b = m.s.getBounds();
    if (!Phaser.Geom.Intersects.RectangleToRectangle(area, new Phaser.Geom.Rectangle(b.x + 6, b.y + 8, b.width - 12, b.height - 10))) continue;

    m.viva = false;
    explosao(scene, m.x, m.y - 12, [0x4cc46a, 0x2b8a47, 0x8fe88a], 10);
    Som.acerto();
    scene.tweens.add({ targets: m.s, scaleY: 0.1, alpha: 0, duration: 220, onComplete: () => m.s.destroy() });

    if (m.semente) {
      criarSemente(scene, m.x, m.y - 6, true);
      scene.textoFlutuante(m.x, m.y - 40, 'Algo brilha!', '#fff4b0');
      continue;
    }
    const r = Math.random();
    const premio = PREMIOS.find((p) => r <= p.ate).tipo;
    if (premio === 'pontos') {
      scene.pontos += 15;
      scene.textoFlutuante(m.x, m.y - 30, '+15', '#bff3ff');
    } else if (premio === 'coracao') {
      scene.soltarCoracao(m.x, m.y - 4);
    }
  }
}

export function atualizarInterativos(scene) {
  const p = scene.player;
  const cx = p.body.center.x, cy = p.body.center.y;

  // sementes luminosas
  for (const s of scene.sementes) {
    if (!s.pronta || !s.s.active) continue;
    if (Phaser.Math.Distance.Between(cx, cy, s.s.x, s.s.y) < 26) {
      const sx = s.s.x, sy = s.s.y;
      scene.tweens.killTweensOf(s.s);
      explosao(scene, sx, sy, [0xffd23f, 0xfff4b0, 0x9fefff], 14);
      s.s.destroy();
      scene.pontos += 50;
      scene.textoFlutuante(sx, sy - 20, '+50 Semente!', '#ffe082');
      Som.coleta();
      p.coletar();
      concluirExtra(scene, 'sementes', 200, 'EXPLORADORA! +200');
    }
  }
  scene.sementes = scene.sementes.filter((s) => s.s.active);

  // poças deixam a Juara lenta
  let lenta = false;
  for (const o of scene.pocas) {
    if (o.limpa) continue;
    const dx = (cx - o.x) / o.rx, dy = (cy - o.y) / o.ry;
    if (dx * dx + dy * dy < 1) { lenta = true; break; }
  }
  p.multVelocidade = lenta ? 0.5 : 1;
  if (lenta && scene.time.now > (scene.proximaGota || 0)) {
    scene.proximaGota = scene.time.now + 180;
    const g = scene.add.rectangle(p.x + Phaser.Math.Between(-8, 8), p.body.bottom - 2, 3, 3, 0x1a1030).setDepth(46);
    scene.tweens.add({ targets: g, y: g.y - 12, alpha: 0, duration: 400, onComplete: () => g.destroy() });
  }
}

// A Onda Purificadora limpa as poças ao alcance
export function limparPocas(scene, x, y, raio) {
  for (const o of scene.pocas) {
    if (o.limpa) continue;
    if (Phaser.Math.Distance.Between(x, y, o.x, o.y) > raio + 20) continue;
    o.limpa = true;
    scene.tweens.killTweensOf(o.s);
    explosao(scene, o.x, o.y, [0x6bd5ff, 0xbff3ff, 0x2a9df4], 12);
    scene.tweens.add({ targets: o.s, alpha: 0, scale: 0.4, duration: 450, onComplete: () => o.s.destroy() });
    scene.pontos += 20;
    scene.textoFlutuante(o.x, o.y - 14, '+20 Limpo!', '#bff3ff');
    Som.coleta();
    scene.extras.pocas.feito += 1;
    concluirExtra(scene, 'pocas', 150, 'PURIFICADORA! +150');
  }
}

function concluirExtra(scene, id, bonus, texto) {
  const e = scene.extras[id];
  if (id === 'sementes') e.feito += 1;
  if (e.ok || e.feito < e.total) return;
  e.ok = true;
  scene.pontos += bonus;
  scene.player.curar(1);
  Som.cura();
  scene.textoFlutuante(scene.player.x, scene.player.y - 50, texto, '#ffe082');
  explosao(scene, scene.player.x, scene.player.y - 20, [0xffd23f, 0xffffff, 0x9fefff], 20);
}