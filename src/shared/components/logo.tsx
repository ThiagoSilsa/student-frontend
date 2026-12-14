// i18n
import { useTranslation } from 'react-i18next'

// Utils
import { cn } from '#/shared/lib/utils'

type LogoProps = {
  size?: 'sm' | 'md' | 'xl' | '2xl' | '3xl' | '5xl'
  className?: string
}

// Recebe tamanho opcional de texto, padrão 2xl
const sizeVariants = {
  sm: 'text-sm',
  md: 'text-base',
  xl: 'text-xl',
  '2xl': 'text-2xl',
  '3xl': 'text-3xl',
  '5xl': 'text-5xl',
}

/**
 * Logo do app: a primeira parte do nome em branco e a segunda na cor primária.
 * O texto vem de `common.app` (nome provisório, fácil de trocar num lugar só).
 *
 * O branco serve à barra lateral, que é escura nos dois temas. Sobre o fundo
 * da página, que clareia no tema claro, quem usa passa uma cor de texto em
 * `className`, e ela substitui o branco.
 *
 * @param props Tamanho do texto (padrão `2xl`) e classes extras.
 */
export function Logo({ size = '2xl', className }: React.ComponentProps<'div'> & LogoProps) {
  const { t } = useTranslation('common')
  return (
    <h2 className={cn(sizeVariants[size], 'font-bold text-white', className)}>
      {t('app.logo-first')}
      <span className="text-primary">{t('app.logo-second')}</span>
    </h2>
  )
}
