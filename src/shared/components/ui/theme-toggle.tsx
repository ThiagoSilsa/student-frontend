'use client'

import { useEffect, useState } from 'react'

// Themes
import { useTheme } from 'next-themes'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Moon, Sun } from 'lucide-react'

type ThemeToggleProps = {
  /**
   * `switch` é o interruptor da barra lateral. `icon` é o botão discreto das
   * telas sem sessão: só o ícone do tema para onde o clique leva, sem fundo
   * até o ponteiro passar.
   */
  appearance?: 'switch' | 'icon'
}

/**
 * Alterna entre o tema claro e o escuro.
 *
 * @param props Aparência do controle; o padrão é o interruptor.
 */
export function ThemeToggle({ appearance = 'switch' }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const { t } = useTranslation('common')
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  if (!mounted) return null

  const isDark = theme === 'dark' || resolvedTheme === 'dark'

  if (appearance === 'icon') {
    const label = isDark ? t('theme.toLight') : t('theme.toDark')

    return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring/50 inline-flex size-10 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:ring-[3px] focus-visible:outline-none"
      >
        {isDark ? (
          <Sun aria-hidden="true" className="size-[18px]" />
        ) : (
          <Moon aria-hidden="true" className="size-[18px]" />
        )}
      </button>
    )
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={t('theme.dark')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="bg-muted relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 hover:cursor-pointer"
    >
      <span
        className={`bg-background text-foreground absolute left-1 flex h-5 w-5 items-center justify-center rounded-full transition-transform duration-300 ${isDark ? 'translate-x-5' : 'translate-x-0'} `}
      >
        {isDark ? <Moon className="size-3" /> : <Sun className="size-3" />}
      </span>
    </button>
  )
}
