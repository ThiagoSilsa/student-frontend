// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Globe } from 'lucide-react'

// Providers
import { useLanguagePreference } from '#/app/providers/language-provider'

// Components
import { FlagIcon } from '#/shared/components/flag-icon'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/shared/components/ui/select'

// Lib
import { APP_LANGUAGES } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { AppLanguage } from '#/shared/lib/resolve-language.lib'

type LanguageSelectorProps = {
  /** Rótulo completo em vez das duas letras. Usado onde há espaço. */
  verbose?: boolean
  className?: string

  /**
   * `select` é o campo da barra lateral, com a bandeira e o idioma. `ghost` é
   * o botão discreto das telas sem sessão: globo e as duas letras do idioma
   * em uso, sem fundo até o ponteiro passar e sem a seta.
   */
  appearance?: 'select' | 'ghost'
}

/** O botão discreto; a última classe esconde a seta que o gatilho sempre desenha. */
const GHOST_TRIGGER_CLASSES =
  'text-muted-foreground hover:bg-accent hover:text-foreground dark:hover:bg-accent h-10 gap-2 rounded-lg border-0 bg-transparent px-3 text-sm font-medium shadow-none data-[size=sm]:h-10 dark:bg-transparent [&>svg:last-child]:hidden'

/**
 * Seleção do idioma da interface.
 *
 * Oferece só os idiomas com pacote e marca o que está em uso. Não há opção
 * de seguir o navegador: o produto começa em português e só a escolha da
 * pessoa troca o idioma (regras de acesso e contas, §7).
 *
 * @param verbose Mostra "Português" em vez de "PT".
 * @param className Classes do gatilho.
 * @param appearance Campo ou botão discreto; o padrão é o campo.
 */
export function LanguageSelector({
  verbose = false,
  className,
  appearance = 'select',
}: LanguageSelectorProps) {
  const { t } = useTranslation('languageSelector')
  const { language, setLanguage } = useLanguagePreference()

  const label = (value: AppLanguage) => (verbose ? t(`languages.${value}`) : t(`short.${value}`))

  return (
    <Select value={language} onValueChange={(next) => setLanguage(next as AppLanguage)}>
      {appearance === 'ghost' ? (
        <SelectTrigger
          className={cn(GHOST_TRIGGER_CLASSES, className)}
          size="sm"
          aria-label={t('label')}
        >
          <Globe aria-hidden="true" className="size-[18px] text-current" />
          <SelectValue>{t(`short.${language}`)}</SelectValue>
        </SelectTrigger>
      ) : (
        <SelectTrigger
          className={className ?? 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}
          size="sm"
          aria-label={t('label')}
        >
          <SelectValue />
        </SelectTrigger>
      )}

      <SelectContent position="popper">
        {APP_LANGUAGES.map((value) => (
          <SelectItem key={value} value={value}>
            <span className="flex items-center gap-2">
              <FlagIcon language={value} className="h-3 w-4.5 shrink-0 rounded-xs" />
              {label(value)}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
