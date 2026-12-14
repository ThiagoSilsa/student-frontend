/** Opções de `usePersistedBoolean`. */
export type PersistedBooleanOptions = {
  /**
   * A escolha feita enquanto não há chave (a sessão ainda não chegou) fica, e é
   * gravada na primeira chave que chegar. Sem a opção, a chave que chega lê o
   * que está guardado nela, e a escolha de antes se perde.
   */
  keepChoiceBeforeKey?: boolean
}

/** O que `usePersistedBoolean` devolve. */
export type PersistedBooleanState = {
  value: boolean
  setValue: (value: boolean) => void
}
