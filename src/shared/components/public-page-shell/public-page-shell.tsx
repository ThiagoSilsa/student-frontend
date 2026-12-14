// React
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

// Components
import { Logo } from '#/shared/components/logo'
import { LanguageSelector } from '#/shared/components/language-selector'
import { ThemeToggle } from '#/shared/components/ui/theme-toggle'

// Utils
import { cn } from '#/shared/lib/utils'

interface PublicPageShellProps {
  /** Cartão da tela; hoje, só o login. */
  children: ReactNode

  /**
   * A tela está saindo para a área logada: tudo se dissolve e amplia um pouco
   * antes de a rota trocar. Nesse meio-tempo nada recebe clique nem teclado,
   * para a pessoa não reenviar o que já foi aceito.
   */
  isLeaving?: boolean
}

/**
 * Moldura das telas alcançáveis sem sessão.
 *
 * Fundo, marca, seletor de idioma e alternador de tema. Nasceu dentro da
 * página de login do CRM e fica no shared para a recuperação de senha, quando
 * vier, usar o mesmo enquadramento: uma feature não importa de outra.
 *
 * O fundo segue o tema, e por isso o "TECH" do logo recebe a cor do texto em
 * vez do branco da barra lateral.
 *
 * @param props Conteúdo a enquadrar e se a tela está saindo.
 */
export function PublicPageShell({ children, isLeaving = false }: PublicPageShellProps) {
  const { t } = useTranslation('common')

  return (
    /*
      A ampliação da saída fica num elemento de dentro, e o corte num de fora
      que não muda de tamanho. Ampliado, o elemento passa 2% da janela de
      cada lado, e sem o corte o documento ganharia barras de rolagem no
      meio da saída.
    */
    <div className="bg-background text-foreground relative min-h-dvh overflow-hidden">
      <div
        inert={isLeaving}
        className={cn(
          'relative min-h-dvh [transition:opacity_360ms_ease,scale_520ms_cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
          isLeaving && 'scale-[1.04] opacity-0 motion-reduce:scale-100',
        )}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="border-primary/28 dark:border-primary/45 absolute -top-[300px] -right-[260px] size-[720px] rounded-full border" />
          <div className="border-primary/18 dark:border-primary/30 absolute -top-[200px] -right-[160px] size-[520px] rounded-full border" />
          <div className="bg-primary/9 dark:bg-primary/16 absolute -bottom-[220px] -left-[200px] size-[440px] rounded-full" />
        </div>

        <div className="relative flex min-h-dvh flex-col gap-6 px-4 pt-6 pb-10 sm:px-8">
          <div className="flex justify-end gap-1">
            <LanguageSelector appearance="ghost" />

            <ThemeToggle appearance="icon" />
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-9">
            <div className="flex items-center gap-3.5">
              <img
                src="/logo-mark.png"
                alt=""
                width={56}
                height={56}
                className="size-14 rounded-[15px]"
              />
              <div className="flex flex-col items-start gap-1">
                <Logo size="3xl" className="text-foreground leading-none tracking-[0.01em]" />
                <span className="text-muted-foreground text-xs font-semibold tracking-[0.34em]">
                  {t('app.product')}
                </span>
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
