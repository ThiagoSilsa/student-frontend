/*
  As cores dos gráficos do Desempenho (regras de Desempenho, §4.13; decisão
  D52 do plano): verde para os acertos e vermelho para os erros, em todos os
  gráficos (a rosca, a evolução e as barras por disciplina). Tons nativos do
  Tailwind, um par por tema, escolhidos com uma diferença grande de
  luminosidade (o vermelho bem mais escuro que o verde), porque verde e
  vermelho só pelo matiz se confundem na deuteranopia e na protanopia.
  Conferidos no validador de paleta da skill dataviz sobre a cor do cartão
  (claro #f5f3f7, escuro #120a1a): no claro, ΔE 15,4 sob deuteranopia e 32,8
  na visão comum; no escuro, ΔE 10,6 e 32,9; os dois com contraste de 3:1 ou
  mais e dentro da faixa de luminosidade. A legenda com ícone e texto, os
  rótulos diretos e as tabelas garantem que a cor nunca é a única pista.
*/

/** Acertos: verde esmeralda 600 nos dois temas (#009966). */
export const CORRECT_COLOR = {
  light: 'var(--color-emerald-600)',
  dark: 'var(--color-emerald-600)',
}

/** Erros: vermelho 800 no claro (#9f0712) e 700 no escuro (#c10007). */
export const WRONG_COLOR = { light: 'var(--color-red-800)', dark: 'var(--color-red-700)' }

/** A borda da cor do cartão que separa as partes empilhadas (2 px, §4.13). */
export const SEGMENT_GAP = { stroke: 'var(--color-card)', strokeWidth: 2 } as const

/** Quanto a parte sem destaque da rosca esmaece (§4.14). */
export const DONUT_DIMMED_OPACITY = 0.55

/** A altura de cada linha no gráfico de barras horizontais, em px. */
export const ACCURACY_ROW_HEIGHT = 30

/** A largura dos nomes no eixo do gráfico de barras horizontais, em px. */
export const ACCURACY_AXIS_WIDTH = 150

/** A mesma largura no celular, para as barras ficarem com mais da metade do gráfico. */
export const ACCURACY_AXIS_WIDTH_MOBILE = 96

/** Quantas letras do nome cabem no eixo; o nome inteiro fica no tooltip e na tabela. */
export const ACCURACY_AXIS_MAX_CHARS = 22

/** A altura do gráfico da evolução, em px. */
export const EVOLUTION_CHART_HEIGHT = 240

/** O tamanho da rosca, em px. */
export const DONUT_SIZE = 184

/** A largura máxima do tooltip das barras no celular, para não cobrir a taxa escrita (§4.14). */
export const ACCURACY_TOOLTIP_MAX_WIDTH_MOBILE = 144

/** A largura da coluna da taxa escrita no fim de cada barra, em px (§4.13). */
export const ACCURACY_LABEL_WIDTH = 44

/** A cor do ícone dos acertos nas legendas (o visto), em texto e não em série (§4.13). */
export const CORRECT_ICON_CLASS = 'text-emerald-700 dark:text-emerald-400'

/** A cor do ícone dos erros nas legendas (o X), em texto e não em série (§4.13). */
export const WRONG_ICON_CLASS = 'text-red-700 dark:text-red-400'
