// i18n
import { useTranslation } from 'react-i18next'

// Components
import { AccuracyStatusBadge } from './accuracy-status-badge'

// Constants
import { SUBJECTS_TABLE_WRAP_WHEN_NARROW } from '../constants/performance.constants'

// Lib
import { accuracyPercent, accuracyStatus } from '../lib/performance.lib'

// Types
import type { OutOfSyllabusRowProps } from '../types/performance-components.types'

const TD = 'px-2 py-2 tabular-nums'

/**
 * A linha do grupo "Fora do edital" (regras de Desempenho, §4.18): os
 * números do que o aluno respondeu e o edital do curso ativo não cobre, cada
 * questão uma vez, e a situação. Não abre nem fecha: as disciplinas do
 * sistema vêm logo abaixo, como as outras. Sem posição na turma e sem atalhos.
 */
export function OutOfSyllabusRow({ group }: OutOfSyllabusRowProps) {
  const { t } = useTranslation('performance')
  const percent = accuracyPercent(group.correct, group.answered)

  return (
    <tr className="bg-muted/50 border-t-2">
      <th scope="row" className="min-w-40 px-2 py-2 text-left">
        <span className="block font-semibold">{t('subjects.out-of-syllabus')}</span>
        <span className="text-muted-foreground block text-xs font-normal">
          {t('subjects.out-of-syllabus-hint')}
        </span>
      </th>
      <td className={`${TD} text-right font-medium`}>{group.answered}</td>
      <td className={`${TD} text-right font-medium`}>{group.correct}</td>
      <td className={`${TD} text-right font-semibold`}>
        {percent === null ? t('dash') : t('percent', { value: percent })}
      </td>
      <td className={`${TD} text-right font-medium`}>{group.questions}</td>
      <td className={`${TD} text-right font-medium`}>{group.pendingErrors}</td>
      <td className={`px-2 py-2 ${SUBJECTS_TABLE_WRAP_WHEN_NARROW}`}>
        <AccuracyStatusBadge status={accuracyStatus(group)} />
      </td>
      <td className={`${TD} ${SUBJECTS_TABLE_WRAP_WHEN_NARROW}`}>
        <span title={t('subjects.out-of-syllabus-class')} className="text-muted-foreground">
          <span aria-hidden="true">{t('dash')}</span>
          <span className="sr-only">{t('subjects.out-of-syllabus-class')}</span>
        </span>
      </td>
      <td className="px-2 py-2" />
    </tr>
  )
}
