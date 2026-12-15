// i18n
import { useTranslation } from 'react-i18next'

/** Uma tecla, no estilo de tecla. */
function Key({ children }: { children: string }) {
  return (
    <kbd className="bg-muted rounded border px-1.5 py-0.5 font-mono text-[0.7rem] font-medium">
      {children}
    </kbd>
  )
}

/** A lista dos atalhos, acima das questões; valem na questão ativa (regras de Questões, §4.11). */
export function QuestionShortcutsHint() {
  const { t } = useTranslation('questions')
  return (
    <p className="text-muted-foreground hidden flex-wrap items-center gap-x-3 gap-y-1 text-xs md:flex">
      <span className="font-medium">{t('shortcuts.title')}</span>
      <span>({t('shortcuts.active')}):</span>
      <span>
        <Key>A</Key>–<Key>E</Key> {t('shortcuts.select')}
      </span>
      <span>
        <Key>Shift</Key> + <Key>A</Key> {t('shortcuts.cut')}
      </span>
      <span>
        <Key>Enter</Key> {t('shortcuts.enter')}
      </span>
      <span>
        <Key>←</Key> <Key>→</Key> {t('shortcuts.arrows')}
      </span>
    </p>
  )
}
