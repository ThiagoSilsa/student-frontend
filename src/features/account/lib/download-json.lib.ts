/*
  Baixar um JSON no navegador (regras de conta e privacidade, §7.1), sem
  passar por servidor: o arquivo é montado na página.
*/

/** Quanto a URL do arquivo fica viva depois do clique. */
const REVOKE_DELAY_MS = 60_000

/**
 * Baixa um objeto como arquivo JSON.
 *
 * @param data - O conteúdo.
 * @param fileName - O nome do arquivo.
 */
export function downloadJson(data: unknown, fileName: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.rel = 'noopener'
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Firefox e Safari podem começar a ler a URL depois do clique: ela fica na
  // memória por um tempo antes de sair.
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
}
