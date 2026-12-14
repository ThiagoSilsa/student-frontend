/**
 * Copia um texto para a área de transferência.
 *
 * A guarda do `navigator.clipboard` não é zelo: a API só existe em contexto
 * seguro, então num host sem TLS — uma máquina da rede, um ambiente de teste —
 * `navigator.clipboard.writeText` estoura um `TypeError` **síncrono**, antes de
 * existir promessa alguma. Um `.catch()` encadeado não pega isso, e quem
 * clicou não vê erro nenhum.
 *
 * @param text - O texto a copiar.
 * @returns `true` quando a cópia foi feita.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) {
    return false
  }

  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
