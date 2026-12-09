import Phaser from 'phaser';
import { gerarChao } from '../art/Terreno.js';
import { QUADROS_AGUA } from '../art/Registro.js';

// Paisagem usada no menu e nas telas finais: céu, colinas, árvores, lagoa animada, folhas e vaga-lumes.
// estado: 'vivo' (lagoa restaurada) ou 'sujo' (poluída)
export function criarPaisagem(scene, estado) {
  const vivo = estado === 'vivo';

  const ceu = scene.add.graphics().setDepth(0);
  if (vivo) ceu.fillGradientStyle(0x5fc3e8, 0x5fc3e8, 0xcdf1f7, 0xcdf1f7, 1);
  else ceu.fillGradientStyle(0x56655f, 0x56655f, 0xa9a58a, 0xa9a58a, 1);
  ceu.fillRect(0, 0, 800, 300);

  // sol (ou sol encoberto)
  scene.add.circle(640, 90, 54, vivo ? 0xfff3b0 : 0xd8d2a0, vivo ? 0.35 : 0.2).setDepth(1);
  scene.add.circle(640, 90, 34, vivo ? 0xfff3b0 : 0xd8d2a0, vivo ? 1 : 0.55).setDepth(1);

  // nuvens à deriva
  for (let i = 0; i < 4; i++) {
    const n = scene.add.image(-80 + i * 230, 40 + (i % 2) * 55, 'nuvem').setScale(2 + (i % 2) * 0.6).setDepth(2).setAlpha(vivo ? 0.95 : 0.55);
    if (!vivo) n.setTint(0x8c9088);
    scene.tweens.add({ targets: n, x: n.x + 1000, duration: 70000 + i * 18000, repeat: -1, onRepeat: () => { n.x = -160; } });
  }

  // colinas distantes
  const colinas = scene.add.graphics().setDepth(3);
  colinas.fillStyle(vivo ? 0x3f8f6a : 0x59634a, 1);
  colinas.fillEllipse(130, 300, 460, 150);
  colinas.fillEllipse(560, 305, 560, 170);
  colinas.fillStyle(vivo ? 0x2f7a52 : 0x49523c, 1);
  colinas.fillEllipse(360, 315, 520, 120);

  // chão
  const chaveChao = 'chao_menu_' + estado;
  if (!scene.textures.exists(chaveChao)) scene.textures.addCanvas(chaveChao, gerarChao(vivo ? 'vivo' : 'sujo', vivo ? 4 : 6, []));
  scene.add.image(400, 560, chaveChao).setDepth(4);

  // lagoa animada
  const base = vivo ? 'lagoa_limpa_' : 'lagoa_suja_';
  const lago = scene.add.image(400, 540, base + '0').setScale(1.2).setDepth(5);
  let q = 0;
  scene.time.addEvent({
    delay: 260, loop: true,
    callback: () => { q = (q + 1) % QUADROS_AGUA; lago.setTexture(base + q); }
  });

  // árvores dos lados (sempre as mesmas espécies para identidade visual)
  const arvores = [
    ['arv_pinheiro_0', 40, 360, 1.7], ['arv_carvalho_1', 130, 385, 1.5], ['arv_palmeira_0', 214, 400, 1.35],
    ['arv_ipe_amarelo', 760, 365, 1.6], ['arv_carvalho_0', 668, 390, 1.5], ['arv_palmeira_1', 590, 405, 1.3],
    ['arv_pinheiro_1', 12, 470, 1.5], ['arv_chorao', 790, 480, 1.5]
  ];
  for (const a of arvores) {
    const chave = vivo || !a[0].includes('ipe') ? a[0] : 'arv_seca';
    const s = scene.add.image(a[1], a[2], chave).setOrigin(0.5, 1).setScale(a[3]).setDepth(6 + a[2] / 100);
    if (!vivo) s.setTint(0xb0a888);
    scene.add.ellipse(a[1], a[2] - 3, 70 * a[3] * 0.7, 16, 0x000000, 0.2).setDepth(5.5);
  }

  // juncos na margem
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.05 + i * 0.11);
    const x = 400 + Math.cos(a) * 250, y = 540 - Math.sin(a) * 40 + 40;
    const j = scene.add.image(x, y, i % 3 === 0 ? 'taboa_0' : 'junco_' + (i % 2)).setOrigin(0.5, 1).setDepth(7).setScale(1.3);
    scene.tweens.add({ targets: j, angle: { from: -3, to: 3 }, duration: 1600 + i * 130, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // folhas e vaga-lumes
  for (const f of ['folha_verde', 'folha_laranja', 'folha_amarela']) {
    scene.add.particles(0, -10, f, {
      x: { min: 0, max: 820 }, lifespan: 9000, speedY: { min: 20, max: 44 }, speedX: { min: -20, max: 30 },
      rotate: { start: 0, end: 360 }, alpha: { start: 1, end: 0.2 }, frequency: f === 'folha_verde' ? 1000 : 2200, scale: 1.3
    }).setDepth(40);
  }
  if (vivo) {
    for (let i = 0; i < 14; i++) {
      const v = scene.add.rectangle(Phaser.Math.Between(30, 770), Phaser.Math.Between(300, 560), 3, 3, 0xfff4b0).setDepth(41).setAlpha(0);
      scene.tweens.add({
        targets: v, alpha: 0.9, x: v.x + Phaser.Math.Between(-30, 30), y: v.y + Phaser.Math.Between(-24, 24),
        duration: Phaser.Math.Between(1200, 2200), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2500)
      });
    }
    // garças atravessando o céu
    for (let i = 0; i < 2; i++) {
      const g = scene.add.image(-60 - i * 160, 120 + i * 44, 'garca_voo_0').setDepth(8).setScale(1);
      let f = 0;
      scene.time.addEvent({ delay: 190, loop: true, callback: () => { f = 1 - f; g.setTexture('garca_voo_' + f); } });
      scene.tweens.add({ targets: g, x: 900, duration: 26000 + i * 6000, repeat: -1, delay: i * 5000, onRepeat: () => { g.x = -60; } });
    }
  }
  scene.add.image(400, 300, 'vinheta').setDepth(60).setAlpha(0.7);
}