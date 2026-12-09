export const NIVEL_MAXIMO = 8;

// lixo/lodo/espuma/atirador/bruto/fumaca: quantidades
// sementes: missão secundária (explorar)  |  pocas: poças de óleo (purificar com a Onda)
// penumbra: escuridão do ambiente (diminui conforme a lagoa se recupera)
const TABELA = [
  { lixo: 8, lodo: 3, espuma: 0, atirador: 0, bruto: 0, fumaca: 0, sementes: 2, pocas: 0, penumbra: 0.0, nome: 'Margem da Lagoa', novidade: 'Colete o lixo e derrote os Lodos!' },
  { lixo: 10, lodo: 3, espuma: 2, atirador: 0, bruto: 0, fumaca: 0, sementes: 2, pocas: 0, penumbra: 0.04, nome: 'Praia Suja', novidade: 'Novo inimigo: Espuma Tóxica (rápida)' },
  { lixo: 12, lodo: 3, espuma: 2, atirador: 2, bruto: 0, fumaca: 0, sementes: 2, pocas: 2, penumbra: 0.1, nome: 'Bosque Sombrio', novidade: 'Cuspidor de Óleo e poças que deixam você lenta!' },
  { lixo: 14, lodo: 3, espuma: 3, atirador: 2, bruto: 1, fumaca: 0, sementes: 2, pocas: 3, penumbra: 0.13, nome: 'Campo de Resíduos', novidade: 'Novo inimigo: Golem de Lixo (resistente)' },
  { lixo: 16, lodo: 4, espuma: 3, atirador: 3, bruto: 1, fumaca: 1, sementes: 3, pocas: 3, penumbra: 0.16, nome: 'Pântano Tóxico', novidade: 'Fumaça Tóxica surge! Sua lança ficou mais forte!' },
  { lixo: 18, lodo: 4, espuma: 4, atirador: 3, bruto: 2, fumaca: 2, sementes: 3, pocas: 4, penumbra: 0.18, nome: 'Ruínas do Lixão', novidade: 'Os monstros estão mais numerosos!' },
  { lixo: 20, lodo: 5, espuma: 4, atirador: 4, bruto: 2, fumaca: 2, sementes: 3, pocas: 4, penumbra: 0.22, nome: 'Coração da Poluição', novidade: 'Os monstros ficaram mais fortes!' },
  { lixo: 22, lodo: 5, espuma: 5, atirador: 4, bruto: 3, fumaca: 3, sementes: 3, pocas: 5, penumbra: 0.26, nome: 'A Fonte Corrompida', novidade: 'Último nível: salve a Lagoa Juara!' }
];

export function configNivel(nivel) {
  const n = Math.min(Math.max(nivel, 1), NIVEL_MAXIMO);
  return { ...TABELA[n - 1] };
}