// React Hook Form
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

// External libraries
import { useTranslation } from 'react-i18next'

// Schemas
import { loginSchema } from '../schemas/auth.schema'

// Types
import type { LoginSchema } from '../schemas/auth.schema'
import type { UseLoginHandlersReturn } from '../types/login.types'

// Constants
import { PUBLIC_CARD_CLASSES } from '#/shared/components/public-page-shell'

// Components
import { LoginFormPane } from './login-form-pane'

interface LoginCardProps {
  /** Estado e ações do login, de quem orquestra a página. */
  login: UseLoginHandlersReturn
}

/**
 * Cartão do login: o formulário de e-mail e senha e o aviso de rodapé.
 *
 * @param props Estado e ações do login.
 */
export function LoginCard({ login }: LoginCardProps) {
  const { t } = useTranslation('login')

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  return (
    <>
      <div className={PUBLIC_CARD_CLASSES}>
        <div className="p-6 sm:p-9">
          <LoginFormPane
            form={form}
            onSubmit={login.handleSubmit}
            isSubmitting={login.isSubmitting}
            authError={login.authError}
          />
        </div>
      </div>

      <p className="text-muted-foreground max-w-[440px] text-center text-xs leading-relaxed">
        {t('form.footer')}
      </p>
    </>
  )
}
