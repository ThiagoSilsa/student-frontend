/*
  As cores dos gráficos do Desempenho (regras de Desempenho, §4.4 e §5.2):
  tons nativos do Tailwind, com um par claro/escuro, conferidos no validador de
  paleta (separação para daltonismo e faixa de luminosidade nos dois temas). O
  violeta é o do tema; o âmbar separa os erros pela luminosidade, e não só
  pelo matiz, como vermelho e verde não fariam.
*/

/** Acertos e a taxa de acerto. */
export const CORRECT_COLOR = { light: 'var(--color-violet-600)', dark: 'var(--color-violet-500)' }

/** Erros. */
export const WRONG_COLOR = { light: 'var(--color-amber-500)', dark: 'var(--color-amber-600)' }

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

/*
  A rosca de acertos e erros (§4.7): verde e vermelho, como o aluno pediu
  (D39), num par que difere também na luminosidade. Conferidos no validador de
  paleta (separação para daltonismo deutan/protan acima de 12, contraste de 3:1
  com o fundo do cartão nos dois temas). A legenda com ícone, número e texto
  garante que a cor nunca é a única pista.
*/

/** Acertos na rosca. */
export const DONUT_CORRECT_COLOR = {
  light: 'var(--color-emerald-600)',
  dark: 'var(--color-emerald-500)',
}

/** Erros na rosca. */
export const DONUT_WRONG_COLOR = { light: 'var(--color-red-800)', dark: 'var(--color-red-600)' }

/** O tamanho da rosca, em px. */
export const DONUT_SIZE = 184
