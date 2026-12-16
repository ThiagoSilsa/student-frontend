// React
import { useCallback } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Lib
import { splitDuration } from '../lib/mock-exam-result.lib'

/**
 * Escreve uma duração no idioma: "5 h", "1 h 30 min", "2 min 5 s".
 *
 * @returns A função que escreve.
 */
export function useDurationText() {
  const { t } = useTranslation('mockExams')

  return useCallback(
    (ms: number) => {
      const { hours, minutes, seconds } = splitDuration(ms)
      if (hours > 0) {
        return minutes > 0
          ? t('duration.hours-minutes', { hours, minutes })
          : t('duration.hours', { hours })
      }
      if (minutes > 0) {
        return seconds > 0 && minutes < 10
          ? t('duration.minutes-seconds', { minutes, seconds })
          : t('duration.minutes', { minutes })
      }
      return t('duration.seconds', { seconds })
    },
    [t],
  )
}
