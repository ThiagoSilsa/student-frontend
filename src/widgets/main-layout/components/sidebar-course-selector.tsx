// React
import { useEffect, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Check, ChevronRight, Compass, Plus } from 'lucide-react'

// Components
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '#/shared/components'

// Lib
import { courseInitials } from '../lib/course-initials'
import { cn } from '#/shared/lib/utils'

// Types
import type { SidebarCourseSelectorProps } from '../types/sidebar.type'

/** O selo de um curso: as iniciais num quadrado da cor do tema. */
function CourseBadge({ name, size }: { name: string; size: 'sm' | 'xs' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'bg-primary/15 text-primary flex shrink-0 items-center justify-center rounded-md font-semibold',
        size === 'sm' ? 'size-7 text-xs' : 'size-6 text-[10px]',
      )}
    >
      {courseInitials(name)}
    </span>
  )
}

/**
 * O seletor de curso do cabeçalho da barra lateral (regras de cursos e
 * recorte, §5.6), no lugar e no jeito do seletor de empresa do CRM: abre no
 * lugar, o curso ativo é uma linha marcada e os outros são botões.
 *
 * @param props Os cursos do aluno, o ativo, a troca e o "Adicionar curso".
 */
export function SidebarCourseSelector({
  courses,
  activeCourseId,
  isSwitching,
  onSwitch,
  onAddCourse,
}: SidebarCourseSelectorProps) {
  const { t } = useTranslation('mainLayout')
  const [isOpen, setIsOpen] = useState(false)
  const active = courses.find((course) => course.id === activeCourseId)
  const others = courses.filter((course) => course.id !== activeCourseId)

  /*
    Fecha quando o curso ativo muda, e não no clique: se a troca falha, a
    lista continua aberta para o aluno tentar de novo (§5.6).
  */
  useEffect(() => {
    setIsOpen(false)
  }, [activeCourseId])

  if (!active) return null

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="group/collapsible">
      <CollapsibleTrigger asChild>
        <button
          type="button"
          aria-label={t('sidebar.course.switch', { course: active.shortName })}
          className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex w-full cursor-pointer items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <CourseBadge name={active.shortName} size="sm" />
          <span className="truncate text-sm font-medium">{active.shortName}</span>
          <ChevronRight
            data-slot="sidebar-chevron"
            className="text-sidebar-accent-foreground/50 ml-auto size-4 shrink-0"
          />
        </button>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <p className="text-sidebar-accent-foreground/50 truncate px-2 pt-2 pb-0.5 text-[10px] font-semibold tracking-widest uppercase">
          {t('sidebar.course.label')}
        </p>

        <div
          aria-current="true"
          className="bg-sidebar-accent flex items-center gap-2 rounded-md p-1"
        >
          <CourseBadge name={active.shortName} size="xs" />
          <span className="truncate text-xs">{active.name}</span>
          <Check className="text-primary ml-auto size-3.5 shrink-0" />
        </div>

        {others.map((course) => (
          <button
            key={course.id}
            type="button"
            disabled={isSwitching}
            onClick={() => onSwitch(course.id)}
            className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex w-full cursor-pointer items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CourseBadge name={course.shortName} size="xs" />
            <span className="truncate text-xs">{course.name}</span>
          </button>
        ))}

        <button
          type="button"
          disabled={isSwitching}
          onClick={onAddCourse}
          className="text-sidebar-accent-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring flex w-full cursor-pointer items-center gap-2 rounded-md p-1 text-left text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-dashed">
            <Plus aria-hidden="true" className="size-3.5" />
          </span>
          {t('sidebar.course.add')}
        </button>
      </CollapsibleContent>
    </Collapsible>
  )
}

/**
 * O selo do curso ativo com a barra recolhida: um clique abre a barra, onde
 * está o seletor (§5.6).
 *
 * @param props O nome curto do curso e o que abre a barra.
 */
export function SidebarCourseCollapsed({
  shortName,
  onExpand,
}: {
  shortName: string
  onExpand: () => void
}) {
  const { t } = useTranslation('mainLayout')
  return (
    <button
      type="button"
      title={shortName}
      aria-label={t('sidebar.course.switch', { course: shortName })}
      onClick={onExpand}
      className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex cursor-pointer items-center justify-center rounded-md p-0.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <CourseBadge name={shortName} size="sm" />
    </button>
  )
}

/**
 * O topo da barra lateral do aluno sem curso (regras de cursos e recorte,
 * §5.12; D57): "Escolher curso" no lugar do seletor, que abre a escolha de
 * cursos. Com a barra recolhida, só o ícone, com o mesmo destino.
 *
 * @param props Se a barra está recolhida, e o que abre a escolha.
 */
export function SidebarChooseCourse({
  collapsed,
  onChoose,
}: {
  collapsed: boolean
  onChoose: () => void
}) {
  const { t } = useTranslation('mainLayout')
  const icon = (
    <span
      aria-hidden="true"
      className="text-primary border-primary/40 flex size-7 shrink-0 items-center justify-center rounded-md border border-dashed"
    >
      <Compass className="size-4" />
    </span>
  )

  if (collapsed) {
    return (
      <button
        type="button"
        title={t('sidebar.course.choose')}
        aria-label={t('sidebar.course.choose-label')}
        onClick={onChoose}
        className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex cursor-pointer items-center justify-center rounded-md p-0.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        {icon}
      </button>
    )
  }

  return (
    <button
      type="button"
      aria-label={t('sidebar.course.choose-label')}
      onClick={onChoose}
      className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex w-full cursor-pointer items-center gap-2 rounded-md p-1 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      {icon}
      <span className="truncate text-sm font-medium">{t('sidebar.course.choose')}</span>
    </button>
  )
}
