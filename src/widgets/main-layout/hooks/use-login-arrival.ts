// React
import { useEffect, useState } from 'react'

// Shared libs
import { clearLoginArrival, hasLoginArrival } from '#/shared/lib/login-arrival.lib'

// Config
import { LOGIN_ARRIVAL_MS } from '../config/login-arrival-classes'

/**
 * Diz se o layout acabou de montar vindo do login, enquanto dura a chegada.
 *
 * Lê a marca ao montar e a apaga depois que a montagem se confirma, para uma
 * renderização descartada pelo React não gastá-la. Recarregar a página, restaurar a sessão ou
 * trocar de empresa pela barra lateral não passam pelo login e não animam.
 *
 * @returns `true` do momento em que monta até `LOGIN_ARRIVAL_MS` depois.
 */
export function useLoginArrival(): boolean {
  const [isArriving, setIsArriving] = useState(() => hasLoginArrival())

  useEffect(() => {
    clearLoginArrival()
  }, [])

  useEffect(() => {
    if (!isArriving) return

    const timer = setTimeout(() => setIsArriving(false), LOGIN_ARRIVAL_MS)

    return () => clearTimeout(timer)
  }, [isArriving])

  return isArriving
}
