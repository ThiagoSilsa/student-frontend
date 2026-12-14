// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { FlaskConical } from 'lucide-react'

// Mock session
import { getActiveDemoAccount } from '#/shared/mocks'

// Types
import type { Ref } from 'react'

export type DemoSessionBannerProps = {
  /**
   * Referência ao elemento da faixa, para o layout medir a altura que o
   * conteúdo precisa descontar (`--app-content-offset`).
   */
  ref?: Ref<HTMLDivElement>
}

/**
 * Faixa global que identifica a sessão de demonstração.
 *
 * Enquanto a sessão demo está ativa (regras de acesso e contas, §4.2), toda tela precisa deixar
 * explícito que o dado é falso. A faixa é deliberadamente difícil de ignorar,
 * não pode ser fechada e some quando a sessão deixa de ser demo (logout).
 *
 * No **mobile** ela ocupa o lugar dela no fluxo e rola junto com a página: um
 * elemento `sticky` opaco cobriria, por definição, tudo que passasse por baixo
 * dele. No **desktop** ela continua presa no topo, como sempre foi.
 */
export function DemoSessionBanner({ ref }: DemoSessionBannerProps) {
  const { t } = useTranslation('demoSession')
  const account = getActiveDemoAccount()

  if (!account) return null

  return (
    <div
      ref={ref}
      role="status"
      className="z-20 flex w-full items-center gap-2 bg-violet-600 px-4 py-2 text-sm text-white md:sticky md:top-0"
    >
      <FlaskConical aria-hidden className="size-4 shrink-0" />
      <span className="font-medium">{t('title')}</span>
      <span className="hidden text-violet-100 sm:inline">{t('description')}</span>
      <span className="ml-auto rounded bg-violet-700 px-2 py-0.5 text-xs font-medium text-violet-50">
        {t('profile', { profile: t(`profiles.${account.profile}`) })}
      </span>
    </div>
  )
}
