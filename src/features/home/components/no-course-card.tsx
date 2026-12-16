// Router
import { Link } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { ArrowRight, Compass } from 'lucide-react'

// Components
import { HomeCard } from './home-card'
import { NextAction } from './next-action'
import { Button } from '#/shared/components/ui/button'

// Types
import type { HomeContinueStudying } from '../types/home.types'

interface NoCourseCardProps {
  last: HomeContinueStudying | null
  today: string
  className?: string
}

/**
 * O Início sem curso ativo (regras do Início, §2.6): o convite para escolher
 * o curso pretendido, no lugar do card do curso e das datas, e a próxima ação
 * pelo último assunto respondido em qualquer curso (§4.2).
 */
export function NoCourseCard({ last, today, className }: NoCourseCardProps) {
  const { t } = useTranslation('home')

  return (
    <HomeCard icon={Compass} title={t('no-course.title')} className={className}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm">{t('no-course.description')}</p>
          <p className="text-muted-foreground text-sm">{t('no-course.free-study')}</p>
          <Button asChild size="sm">
            <Link to="/onboarding">
              {t('no-course.action')}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="md:border-l md:pl-6">
          <NextAction last={last} today={today} hasCourse={false} />
        </div>
      </div>
    </HomeCard>
  )
}
