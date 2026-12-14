// React
import { memo, useCallback } from 'react'

// Router
import { useNavigate } from '@tanstack/react-router'

// i18n
import { useTranslation } from 'react-i18next'

// Types
import type { SidebarHeaderProps } from '../types/sidebar.type'

// Components
import { Logo, SidebarHeader } from '#/shared/components'

/**
 * Cabeçalho da barra: a marca e o rótulo do produto. O backoffice usa o mesmo
 * cabeçalho com o próprio rótulo e o próprio destino do clique.
 *
 * Abaixo da marca, onde o CRM tem o seletor de empresa, a área do aluno
 * recebe o seletor de curso (regras de cursos e recorte, §5.6). Ele chega
 * pronto em `selector`, porque o cabeçalho é o mesmo do backoffice, que não
 * tem curso.
 *
 * Memoizada.
 */
export function SidebarHeaderComponent({
  product,
  homePath = '/home',
  selector,
}: SidebarHeaderProps) {
  const navigate = useNavigate()
  const { t } = useTranslation('common')

  const handleLogoClick = useCallback(() => {
    navigate({ to: homePath })
  }, [navigate, homePath])

  return (
    <SidebarHeader className="border-sidebar-border border-b">
      <div className="flex flex-col gap-3 p-2">
        <div
          className="flex cursor-pointer items-center gap-2"
          onClick={handleLogoClick}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleLogoClick()
            }
          }}
        >
          <img src="/logo.png" alt={t('app.logo-alt')} className="h-8 w-8 shrink-0 rounded-full" />
          <div
            data-slot="sidebar-header-text"
            className="flex flex-col overflow-hidden transition-all duration-200 group-data-[collapsible=icon]:invisible group-data-[collapsible=icon]:w-0 group-data-[collapsible=icon]:opacity-0"
          >
            <Logo size="sm" className="text-ellipsis" />
            <span className="text-sidebar-accent-foreground/60 -mt-1 font-mono text-[10px] font-semibold tracking-widest">
              {product ?? t('app.product')}
            </span>
          </div>
        </div>

        {/*
          A régua vai de ponta a ponta, como a de baixo do cabeçalho: `-mx-4`
          cancela os dois recuos entre o conteúdo e a borda, e `px-4` os
          devolve ao conteúdo. Recolhida, a barra só tem largura para o selo.
        */}
        {selector ? (
          <div
            data-slot="sidebar-header-course"
            className="border-sidebar-border -mx-4 border-t px-4 pt-3 group-data-[collapsible=icon]:mx-0 group-data-[collapsible=icon]:border-t-0 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:pt-0"
          >
            {selector}
          </div>
        ) : null}
      </div>
    </SidebarHeader>
  )
}

export const SidebarHeaderSection = memo(SidebarHeaderComponent)
