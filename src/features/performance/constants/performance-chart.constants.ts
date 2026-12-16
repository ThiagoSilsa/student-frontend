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

/** A largura dos nomes no eixo do gráfico de barras horizontais, em px (§4.16). */
export const ACCURACY_AXIS_WIDTH = 164

/** A mesma largura no celular, para as barras ficarem com mais da metade do gráfico. */
export const ACCURACY_AXIS_WIDTH_MOBILE = 108

/** Quantas letras do nome cabem numa linha do eixo (§4.16): o nome quebra em até duas. */
export const ACCURACY_AXIS_LINE_CHARS = 26

/** O mesmo no celular. */
export const ACCURACY_AXIS_LINE_CHARS_MOBILE = 17

/** A altura de uma linha do nome no eixo, em px (a fonte é de 11 px). */
export const ACCURACY_AXIS_LINE_HEIGHT = 13

/** O trilho de 0% a 100% sob a taxa, no cinza claro do tema, sem vermelho (§4.16; D61). */
export const ACCURACY_TRACK_FILL = 'var(--color-muted)'

/** A altura do gráfico da evolução, em px. */
export const EVOLUTION_CHART_HEIGHT = 240

/** O tamanho da rosca, em px. */
export const DONUT_SIZE = 184

/** A largura máxima do tooltip das barras no celular, para não cobrir a taxa escrita (§4.14). */
export const ACCURACY_TOOLTIP_MAX_WIDTH_MOBILE = 144

/** A largura da coluna da taxa escrita no fim de cada barra, em px (§4.13). */
export const ACCURACY_LABEL_WIDTH = 44

/** O id da barra "Fora do edital", que não é uma disciplina (§4.18). */
export const OUT_OF_SYLLABUS_BAR_ID = 'out-of-syllabus'
