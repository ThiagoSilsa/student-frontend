// React
import { useCallback, useId, useSyncExternalStore } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// External libraries
import { toast } from 'sonner'

// Lib
import { copyToClipboard } from '#/shared/lib/copy-to-clipboard'
import { getLastCopy, isCopiedBy, markCopied, subscribeLastCopy } from '../lib/last-copy.lib'

// Types
import type { CopyFeedback } from '../types/copy-button.types'

/**
 * A cópia com a confirmação das Configurações: toast de copiado ou de falha,
 * e `copied` ligado por 2 s para o botão trocar o ícone pelo ✓. Serve ao
 * `CopyButton` e aos botões de copiar com texto, que não cabem nele.
 *
 * O ✓ é de um botão só, o da última cópia (`last-copy.lib`): a área de
 * transferência guarda um texto só.
 *
 * A falha tem toast próprio porque acontece de verdade: fora de contexto
 * seguro (host sem TLS) o navegador não tem `navigator.clipboard`, e um botão
 * que não faz nada parece quebrado.
 *
 * @param value O texto copiado.
 * @returns Se este botão fez a última cópia, há menos de 2 s, e a função que copia.
 */
export function useCopyFeedback(value: string): CopyFeedback {
  const { t } = useTranslation('common')
  const owner = useId()
  const last = useSyncExternalStore(subscribeLastCopy, getLastCopy, getLastCopy)

  const copy = useCallback(async () => {
    if (!(await copyToClipboard(value))) {
      toast.error(t('copy.failed'))
      return
    }

    toast.success(t('copy.done'))
    markCopied(owner, value)
  }, [owner, t, value])

  return { copied: isCopiedBy(last, owner, value), copy }
}
