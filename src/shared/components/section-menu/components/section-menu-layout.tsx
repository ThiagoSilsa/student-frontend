// Components
import { SectionMenu } from './section-menu'
import { SectionMenuSelect } from './section-menu-select'

// Hooks
import { useFitToViewport } from '../hooks/use-fit-to-viewport'

// Lib
import { findActiveSection } from '../lib/section-menu.lib'
import { pageLayoutBottomGap } from '../lib/page-layout-gap.lib'
import { cn } from '#/shared/lib/utils'

// Shared components
import { Button } from '#/shared/components/ui/button'

// Types
import type { SectionMenuItem, SectionMenuLayoutProps } from '../types/section-menu.types'

/**
 * O corpo de uma tela com menu de seções: o menu à esquerda, e à direita a
 * trilha "Grupo / Item" e o conteúdo do item aberto. Em tela estreita o menu
 * vira um seletor acima do conteúdo. Fica dentro do `PageLayout`, abaixo do
 * `Header`.
 *
 * Na área de trabalho o menu fica fixo ao rolar a página, descontada a Faixa
 * global (`--app-content-offset`), e não passa do que sobra da tela abaixo dele
 * (`useFitToViewport`): um menu longo rola por dentro, e o último item se
 * alcança com uma rolagem só, sem rolar a página antes.
 *
 * A `menuAction` fica no fim do menu e, no celular, vira um botão só com o
 * ícone ao lado do seletor.
 */
export function SectionMenuLayout<TItem extends SectionMenuItem>({
  children,
  trailAction,
  menuAction,
  ...menuProps
}: SectionMenuLayoutProps<TItem>) {
  const { group, item } = findActiveSection(menuProps.groups, menuProps.activeKey)
  const menuRef = useFitToViewport<HTMLDivElement>(pageLayoutBottomGap)

  return (
    <>
      <div className="flex items-center gap-2 lg:hidden">
        <SectionMenuSelect className="min-w-0 flex-1" {...menuProps} />
        {menuAction && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0"
            aria-label={menuAction.accessibleLabel ?? menuAction.label}
            title={menuAction.accessibleLabel ?? menuAction.label}
            aria-haspopup={menuAction.opensDialog ? 'dialog' : undefined}
            onClick={menuAction.onClick}
          >
            <menuAction.icon aria-hidden />
          </Button>
        )}
      </div>

      <div className="flex items-start gap-8">
        {/* A altura máxima vai no invólucro, medida a cada rolagem; o menu
            encolhe até ela e rola só a lista. */}
        <div
          ref={menuRef}
          className="sticky top-[calc(var(--app-content-offset,0px)+1.5rem)] hidden shrink-0 flex-col lg:flex"
        >
          <SectionMenu className="min-h-0 shrink" action={menuAction} {...menuProps} />
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          {/* No celular o seletor já diz onde se está, e só a ação fica. Com
              `null`, a linha guarda a altura da ação só na área de trabalho,
              onde a trilha aparece. */}
          {trailAction !== undefined ? (
            <div
              className={cn(
                'min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-2',
                trailAction ? 'flex' : 'hidden lg:flex',
              )}
            >
              {group && item && <SectionMenuTrail group={group.label} item={item.label} />}
              {trailAction ? <div className="ml-auto">{trailAction}</div> : null}
            </div>
          ) : (
            group && item && <SectionMenuTrail group={group.label} item={item.label} />
          )}
          {children}
        </div>
      </div>
    </>
  )
}

/** A trilha "Grupo / Item", só na área de trabalho. */
function SectionMenuTrail({ group, item }: { group: string; item: string }) {
  return (
    <p className="text-muted-foreground hidden text-sm lg:block">
      {group} <span aria-hidden>/</span> <span className="text-foreground">{item}</span>
    </p>
  )
}
