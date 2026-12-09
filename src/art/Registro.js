import { registrar } from './Pix.js';
import { gerarSpritesJuara } from './SpritesJuara.js';
import { gerarVegetacao } from './Vegetacao.js';
import { gerarLagoaQuadros } from './Terreno.js';

export const QUADROS_AGUA = 4;

// Gera e registra no Phaser todas as texturas novas (executado uma vez, na BootScene)
export function registrarTexturasNovas(scene) {
  // Juara (a versão virada para a esquerda é o espelho da direita)
  const juara = gerarSpritesJuara();
  for (const chave of Object.keys(juara)) {
    registrar(scene, chave, juara[chave].ampliar(2));
    if (chave.startsWith('jr_direita')) {
      registrar(scene, chave.replace('jr_direita', 'jr_esquerda'), juara[chave].ampliar(2, true));
    }
  }

  // vegetação, pedras, fauna e objetos do cenário
  const veg = gerarVegetacao();
  for (const chave of Object.keys(veg.texturas)) {
    registrar(scene, chave, veg.texturas[chave].ampliar(2));
  }
  scene.registry.set('arvores', veg.arvores.map((a) => ({ chave: a.chave, tipo: a.tipo })));

  // água animada
  for (const limpa of [false, true]) {
    const quadros = gerarLagoaQuadros(limpa, QUADROS_AGUA);
    quadros.forEach((cv, i) => registrar(scene, 'lagoa_' + (limpa ? 'limpa' : 'suja') + '_' + i, cv));
  }

  // vinheta suave nas bordas da tela
  const v = document.createElement('canvas');
  v.width = 800;
  v.height = 600;
  const ctx = v.getContext('2d');
  const grad = ctx.createRadialGradient(400, 300, 230, 400, 300, 520);
  grad.addColorStop(0, 'rgba(5,20,25,0)');
  grad.addColorStop(1, 'rgba(5,20,25,0.55)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 800, 600);
  registrar(scene, 'vinheta', v);
}

export function criarAnimacoesNovas(scene) {
  const dirs = ['baixo', 'cima', 'direita', 'esquerda'];
  for (const d of dirs) {
    if (!scene.anims.exists('jr_' + d + '_andar')) {
      scene.anims.create({
        key: 'jr_' + d + '_andar',
        frames: [0, 1, 2, 3].map((i) => ({ key: 'jr_' + d + '_andar_' + i })),
        frameRate: 9,
        repeat: -1
      });
      scene.anims.create({
        key: 'jr_' + d + '_parada',
        frames: [0, 1].map((i) => ({ key: 'jr_' + d + '_parada_' + i })),
        frameRate: 2.5,
        repeat: -1
      });
    }
  }
  if (!scene.anims.exists('jr_vitoria')) {
    scene.anims.create({
      key: 'jr_vitoria',
      frames: [{ key: 'jr_baixo_vitoria_0' }, { key: 'jr_baixo_vitoria_1' }],
      frameRate: 4,
      repeat: -1
    });
  }
}