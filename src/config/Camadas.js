// Ordem de desenho: objetos mais abaixo na tela ficam na frente (visão de cima).
// Mantém tudo do mundo entre 5 e ~47, abaixo da interface (100+).
export function prof(y) {
  return 5 + y * 0.07;
}