// React
import { useState } from 'react'

// External libraries
import { useTranslation } from 'react-i18next'

// Icons
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'

// Types
import type { UseFormReturn } from 'react-hook-form'
import type { LoginSchema } from '../schemas/auth.schema'

// Components
import { Button, Input, Label } from '#/shared/components'

interface LoginFormPaneProps {
  /** Formulário de e-mail e senha, de quem decide quando limpá-lo. */
  form: UseFormReturn<LoginSchema>

  /** Envia as credenciais já validadas. */
  onSubmit: (values: LoginSchema) => Promise<void>

  isSubmitting: boolean

  /** Recusa das credenciais, já traduzida. */
  authError: string | null
}

/** Campo com ícone à esquerda; o da senha também deixa espaço para o olho. */
const FIELD_CLASSES =
  'h-[46px] rounded-[10px] bg-white pl-11 text-[15px] md:text-[15px] dark:bg-background'

/** Ícone dentro do campo, alinhado ao meio da altura de 46px. */
const FIELD_ICON_CLASSES =
  'text-muted-foreground pointer-events-none absolute top-3.5 left-3.5 size-[18px]'

/**
 * Formulário de e-mail e senha do login.
 *
 * O olho fica dentro do campo de senha. A recuperação de senha fica fora do
 * protótipo (plano/PRODUTO.md, seção 8).
 *
 * @param props Formulário, envio e erro de autenticação.
 */
export function LoginFormPane({ form, onSubmit, isSubmitting, authError }: LoginFormPaneProps) {
  const { t } = useTranslation('login')
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form

  const passwordToggleLabel = showPassword ? t('form.hidePassword') : t('form.showPassword')

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="text-[26px] font-semibold tracking-tight">{t('form.title')}</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">{t('form.description')}</p>
      </div>

      <form className="flex flex-col gap-[18px]" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Email */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="email" className="text-secondary-foreground text-[13px]">
            {t('form.emailLabel')}
          </Label>
          <div className="relative">
            <Mail aria-hidden="true" className={FIELD_ICON_CLASSES} />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder={t('form.emailPlaceholder')}
              aria-invalid={!!errors.email}
              className={`${FIELD_CLASSES} pr-3.5`}
              {...register('email')}
            />
          </div>
          {errors.email?.message && (
            <p className="text-destructive text-xs">{t(errors.email.message)}</p>
          )}
        </div>

        {/* Senha */}
        <div className="flex flex-col gap-2">
          <Label htmlFor="password" className="text-secondary-foreground text-[13px]">
            {t('form.passwordLabel')}
          </Label>
          <div className="relative">
            <Lock aria-hidden="true" className={FIELD_ICON_CLASSES} />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder={t('form.passwordPlaceholder')}
              aria-invalid={!!errors.password}
              className={`${FIELD_CLASSES} pr-[50px]`}
              {...register('password')}
            />
            <Button
              type="button"
              size="icon-lg"
              variant="ghost"
              className="text-muted-foreground hover:text-foreground absolute top-[3px] right-[3px] rounded-lg [&_svg:not([class*='size-'])]:size-[18px]"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={passwordToggleLabel}
              title={passwordToggleLabel}
            >
              {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Button>
          </div>
          {errors.password?.message && (
            <p className="text-destructive text-xs">{t(errors.password.message)}</p>
          )}
        </div>

        {/* Erro de autenticacao */}
        {authError && <p className="text-destructive text-xs">{authError}</p>}

        {/* Submit */}
        <Button
          type="submit"
          className="h-12 w-full rounded-[10px] text-[15px] font-semibold"
          disabled={isSubmitting}
        >
          {isSubmitting && <Loader2 aria-hidden="true" className="size-[18px] animate-spin" />}
          {isSubmitting ? t('form.submitting') : t('form.submit')}
        </Button>
      </form>
    </div>
  )
}
