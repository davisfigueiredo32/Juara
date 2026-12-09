import Phaser from 'phaser';
import { gerarChao } from '../art/Terreno.js';
import { mulberry } from '../art/Pix.js';
import { QUADROS_AGUA } from '../art/Registro.js';
import { explosao } from '../art/Efeitos.js';
import { prof } from '../config/Camadas.js';

const LAGO = { x: 400, y: 300 };

function fonte(scene, chave) {
  return scene.textures.get(chave).getSourceImage();
}

export function ondular(scene, x, y, escala = 1) {
  const anel = scene.add.ellipse(x, y, 14, 6, 0x000000, 0).setStrokeStyle(2, 0xffffff, 0.7).setDepth(3);
  scene.tweens.add({
    targets: anel,
    scaleX: 3.2 * escala,
    scaleY: 3.2 * escala,
    alpha: 0,
    duration: 900,
    onComplete: () => anel.destroy()
  });
}

// Constrói todo o cenário: chão, lagoa animada, árvores, plantas, fauna e efeitos ambientais.
export function construirAmbiente(scene) {
  const nivel = scene.nivel;
  const rnd = mulberry(nivel * 977 + 13);
  const amb = { arvores: [], moitas: [], garcas: [], flores: [], lagoaSuja: null, lagoaLimpa: null };
  const escolher = (lista) => lista[Math.floor(rnd() * lista.length)];
  const naAgua = (x, y, m) => ((x - LAGO.x) / (215 + m)) ** 2 + ((y - LAGO.y) / (150 + m)) ** 2 < 1;

  const meta = scene.registry.get('arvores');
  const porTipo = (...tipos) => meta.filter((m) => tipos.includes(m.tipo)).map((m) => m.chave);
  const copas = porTipo('copa', 'ipe');
  const cones = porTipo('cone');
  const palmas = porTipo('palma');
  const chorao = porTipo('chorao');
  const secas = porTipo('seca');

  // ---------- chão assado (um único objeto, sem custo por quadro) ----------
  const semente = nivel * 31 + 5;
  const detSujo = [];
  const detVivo = [];
  const tufos = ['tufo_0', 'tufo_1', 'tufo_2'];
  const flores = ['flor_margarida', 'flor_sino', 'flor_rosinha', 'flor_laranja', 'flor_roxa'];
  for (let i = 0; i < 140; i++) {
    const x = 20 + rnd() * 760, y = 40 + rnd() * 540;
    if (naAgua(x, y, -10)) continue;
    const t = tufos[Math.floor(rnd() * 3)];
    detSujo.push({ canvas: fonte(scene, rnd() > 0.35 ? 'tufo_2' : t), x, y });
    detVivo.push({ canvas: fonte(scene, t), x, y });
  }
  for (let i = 0; i < 70; i++) {
    const x = 30 + rnd() * 740, y = 70 + rnd() * 500;
    if (naAgua(x, y, 5)) continue;
    detVivo.push({ canvas: fonte(scene, escolher(flores)), x, y });
  }
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, k = 1.04 + rnd() * 0.12;
    const x = LAGO.x + Math.cos(a) * 190 * k, y = LAGO.y + Math.sin(a) * 128 * k;
    const c = { canvas: fonte(scene, rnd() > 0.15 ? 'seixo_' + Math.floor(rnd() * 3) : 'concha_' + Math.floor(rnd() * 2)), x, y };
    detSujo.push(c);
    detVivo.push(c);
  }
  const chaveSujo = 'chao_sujo_' + nivel;
  const chaveVivo = 'chao_vivo_' + nivel;
  for (const k of [chaveSujo, chaveVivo]) if (scene.textures.exists(k)) scene.textures.remove(k);
  scene.textures.addCanvas(chaveSujo, gerarChao('sujo', semente, detSujo));
  scene.textures.addCanvas(chaveVivo, gerarChao('vivo', semente, detVivo));
  scene.events.once('shutdown', () => {
    for (const k of [chaveSujo, chaveVivo]) if (scene.textures.exists(k)) scene.textures.remove(k);
  });
  scene.gramaSuja = scene.add.image(400, 300, chaveSujo).setDepth(0);
  scene.gramaViva = scene.add.image(400, 300, chaveVivo).setDepth(0.1).setAlpha(0);

  // ---------- lagoa animada ----------
  amb.lagoaSuja = scene.add.image(400, 300, 'lagoa_suja_0').setDepth(1);
  amb.lagoaLimpa = scene.add.image(400, 300, 'lagoa_limpa_0').setDepth(1.1).setAlpha(0);
  let q = 0;
  scene.time.addEvent({
    delay: 260,
    loop: true,
    callback: () => {
      q = (q + 1) % QUADROS_AGUA;
      amb.lagoaSuja.setTexture('lagoa_suja_' + q);
      amb.lagoaLimpa.setTexture('lagoa_limpa_' + q);
    }
  });

  // a água inteira bloqueia: faixas horizontais que acompanham a elipse
  const rx = 168, ry = 108, passo = 8;
  for (let y = -ry; y < ry; y += passo) {
    const maisAfastado = Math.max(Math.abs(y), Math.abs(y + passo));
    if (maisAfastado >= ry) continue;
    const meia = rx * Math.sqrt(1 - (maisAfastado / ry) * (maisAfastado / ry));
    if (meia < 2) continue;
    const faixa = scene.add.rectangle(LAGO.x, LAGO.y + y + passo / 2, meia * 2, passo).setVisible(false);
    scene.physics.add.existing(faixa, true);
    faixa.agua = true;
    scene.obstaculos.add(faixa);
  }

  // ondulações e brilhos na água
  scene.time.addEvent({
    delay: 650,
    loop: true,
    callback: () => {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.85;
      ondular(scene, LAGO.x + Math.cos(a) * r * 150, LAGO.y + Math.sin(a) * r * 95);
    }
  });
  for (let i = 0; i < 10; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.85;
    const b = scene.add.rectangle(LAGO.x + Math.cos(a) * r * 150, LAGO.y + Math.sin(a) * r * 95, 6, 2, 0xffffff).setDepth(3).setAlpha(0);
    scene.tweens.add({ targets: b, alpha: 0.85, duration: 700, yoyo: true, hold: 150, repeat: -1, delay: Math.floor(rnd() * 2500) });
  }
  // peixes saltando
  const saltar = () => {
    if (!scene.sys.isActive()) return;
    const a = Math.random() * Math.PI * 2, r = 0.3 + Math.random() * 0.5;
    const x = LAGO.x + Math.cos(a) * r * 150, y = LAGO.y + Math.sin(a) * r * 95;
    const peixe = scene.add.image(x, y, 'peixe').setDepth(prof(y) + 1).setScale(1);
    const dir = Math.random() > 0.5 ? 1 : -1;
    peixe.setFlipX(dir < 0);
    ondular(scene, x, y, 0.8);
    scene.tweens.add({ targets: peixe, x: x + dir * 34, duration: 520 });
    scene.tweens.add({
      targets: peixe, y: y - 26, duration: 260, yoyo: true, ease: 'Sine.easeOut',
      onUpdate: () => peixe.setAngle(dir * (peixe.y > y - 13 ? 35 : -35)),
      onComplete: () => { ondular(scene, peixe.x, y, 0.8); explosao(scene, peixe.x, y, [0xffffff, 0x9fefff], 5); peixe.destroy(); }
    });
    scene.time.delayedCall(3500 + Math.random() * 4500, saltar);
  };
  scene.time.delayedCall(2500, saltar);

  // ---------- plantar (árvore com sombra, colisão no tronco e balanço) ----------
  const plantar = (chave, x, y, esc, balancar, solida = true) => {
    const s = scene.add.image(x, y, chave).setOrigin(0.5, 1).setDepth(prof(y)).setScale(esc);
    if (rnd() > 0.5) s.setFlipX(true);
    scene.add.ellipse(x, y - 2, 46 * esc, 13 * esc, 0x000000, 0.22).setDepth(4);
    if (solida) {
      const tronco = scene.add.rectangle(x, y - 5, 14 * esc, 10, 0x000000).setVisible(false);
      scene.physics.add.existing(tronco, true);
      scene.obstaculos.add(tronco);
    }
    scene.ocupados.push({ x, y: y - 14, raio: 24 * esc });
    if (balancar) {
      scene.tweens.add({
        targets: s, angle: { from: -1.3, to: 1.3 }, duration: 2200 + rnd() * 1600, yoyo: true, repeat: -1,
        ease: 'Sine.easeInOut', delay: rnd() * 2000
      });
    }
    amb.arvores.push({ s, chave, doente: !chave.includes('ipe') && !chave.includes('seca') });
    return s;
  };

  const escolherArvoreBorda = (zona) => {
    const r = rnd();
    if (zona === 'topo') return r < 0.35 ? escolher(cones) : r < 0.85 ? escolher(copas) : escolher(chorao);
    if (zona === 'canto') return r < 0.5 ? escolher(palmas) : escolher(copas);
    return r < 0.2 ? escolher(cones) : r < 0.9 ? escolher(copas) : escolher(palmas);
  };

  // bordas: fileiras irregulares de árvores formando uma mata ao redor do mapa
  const bordas = [];
  for (let x = 12; x < 800; x += 42 + rnd() * 16) bordas.push({ x: x + (rnd() - 0.5) * 10, y: 66 + rnd() * 28, esc: 0.95 + rnd() * 0.3, zona: 'topo' });
  for (let x = 50; x < 780; x += 84 + rnd() * 34) if (rnd() < 0.7) bordas.push({ x, y: 120 + rnd() * 22, esc: 0.9 + rnd() * 0.25, zona: 'topo' });
  for (let y = 175; y < 580; y += 50 + rnd() * 18) {
    bordas.push({ x: 18 + rnd() * 34, y, esc: 0.9 + rnd() * 0.3, zona: 'lado' });
    bordas.push({ x: 782 - rnd() * 34, y: y + rnd() * 20, esc: 0.9 + rnd() * 0.3, zona: 'lado' });
  }
  for (const cx of [26, 90, 774, 710]) bordas.push({ x: cx + rnd() * 10, y: 592 - rnd() * 8, esc: 0.78 + rnd() * 0.15, zona: 'canto' });
  bordas.sort((a, b) => a.y - b.y);
  let secasPlantadas = 0;
  const maxSecas = 2 + Math.floor(nivel / 2);
  for (const b of bordas) {
    let chave = escolherArvoreBorda(b.zona);
    if (secasPlantadas < maxSecas && rnd() < 0.07 && b.zona !== 'topo') { chave = escolher(secas); secasPlantadas++; }
    plantar(chave, b.x, b.y, b.esc, chave.includes('palmeira') || chave.includes('chorao') || chave.includes('ipe'));
  }

  // árvores no interior: poucas, para formar obstáculos e variar o caminho
  const internas = 4 + Math.min(nivel, 3);
  let colocadas = 0;
  for (let tent = 0; tent < 200 && colocadas < internas; tent++) {
    const x = 110 + rnd() * 580, y = 190 + rnd() * 350;
    if (naAgua(x, y, 20)) continue;
    if (Phaser.Math.Distance.Between(x, y, 400, 500) < 130) continue;
    if (scene.ocupados.some((o) => Phaser.Math.Distance.Between(x, y, o.x, o.y) < o.raio + 46)) continue;
    const perto = Math.hypot((x - LAGO.x) / 215, (y - LAGO.y) / 150) < 1.35;
    let chave;
    if (perto) chave = rnd() > 0.5 ? escolher(palmas) : escolher(chorao);
    else if (secasPlantadas < maxSecas + 1 && rnd() < 0.2) { chave = escolher(secas); secasPlantadas++; }
    else chave = rnd() < 0.2 ? escolher(cones) : escolher(copas);
    plantar(chave, x, y, 0.9 + rnd() * 0.2, !chave.includes('pinheiro'));
    colocadas++;
  }

  // ---------- pedras e tronco caído (obstáculos baixos) ----------
  const corpoBaixo = (x, y, w, h) => {
    const c = scene.add.rectangle(x, y, w, h, 0x000000).setVisible(false);
    scene.physics.add.existing(c, true);
    scene.obstaculos.add(c);
  };
  const nPedras = 3 + Math.min(nivel - 1, 4);
  const tiposPedra = ['pedra_g', 'pedra_m', 'pedra_g', 'pedra_p'];
  for (let i = 0; i < nPedras; i++) {
    const chave = tiposPedra[i % tiposPedra.length];
    const p = scene.posicaoLivre(24, 120);
    const s = scene.add.image(p.x, p.y, chave).setOrigin(0.5, 0.8).setDepth(prof(p.y + 8));
    const w = s.displayWidth * 0.75, h = s.displayHeight * 0.45;
    corpoBaixo(p.x, p.y + 4, w, h);
    scene.add.ellipse(p.x, p.y + 8, s.displayWidth, 9, 0x000000, 0.2).setDepth(4);
  }
  const tc = scene.posicaoLivre(34, 150);
  scene.add.image(tc.x, tc.y, 'tronco_caido').setDepth(prof(tc.y + 8));
  corpoBaixo(tc.x, tc.y + 6, 62, 14);
  scene.add.ellipse(tc.x, tc.y + 14, 64, 9, 0x000000, 0.2).setDepth(4);

  // ---------- arbustos, cogumelos, juncos, vitórias-régias ----------
  const arbustos = ['arb_verde', 'arb_rosa', 'arb_amarelo', 'arb_frutas', 'arb_verde', 'arb_rosa'];
  for (let i = 0; i < 12; i++) {
    const lado = i % 3;
    let x, y;
    if (lado === 0) { x = 60 + rnd() * 680; y = 150 + rnd() * 20; }
    else if (lado === 1) { x = (rnd() > 0.5 ? 70 : 730) + (rnd() - 0.5) * 30; y = 200 + rnd() * 330; }
    else { x = 110 + rnd() * 580; y = 540 + rnd() * 25; }
    if (naAgua(x, y, 10) || Phaser.Math.Distance.Between(x, y, 400, 500) < 70) continue;
    const chave = rnd() < 0.12 ? 'arb_seco' : escolher(arbustos);
    scene.add.image(x, y, chave).setOrigin(0.5, 1).setDepth(prof(y)).setScale(0.9 + rnd() * 0.4).setFlipX(rnd() > 0.5);
    scene.add.ellipse(x, y - 1, 38, 9, 0x000000, 0.18).setDepth(4);
  }
  for (let i = 0; i < 6; i++) {
    const p = scene.posicaoLivre(10, 90);
    scene.add.image(p.x, p.y, 'cogumelo_' + (i % 2)).setOrigin(0.5, 1).setDepth(prof(p.y));
  }
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rnd() * 0.25;
    const k = 1.0 + rnd() * 0.06;
    const x = LAGO.x + Math.cos(a) * 178 * k, y = LAGO.y + Math.sin(a) * 116 * k;
    const chave = rnd() < 0.3 ? 'taboa_0' : rnd() < 0.5 ? 'junco_0' : 'junco_1';
    const j = scene.add.image(x, y, chave).setOrigin(0.5, 1).setDepth(prof(y)).setScale(0.9 + rnd() * 0.3);
    scene.tweens.add({ targets: j, angle: { from: -3, to: 3 }, duration: 1500 + rnd() * 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: rnd() * 1500 });
  }
  for (let i = 0; i < 8; i++) {
    const a = rnd() * Math.PI * 2, r = 0.45 + rnd() * 0.4;
    const x = LAGO.x + Math.cos(a) * r * 150, y = LAGO.y + Math.sin(a) * r * 95;
    const v = scene.add.image(x, y, 'vitoria_' + (rnd() > 0.55 ? 1 : 0)).setDepth(2);
    scene.tweens.add({ targets: v, y: y + 2, duration: 1400 + rnd() * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: rnd() * 1500 });
  }

  // ---------- garças na margem (voam quando a Juara se aproxima) ----------
  for (let i = 0; i < 2; i++) {
    const a = Math.PI * (1.15 + rnd() * 0.7);
    const x = LAGO.x + Math.cos(a) * 196, y = LAGO.y + Math.sin(a) * 134;
    const g = scene.add.image(x, y, 'garca_0').setOrigin(0.5, 1).setDepth(prof(y));
    scene.tweens.add({ targets: g, y: y - 1.5, duration: 900, yoyo: true, repeat: -1, delay: rnd() * 800 });
    amb.garcas.push({ s: g, voando: false, x, y });
  }

  // ---------- folhas caindo e vinheta ----------
  const folhas = ['folha_verde', 'folha_laranja', 'folha_amarela'];
  for (const f of folhas) {
    scene.add.particles(0, -10, f, {
      x: { min: 0, max: 820 },
      lifespan: 9000,
      speedY: { min: 18, max: 42 },
      speedX: { min: -20, max: 28 },
      rotate: { start: 0, end: 360 },
      alpha: { start: 0.95, end: 0.2 },
      frequency: f === 'folha_verde' ? 1100 : 2400,
      quantity: 1
    }).setDepth(70);
  }
  scene.add.image(400, 300, 'vinheta').setDepth(80).setAlpha(0.8);

  // ---------- flores do renascimento (surgem com animação conforme a lagoa se recupera) ----------
  const tiposFlor = ['flor_amarela', 'flor_rosa', 'flor_branca'];
  for (let i = 0; i < 14; i++) {
    let x, y, tent = 0;
    do { x = 80 + Math.random() * 640; y = 150 + Math.random() * 410; tent++; } while (naAgua(x, y, 0) && tent < 30);
    const f = scene.add.image(x, y, tiposFlor[i % 3]).setDepth(3).setVisible(false);
    amb.flores.push(f);
  }

  // penumbra do nível
  amb.penumbra = scene.add.rectangle(400, 300, 800, 600, 0x061a24, scene.cfg.penumbra).setDepth(79);
  return amb;
}

