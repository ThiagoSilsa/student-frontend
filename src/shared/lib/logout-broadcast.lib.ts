/** O canal em que uma aba avisa as outras de que a pessoa saiu. */
const LOGOUT_CHANNEL = 'crm:logout'

/** O aviso de saída: só a identidade do login que saiu. */
interface LogoutMessage {
  sessionId: string
}

/**
 * Se o que chegou pelo canal é um aviso de saída.
 *
 * @param data - O conteúdo da mensagem.
 * @returns `true` quando traz a identidade do login.
 */
function isLogoutMessage(data: unknown): data is LogoutMessage {
  return (
    typeof data === 'object' &&
    data !== null &&
    typeof (data as Partial<LogoutMessage>).sessionId === 'string'
  )
}

/**
 * Avisa as outras abas de que o login saiu. Cada aba compara a identidade com a
 * sua (`getAuthSessionId`) e só sai quando é a mesma, porque outra aba pode
 * estar com outra conta. Sem `BroadcastChannel`, as outras abas ficam como
 * estavam até o token vencer.
 *
 * @param sessionId - A identidade do login que saiu.
 */
export function broadcastLogout(sessionId: string): void {
  if (typeof BroadcastChannel === 'undefined') return

  const channel = new BroadcastChannel(LOGOUT_CHANNEL)
  channel.postMessage({ sessionId } satisfies LogoutMessage)
  channel.close()
}

/**
 * Escuta os avisos de saída das outras abas.
 *
 * @param onLogout - Recebe a identidade do login que saiu.
 * @returns Como parar de escutar.
 */
export function subscribeToLogout(onLogout: (sessionId: string) => void): () => void {
  if (typeof BroadcastChannel === 'undefined') return () => undefined

  const channel = new BroadcastChannel(LOGOUT_CHANNEL)
  channel.onmessage = (event: MessageEvent<unknown>) => {
    if (isLogoutMessage(event.data)) onLogout(event.data.sessionId)
  }
  return () => channel.close()
}
