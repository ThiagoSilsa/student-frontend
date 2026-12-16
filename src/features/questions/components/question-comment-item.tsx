// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Flag, Heart } from 'lucide-react'

// Components
import { Button } from '#/shared/components/ui/button'

// Lib
import { formatDateTime } from '#/shared/lib/format-date.lib'
import { languageTag } from '#/shared/lib/resolve-language.lib'
import { cn } from '#/shared/lib/utils'

// Types
import type { QuestionCommentView } from '../types/questions.types'

/** Props de um comentário. */
type QuestionCommentItemProps = {
  comment: QuestionCommentView
  isBusy: boolean
  onToggleLike: () => void
  onReport: () => void
}

/**
 * Um comentário (regras de Questões, §6): o autor (ou "Você"), a data, o
 * texto, as curtidas e a denúncia. O próprio comentário não se curte nem se
 * denuncia; o já denunciado diz isso.
 */
export function QuestionCommentItem({
  comment,
  isBusy,
  onToggleLike,
  onReport,
}: QuestionCommentItemProps) {
  const { t, i18n } = useTranslation('questions')
  const locale = languageTag(i18n.language)

  return (
    <li className="flex flex-col gap-1.5 border-b py-3 last:border-b-0">
      <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <span className="font-medium">
          {comment.mine ? t('comments.mine') : comment.authorName}
        </span>
        <time dateTime={comment.createdAt} className="text-muted-foreground text-xs">
          {formatDateTime(comment.createdAt, locale)}
        </time>
      </div>
      <p className="text-sm whitespace-pre-wrap">{comment.text}</p>
      <div className="flex flex-wrap items-center gap-2">
        {comment.mine ? (
          <span className="text-muted-foreground flex items-center gap-1 text-xs">
            <Heart aria-hidden="true" className="size-3.5" />
            {t('comments.likes', { count: comment.likes })}
          </span>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            aria-pressed={comment.likedByMe}
            aria-label={t(comment.likedByMe ? 'comments.unlike' : 'comments.like', {
              name: comment.authorName,
            })}
            disabled={isBusy}
            onClick={onToggleLike}
          >
            <Heart
              aria-hidden="true"
              className={cn('size-3.5', comment.likedByMe && 'fill-red-500 text-red-500')}
            />
            {t('comments.likes', { count: comment.likes })}
          </Button>
        )}
        {!comment.mine &&
          (comment.reportedByMe ? (
            <span className="text-muted-foreground flex items-center gap-1 text-xs">
              <Flag aria-hidden="true" className="size-3.5" />
              {t('comments.reported')}
            </span>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted-foreground h-7 gap-1 px-2 text-xs"
              disabled={isBusy}
              onClick={onReport}
            >
              <Flag aria-hidden="true" className="size-3.5" />
              {t('comments.report')}
            </Button>
          ))}
      </div>
    </li>
  )
}