// Árvores adoecidas ficam acinzentadas e recuperam a cor conforme o progresso
export function tonarVegetacao(amb, progresso) {
  const k = Phaser.Math.Clamp(progresso, 0, 1);
  const r = Math.round(176 + (255 - 176) * k);
  const g = Math.round(168 + (255 - 168) * k);
  const b = Math.round(132 + (255 - 132) * k);
  const cor = Phaser.Display.Color.GetColor(r, g, b);
  for (const a of amb.arvores) if (a.doente) a.s.setTint(cor);
}

export function atualizarFauna(scene, amb) {
  const p = scene.player;
  for (const g of amb.garcas) {
    if (g.voando) continue;
    if (Phaser.Math.Distance.Between(p.x, p.y, g.x, g.y) < 110) {
      g.voando = true;
      const dir = g.x < p.x ? -1 : 1;
      scene.tweens.killTweensOf(g.s);
      g.s.setOrigin(0.5, 0.5).setDepth(60);
      g.s.setFlipX(dir < 0);
      let f = 0;
      const batida = scene.time.addEvent({
        delay: 160, loop: true,
        callback: () => { f = 1 - f; if (g.s.active) g.s.setTexture('garca_voo_' + f); }
      });
      scene.tweens.add({
        targets: g.s, x: g.x + dir * 520, y: g.y - 260, duration: 2600, ease: 'Sine.easeIn',
        onComplete: () => { batida.remove(); g.s.destroy(); }
      });
    }
  }
}