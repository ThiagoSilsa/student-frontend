/*
  As cores de acertos e erros nos gráficos (regras de Desempenho, §4.13;
  decisão D52 do plano): verde para os acertos e vermelho para os erros. Tons
  nativos do Tailwind, um par por tema, escolhidos com uma diferença grande de
  luminosidade (o vermelho bem mais escuro que o verde), porque verde e
  vermelho só pelo matiz se confundem na deuteranopia e na protanopia.
  Conferidos no validador de paleta da skill dataviz sobre a cor do cartão
  (claro #f5f3f7, escuro #120a1a): no claro, ΔE 15,4 sob deuteranopia e 32,8
  na visão comum; no escuro, ΔE 10,6 e 32,9; os dois com contraste de 3:1 ou
  mais e dentro da faixa de luminosidade. A legenda com ícone e texto, os
  rótulos diretos e as tabelas garantem que a cor nunca é a única pista.

  Ficam em `shared` porque o Desempenho e o card "Seu ritmo" do Início usam
  os mesmos tons (regras do Início, §3.5).
*/

/** Acertos: verde esmeralda 600 nos dois temas (#009966). */
export const CORRECT_COLOR = {
  light: 'var(--color-emerald-600)',
  dark: 'var(--color-emerald-600)',
}

/** Erros: vermelho 800 no claro (#9f0712) e 700 no escuro (#c10007). */
export const WRONG_COLOR = { light: 'var(--color-red-800)', dark: 'var(--color-red-700)' }

/** Os mesmos tons como classe de fundo, para barras desenhadas em HTML. */
export const CORRECT_FILL_CLASS = 'bg-emerald-600'

/** O vermelho dos erros como classe de fundo, com o tom do tema escuro. */
export const WRONG_FILL_CLASS = 'bg-red-800 dark:bg-red-700'

/** A borda da cor do cartão que separa as partes empilhadas (2 px, §4.13). */
export const SEGMENT_GAP = { stroke: 'var(--color-card)', strokeWidth: 2 } as const

/** A cor do ícone dos acertos nas legendas (o visto), em texto e não em série (§4.13). */
export const CORRECT_ICON_CLASS = 'text-emerald-700 dark:text-emerald-400'

/** A cor do ícone dos erros nas legendas (o X), em texto e não em série (§4.13). */
export const WRONG_ICON_CLASS = 'text-red-700 dark:text-red-400'

/*
  Os quadros de correção fora dos gráficos (o quiz, regras de Quiz, §5.8)
  usam os mesmos tons das alternativas corrigidas (`question-view`): a borda
  no tom da série e um fundo leve dele. O texto do veredito fica um tom mais
  escuro que o ícone no claro, para passar de 4,5:1 sobre o fundo leve
  (verde 800: 6,1:1; vermelho 700: 4,8:1; no escuro, 9,2:1 e 6,3:1).
*/

/** A borda de um quadro de correção certo. */
export const CORRECT_BORDER_CLASS = 'border-emerald-600'

/** A borda de um quadro de correção errado, com o tom do tema escuro. */
export const WRONG_BORDER_CLASS = 'border-red-800 dark:border-red-700'

/** O fundo leve do que está certo, como na alternativa certa. */
export const CORRECT_TINT_CLASS = 'bg-emerald-600/10'

/** O fundo leve do que está errado, como na alternativa errada. */
export const WRONG_TINT_CLASS = 'bg-red-800/10 dark:bg-red-700/15'

/** O texto do veredito certo sobre o fundo leve. */
export const CORRECT_TEXT_CLASS = 'text-emerald-800 dark:text-emerald-400'

/** O texto do veredito errado sobre o fundo leve. */
export const WRONG_TEXT_CLASS = 'text-red-700 dark:text-red-400'
