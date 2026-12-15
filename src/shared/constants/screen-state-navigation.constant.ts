/*
  A navegação que só grava no endereço o estado da própria tela (ADR 0001,
  adendo de 2026-12-16): disciplinas abertas, ordenação, período, aba, a
  disciplina do Quiz, filtros. Ela substitui o endereço, sem empilhar no
  histórico, e não leva a página ao topo: o TanStack Router volta ao topo em
  toda navegação por padrão (`resetScroll: true`), e o aluno que abre uma
  disciplina no meio da tabela perdia o lugar.

  A troca de página de uma lista (Questões, caderno) não usa esta navegação:
  ela leva ao começo da lista, de propósito.
*/

/** Substitui o endereço sem mexer na rolagem da página. */
export const KEEP_SCROLL_NAVIGATION = { replace: true, resetScroll: false } as const

/** Empilha no histórico (o "voltar" desfaz), sem mexer na rolagem da página. */
export const KEEP_SCROLL_PUSH_NAVIGATION = { resetScroll: false } as const
