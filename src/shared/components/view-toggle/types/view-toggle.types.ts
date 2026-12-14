/** As duas formas de mostrar uma listagem: cards em grade ou linhas de tabela. */
export type ViewToggleValue = 'grid' | 'list'

/** Props da troca entre cards e lista. */
export type ViewToggleProps = {
  value: ViewToggleValue
  onChange: (view: ViewToggleValue) => void
}

/** Retorno de `useViewPreference`: a forma em uso e como trocá-la. */
export type ViewPreference = {
  view: ViewToggleValue
  setView: (view: ViewToggleValue) => void
}
