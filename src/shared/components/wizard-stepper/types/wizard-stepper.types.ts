/** Um passo do indicador: a chave e o rótulo já traduzido. */
export type WizardStep<TKey extends string = string> = {
  key: TKey
  label: string
}

/** Props do indicador de passos de um assistente. */
export type WizardStepperProps<TKey extends string = string> = {
  steps: readonly WizardStep<TKey>[]
  /** O passo atual. */
  current: TKey
  /** O nome da lista para o leitor de tela ("Passos"). */
  ariaLabel: string
}
