/*
  As medidas dos gráficos do Desempenho. As cores de acertos e erros
  (regras de Desempenho, §4.13; decisão D52 do plano), validadas para
  daltonismo, ficam em `shared/constants/answer-colors.constant.ts`, porque o
  Início usa as mesmas (regras do Início, §3.5).
*/

export {
  CORRECT_COLOR,
  CORRECT_ICON_CLASS,
  SEGMENT_GAP,
  WRONG_COLOR,
  WRONG_ICON_CLASS,
} from '#/shared/constants/answer-colors.constant'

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
