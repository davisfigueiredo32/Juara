import { Pix } from './Pix.js';

// Paleta da Juara: verde e azul, ligada à água e à vegetação
const C = {
  linha: '#0c2a30',
  pele: '#f0b883', peleSombra: '#cf8f5e', blush: '#ff9d8a', boca: '#a8543c',
  cabelo: '#2fa36d', cabeloEscuro: '#1b6b4a', cabeloClaro: '#6fe0a6',
  olho: '#14324f', branco: '#ffffff',
  tunica: '#1fa39a', tunicaClara: '#4fd6c4', tunicaEscura: '#13766f',
  faixa: '#2a8de0', faixaClara: '#7cc8ff',
  folha: '#4cc46a', folhaEscura: '#2b8a47',
  florRosa: '#ff7fa8', florCentro: '#ffe27a',
  bota: '#7a5230', botaEscura: '#4e3220',
  gota: '#9fefff'
};

const L = 24; // largura da grade
const A = 34; // altura da grade

// o: dir ('baixo'|'cima'|'direita'), passo (-1,0,1), bob, pose ('normal','ataque','dano','coleta','vitoria','derrota'), quadro
function desenhar(dir, o) {
  const g = new Pix(L, A);
  const pose = o.pose || 'normal';
  const passo = o.passo || 0;
  let bob = o.bob || 0;
  if (pose === 'coleta') bob = 2;
  if (pose === 'derrota') bob = 5;
  const lado = dir === 'direita';
  const costas = dir === 'cima';
  const inclina = pose === 'ataque' ? 1 : pose === 'dano' ? -1 : 0;
  const hx = lado ? 1 : 0; // deslocamento horizontal da cabeça de perfil

  // ---------- pernas e botas ----------
  const pernaY = 25 + bob;
  const pernas = pose === 'derrota' ? [[8, 0], [14, 0]] : [[9, passo > 0 ? -1 : 0], [13, passo < 0 ? -1 : 0]];
  if (pose === 'derrota') {
    g.r(6, 29 + bob - 4, 5, 2, C.pele); g.r(13, 29 + bob - 4, 5, 2, C.pele);
    g.r(4, 29 + bob - 4, 2, 2, C.bota); g.r(18, 29 + bob - 4, 2, 2, C.bota);
  } else if (lado) {
    const f = passo === 0 ? 0 : passo;
    g.r(10 + f, pernaY, 2, 4 - Math.min(0, 0), C.pele);
    g.r(12 - f, pernaY, 2, 4, C.peleSombra);
    g.r(9 + f, pernaY + 3, 4, 2, C.bota);
    g.r(11 - f, pernaY + 3, 4, 2, C.botaEscura);
  } else if (pose !== 'derrota') {
    for (const pn of pernas) {
      const y = pernaY + pn[1];
      g.r(pn[0], y, 2, 3, C.pele);
      g.r(pn[0] - 1, y + 3, 4, 2, C.bota);
      g.p(pn[0] - 1, y + 4, C.botaEscura);
      g.p(pn[0] + 2, y + 4, C.botaEscura);
    }
  }

  // ---------- cabelo de trás ----------
  const cy = 10 + bob;
  const cx = 12 + inclina;
  if (lado) {
    g.e(cx - 1, cy - 1, 7, 7, C.cabeloEscuro);
    g.r(cx - 8, cy, 5, 11, C.cabeloEscuro);
    g.r(cx - 7, cy + 2, 2, 8, C.cabelo);
  } else {
    g.e(cx, cy - 1, 8, 7, C.cabeloEscuro);
    const compr = costas ? 12 : 10;
    g.r(cx - 8, cy, 3, compr, C.cabeloEscuro);
    g.r(cx + 5, cy, 3, compr, C.cabeloEscuro);
    g.r(cx - 7, cy + 2, 1, compr - 3, C.cabelo);
    g.r(cx + 6, cy + 2, 1, compr - 3, C.cabelo);
    if (costas) g.r(cx - 5, cy + 4, 10, 9, C.cabeloEscuro);
  }

  // ---------- corpo (túnica) ----------
  const ty = 17 + bob;
  const tx = 8 + inclina;
  if (lado) {
    g.r(tx + 1, ty, 7, 6, C.tunica);
    g.r(tx + 1, ty + 4, 7, 2, C.tunicaEscura);
    g.r(tx + 2, ty, 3, 2, C.tunicaClara);
    g.r(tx + 1, ty + 3, 7, 1, C.faixa);
    // saia em folhas
    g.r(tx, ty + 6, 9, 2, C.tunica);
    for (let i = 0; i < 4; i++) g.p(tx + 1 + i * 2, ty + 8, C.tunicaEscura);
  } else {
    g.r(tx, ty, 8, 6, C.tunica);
    g.r(tx, ty + 4, 8, 2, C.tunicaEscura);
    g.r(tx + 1, ty, 3, 2, C.tunicaClara);
    g.r(tx, ty + 3, 8, 1, C.faixa);
    g.p(tx + 3, ty + 3, C.faixaClara);
    if (!costas) { g.p(tx + 3, ty, C.gota); g.p(tx + 4, ty, C.gota); g.p(tx + 3, ty + 1, C.gota); }
    g.r(tx - 1, ty + 6, 10, 2, C.tunica);
    for (let i = 0; i < 5; i++) g.p(tx - 1 + i * 2, ty + 8, C.tunicaEscura);
    g.r(tx - 1, ty + 6, 10, 1, C.tunicaClara);
  }

  // ---------- braços ----------
  const bs = pose === 'normal' || pose === 'coleta' ? passo : 0;
  const mao = C.pele;
  if (pose === 'vitoria') {
    g.r(tx - 2, ty - 4, 2, 6, C.tunica); g.r(tx - 2, ty - 6, 2, 2, mao);
    g.r(tx + 8, ty - 4, 2, 6, C.tunica); g.r(tx + 8, ty - 6, 2, 2, mao);
  } else if (pose === 'dano') {
    g.r(tx - 3, ty - 1, 2, 4, C.tunica); g.r(tx - 3, ty - 3, 2, 2, mao);
    g.r(tx + 9, ty - 1, 2, 4, C.tunica); g.r(tx + 9, ty - 3, 2, 2, mao);
  } else if (pose === 'derrota') {
    g.r(tx - 1, ty + 1, 2, 5, C.tunica); g.r(tx - 1, ty + 5, 2, 2, mao);
    g.r(tx + 7, ty + 1, 2, 5, C.tunica); g.r(tx + 7, ty + 5, 2, 2, mao);
  } else if (lado) {
    if (pose === 'ataque') {
      g.r(tx + 5, ty + 1, 8, 2, C.tunica); g.r(tx + 13, ty + 1, 2, 2, mao);
      g.r(tx + 2, ty + 1, 2, 4, C.tunicaEscura);
    } else {
      g.r(tx + 3 - bs, ty + 1, 2, 4, C.tunica); g.r(tx + 3 - bs, ty + 4, 2, 2, mao);
    }
  } else {
    // braço esquerdo
    g.r(tx - 2, ty + 1 + (bs > 0 ? 1 : 0), 2, 3, C.tunica);
    g.r(tx - 2, ty + 4 + (bs > 0 ? 1 : 0), 2, 2, mao);
    // braço direito (arma)
    if (pose === 'ataque') {
      if (costas) {
        g.r(tx + 8, ty - 3, 2, 5, C.tunica); g.r(tx + 8, ty - 5, 2, 2, mao);
      } else {
        g.r(tx + 8, ty + 2, 2, 4, C.tunica); g.r(tx + 9, ty + 6, 2, 2, mao);
      }
    } else if (pose === 'coleta') {
      g.r(tx + 8, ty + 2, 2, 4, C.tunica); g.r(tx + 8, ty + 6, 2, 2, mao);
    } else {
      g.r(tx + 8, ty + 1 + (bs < 0 ? 1 : 0), 2, 3, C.tunica);
      g.r(tx + 8, ty + 4 + (bs < 0 ? 1 : 0), 2, 2, mao);
    }
  }

  // ---------- cabeça ----------
  if (lado) {
    g.e(cx + hx, cy + 1, 5, 5, C.pele);
    g.r(cx + hx - 2, cy + 5, 6, 1, C.peleSombra);
    // franja e topo
    g.e(cx - 1, cy - 2, 6, 4, C.cabelo);
    g.r(cx + 2, cy - 1, 5, 3, C.cabelo);
    g.r(cx + 4, cy + 2, 2, 1, C.cabelo);
    g.r(cx - 3, cy - 4, 4, 1, C.cabeloClaro);
    // rosto de perfil
    if (pose === 'dano' || pose === 'derrota') {
      g.r(cx + 4, cy + 2, 3, 1, C.olho);
    } else {
      g.r(cx + 5, cy + 2, 1, 2, C.olho);
      g.p(cx + 5, cy + 2, C.branco);
    }
    g.p(cx + 7, cy + 3, C.peleSombra);
    g.p(cx + 4, cy + 4, C.blush);
    g.p(cx + 6, cy + 5, pose === 'vitoria' ? C.boca : C.peleSombra);
  } else if (costas) {
    g.e(cx, cy - 1, 7, 6, C.cabelo);
    g.r(cx - 6, cy - 4, 5, 1, C.cabeloClaro);
    g.r(cx - 5, cy + 3, 10, 2, C.cabelo);
    g.r(cx - 1, cy + 3, 3, 3, C.faixa);
    g.p(cx - 2, cy + 4, C.faixaClara); g.p(cx + 2, cy + 4, C.faixaClara);
  } else {
    g.e(cx, cy + 1, 5, 5, C.pele);
    g.r(cx - 3, cy + 5, 7, 1, C.peleSombra);
    g.e(cx, cy - 3, 6, 3, C.cabelo);
    g.r(cx - 6, cy - 3, 3, 6, C.cabelo);
    g.r(cx + 4, cy - 3, 3, 5, C.cabelo);
    g.r(cx - 3, cy - 2, 3, 2, C.cabelo);
    g.r(cx + 1, cy - 2, 3, 1, C.cabelo);
    g.r(cx - 4, cy - 5, 4, 1, C.cabeloClaro);
    // olhos
    if (pose === 'dano' || pose === 'derrota') {
      g.r(cx - 3, cy + 2, 2, 1, C.olho); g.r(cx + 2, cy + 2, 2, 1, C.olho);
      g.p(cx - 3, cy + 1, C.olho); g.p(cx + 3, cy + 1, C.olho);
    } else {
      g.r(cx - 3, cy + 1, 2, 3, C.olho); g.r(cx + 2, cy + 1, 2, 3, C.olho);
      g.p(cx - 3, cy + 1, C.branco); g.p(cx + 2, cy + 1, C.branco);
      g.p(cx - 2, cy + 3, '#3f8fcf'); g.p(cx + 3, cy + 3, '#3f8fcf');
    }
    g.p(cx - 4, cy + 4, C.blush); g.p(cx + 4, cy + 4, C.blush);
    if (pose === 'vitoria') g.r(cx - 1, cy + 4, 3, 1, C.boca);
    else if (pose === 'dano') g.r(cx - 1, cy + 4, 2, 1, C.boca);
    else g.p(cx, cy + 4, C.boca);
  }

  // ---------- coroa de folhas e flor ----------
  const kx = lado ? cx - 2 : cx;
  g.r(kx - 5, cy - 6, 3, 1, C.folha); g.r(kx - 6, cy - 5, 2, 1, C.folhaEscura);
  g.r(kx + 2, cy - 6, 3, 1, C.folha); g.r(kx + 5, cy - 5, 2, 1, C.folhaEscura);
  g.p(kx - 3, cy - 7, C.folha); g.p(kx + 3, cy - 7, C.folha);
  if (!costas) {
    const fx = lado ? kx + 1 : kx + 5;
    g.r(fx, cy - 5, 3, 3, C.florRosa);
    g.p(fx + 1, cy - 4, C.florCentro);
    g.p(fx + 1, cy - 6, C.florRosa); g.p(fx + 1, cy - 2, C.florRosa);
  }

  g.contorno(C.linha);
  return g;
}

