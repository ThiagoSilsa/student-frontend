import { useEffect, useState } from 'react'

/**
 * Hook para criar um valor debounced a partir de um valor de entrada.
 * O valor debounced só é atualizado após o usuário parar de alterar o valor por um tempo (delay).
 * Útil para otimizar buscas e evitar chamadas excessivas enquanto o usuário digita.
 *
 * @param value O valor de entrada que será debounced.
 * @param delay O tempo em milissegundos para esperar antes de atualizar o valor debounced (padrão: 500ms).
 * @returns O valor debounced que é atualizado somente após o delay sem alterações.
 */
export function useDebouncedValue<T>(value: T, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay)
    return () => window.clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
