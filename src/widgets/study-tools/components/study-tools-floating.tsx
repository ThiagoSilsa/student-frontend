// React
import { useCallback, useEffect, useRef, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowLeft, ChevronRight, Timer, Wrench, X } from 'lucide-react'

// Features
import { usePomodoroBadge } from '#/features/pomodoro/hooks/use-pomodoro-badge'
import { usePomodoroTicker } from '#/features/pomodoro/hooks/use-pomodoro-ticker'

// Hooks
import { useFloatingButtonSpace } from '../hooks/use-floating-button-space'

// Config
import { STUDY_TOOLS } from '../config/study-tools'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { cn } from '#/shared/lib/utils'

/**
 * O botão flutuante da área do aluno (regras do Pomodoro, §2), no lugar e no
 * jeito do chat interno do CRM: abre um painel com o menu de ferramentas, e o
 * painel reabre na última ferramenta aberta. Mostra o tempo do Pomodoro no
 * próprio botão e mantém o relógio que conclui a etapa em qualquer página
 * (ADR 0003, decisões 1 e 3).
 */
export function StudyToolsFloating() {
  const { t } = useTranslation('studyTools')
  const [open, setOpen] = useState(false)
  const [toolId, setToolId] = useState<string | null>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const badge = usePomodoroBadge()

  usePomodoroTicker()
  useFloatingButtonSpace()

  const close = useCallback(() => {
    setOpen(false)
    buttonRef.current?.focus()
  }, [])

  // §2.2: Esc fecha o painel; a ferramenta continua funcionando.
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, close])

  const tool = STUDY_TOOLS.find((item) => item.id === toolId) ?? null
  const showCounter = badge.active && !open

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label={tool ? t(`tools.${tool.id}.title`) : t('title')}
          className="bg-card border-border fixed right-2 bottom-20 left-2 z-50 flex max-h-[calc(100dvh-7rem)] flex-col overflow-hidden rounded-2xl border shadow-2xl sm:left-auto sm:w-80 md:right-6 md:bottom-24"
        >
          <div className="flex items-center gap-1 border-b px-2 py-2">
            {tool ? (
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => setToolId(null)}
                aria-label={t('back')}
                title={t('back')}
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Button>
            ) : null}
            <h2 className={cn('flex-1 truncate text-sm font-semibold', !tool && 'pl-2')}>
              {tool ? t(`tools.${tool.id}.title`) : t('title')}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={close}
              aria-label={t('close')}
              title={t('close')}
            >
              <X aria-hidden="true" className="size-4" />
            </Button>
          </div>

          <div className="overflow-y-auto">
            {tool ? (
              <tool.Panel />
            ) : (
              <ul className="flex flex-col gap-1 p-2">
                {STUDY_TOOLS.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setToolId(item.id)}
                      className="hover:bg-accent focus-visible:ring-ring flex w-full cursor-pointer items-center gap-3 rounded-lg p-2 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-lg">
                        <item.icon aria-hidden="true" className="size-4" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-sm font-medium">{t(`tools.${item.id}.title`)}</span>
                        <span className="text-muted-foreground truncate text-xs">
                          {t(`tools.${item.id}.description`)}
                        </span>
                      </span>
                      <ChevronRight aria-hidden="true" className="text-muted-foreground size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={
          open ? t('close') : showCounter ? t('open-with-timer', { clock: badge.clock }) : t('open')
        }
        aria-expanded={open}
        className={cn(
          'text-primary-foreground fixed right-4 bottom-4 z-50 flex h-12 min-w-12 cursor-pointer items-center justify-center gap-1.5 rounded-full shadow-lg transition-[transform,background-color] hover:scale-105 md:right-6 md:bottom-6 md:h-14 md:min-w-14',
          showCounter && badge.isBreak ? 'bg-emerald-600' : 'bg-primary',
          showCounter && 'px-4',
        )}
      >
        {open ? (
          <X aria-hidden="true" className="size-6" />
        ) : showCounter ? (
          <>
            <Timer aria-hidden="true" className={cn('size-5', !badge.running && 'opacity-70')} />
            <span className="text-sm font-semibold tabular-nums">{badge.clock}</span>
          </>
        ) : (
          <Wrench aria-hidden="true" className="size-6" />
        )}
      </button>
    </>
  )
}
