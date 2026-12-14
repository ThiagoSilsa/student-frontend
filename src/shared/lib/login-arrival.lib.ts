/**
 * Prazo para a área logada montar depois do login. Passado dele, a marca é
 * velha e a chegada não anima.
 */
export const LOGIN_ARRIVAL_WINDOW_MS = 5000

/** Quando o login terminou, ou `null` se não há chegada a anunciar. */
let loginFinishedAt: number | null = null

/**
 * Anuncia que a próxima área logada a montar vem do login.
 *
 * A marca vive na memória da aba, e só ali: recarregar a página a apaga, e é
 * por isso que restaurar a sessão nunca anima. No estado do roteador ela
 * sobreviveria ao recarregamento, que guarda o `history.state`.
 *
 * @param now O instante do login, em milissegundos; o padrão é agora.
 */
export function markLoginArrival(now: number = Date.now()): void {
  loginFinishedAt = now
}

/**
 * Diz se a área logada que monta agora vem do login, sem apagar a marca.
 *
 * Ler não apaga para poder ser feito durante a renderização: o React pode
 * descartar uma renderização e refazê-la, e a segunda leitura precisa ver a
 * mesma marca. Quem lê apaga depois de montar, com `clearLoginArrival`.
 *
 * @param now O instante da montagem, em milissegundos; o padrão é agora.
 * @returns `true` quando o login terminou há até `LOGIN_ARRIVAL_WINDOW_MS`.
 */
export function hasLoginArrival(now: number = Date.now()): boolean {
  return loginFinishedAt !== null && now - loginFinishedAt <= LOGIN_ARRIVAL_WINDOW_MS
}

/**
 * Apaga a marca, para a animação valer uma vez só: a barra lateral e a página
 * não voltam a entrar quando o layout remonta depois disso.
 */
export function clearLoginArrival(): void {
  loginFinishedAt = null
}