export function gerarSpritesJuara() {
  const saida = {};
  const dirs = ['baixo', 'cima', 'direita'];
  const bobs = [0, -1, 0, -1];
  const passos = [0, 1, 0, -1];
  for (const d of dirs) {
    // andar (4 quadros) e parada (2 quadros)
    for (let i = 0; i < 4; i++) {
      saida['jr_' + d + '_andar_' + i] = desenhar(d, { passo: passos[i], bob: bobs[i] });
    }
    for (let i = 0; i < 2; i++) {
      saida['jr_' + d + '_parada_' + i] = desenhar(d, { passo: 0, bob: i === 0 ? 0 : 1 });
    }
    saida['jr_' + d + '_ataque'] = desenhar(d, { pose: 'ataque' });
    saida['jr_' + d + '_dano'] = desenhar(d, { pose: 'dano' });
    saida['jr_' + d + '_coleta'] = desenhar(d, { pose: 'coleta' });
  }
  saida['jr_baixo_vitoria_0'] = desenhar('baixo', { pose: 'vitoria', bob: 0 });
  saida['jr_baixo_vitoria_1'] = desenhar('baixo', { pose: 'vitoria', bob: -3 });
  saida['jr_baixo_derrota'] = desenhar('baixo', { pose: 'derrota' });
  return saida;
}

export const DIRECOES_JUARA = ['baixo', 'cima', 'direita'];
export const TAMANHO_JUARA = { w: L, h: A };