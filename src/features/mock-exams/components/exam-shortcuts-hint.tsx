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

/** Os atalhos da prova (regras de Simulados, §4.4): os de Questões, menos o responder. */
export function ExamShortcutsHint() {
  const { t } = useTranslation('mockExams')
  return (
    <p className="text-muted-foreground hidden flex-wrap items-center gap-x-3 gap-y-1 text-xs md:flex">
      <span className="font-medium">{t('shortcuts.title')}:</span>
      <span>
        <Key>A</Key>–<Key>E</Key> {t('shortcuts.select')}
      </span>
      <span>
        <Key>Shift</Key> + <Key>A</Key> {t('shortcuts.cut')}
      </span>
      <span>
        <Key>Enter</Key> <Key>→</Key> {t('shortcuts.next')}
      </span>
      <span>
        <Key>←</Key> {t('shortcuts.previous')}
      </span>
    </p>
  )
}
