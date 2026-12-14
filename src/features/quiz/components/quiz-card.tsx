// i18n
import { useTranslation } from 'react-i18next'

// Router
import { Link } from '@tanstack/react-router'

// Components
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '#/shared/components/ui/card'
import { Progress } from '#/shared/components/ui/progress'

// Lib
import { percentOf } from '../lib/quiz-run.lib'

// Types
import type { QuizCardProps } from '../types/quiz-components.types'

/**
 * Um quiz na lista (regras de Quiz, §2.2): o nome, a pergunta, o tema, os
 * itens e o domínio do aluno, que é global (§6).
 */
export function QuizCard({ quiz }: QuizCardProps) {
  const { t } = useTranslation('quiz')
  const { itemCount, mastered, pendingErrors } = quiz.stats

  return (
    <Card className="gap-4 py-5">
      <CardHeader className="flex flex-col gap-1 px-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">{quiz.name}</h3>
          <Badge variant="secondary">{t(`kind.${quiz.kind}`)}</Badge>
        </div>
        <p className="text-sm font-medium">{quiz.title}</p>
        <p className="text-muted-foreground text-xs">{quiz.about}</p>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-2 px-5 text-sm">
        <p className="text-muted-foreground">{t('list.items', { count: itemCount })}</p>
        <Progress
          value={percentOf(mastered, itemCount)}
          aria-label={t('list.mastered', { mastered, total: itemCount })}
        />
        <p>{t('list.mastered', { mastered, total: itemCount })}</p>
        {pendingErrors > 0 && (
          <p className="text-red-600 dark:text-red-400">
            {t('list.pending', { count: pendingErrors })}
          </p>
        )}
      </CardContent>
      <CardFooter className="px-5">
        <Button asChild size="sm" variant="outline">
          <Link to="/quiz/$quizId" params={{ quizId: quiz.id }}>
            {t('list.open')}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
