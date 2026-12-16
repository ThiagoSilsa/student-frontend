// React
import { useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import { Plus } from 'lucide-react'

// Hooks
import { useNotebookActions } from '../hooks/use-notebook-actions'
import { useNotebooks } from '../hooks/use-notebooks'
import { useNotebooksSearch } from '../hooks/use-notebooks-search'

// Lib
import { splitNotebooksByTab } from '../lib/notebook-tabs.lib'

// Components
import { ConfirmDialog } from '#/shared/components/confirm-dialog'
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { Button } from '#/shared/components/ui/button'
import { Skeleton } from '#/shared/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/shared/components/ui/tabs'
import { CreateNotebookDialog } from '../components/create-notebook-dialog'
import { CurrentWeekNotice } from '../components/current-week-notice'
import { NotebookCard } from '../components/notebook-card'
import { NotebooksEmptyTab } from '../components/notebooks-empty-tab'
import { RenameNotebookDialog } from '../components/rename-notebook-dialog'

// Constants
import { NOTEBOOK_TABS } from '../constants/notebooks.constants'

// Types
import type { NotebookView } from '#/shared/types/notebook.types'
import type { NotebookTab } from '../types/notebooks.types'

/**
 * Cadernos (regras de Cadernos, §6): as abas dos cadernos do aluno, dos de
 * erros da semana e dos resolvidos, com criar, renomear, reiniciar e apagar.
 */
export function NotebooksPage() {
  const { t } = useTranslation('notebooks')
  const { tab, setTab } = useNotebooksSearch()
  const notebooks = useNotebooks()
  const { remove, reset } = useNotebookActions()
  const [creating, setCreating] = useState(false)
  const [renaming, setRenaming] = useState<NotebookView | null>(null)
  const [resetting, setResetting] = useState<NotebookView | null>(null)
  const [deleting, setDeleting] = useState<NotebookView | null>(null)

  const byTab = notebooks.data ? splitNotebooksByTab(notebooks.data.data) : null
  const cardActions = { onRename: setRenaming, onReset: setResetting, onDelete: setDeleting }

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={t('subtitle')}>
        <Button type="button" onClick={() => setCreating(true)}>
          <Plus aria-hidden="true" className="size-4" />
          {t('create.open')}
        </Button>
      </Header>

      <Tabs value={tab} onValueChange={(value) => setTab(value as NotebookTab)}>
        <TabsList>
          {NOTEBOOK_TABS.map((item) => (
            <TabsTrigger key={item} value={item}>
              {t(`tabs.${item}`)}
              {byTab && (
                <span className="text-muted-foreground ml-1 tabular-nums">
                  {byTab[item].length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {NOTEBOOK_TABS.map((item) => (
          <TabsContent key={item} value={item} className="flex flex-col gap-4 pt-2">
            {item === 'weekly' && notebooks.data && (
              <CurrentWeekNotice
                weekStart={notebooks.data.currentWeek.weekStart}
                wrongQuestions={notebooks.data.currentWeek.wrongQuestions}
              />
            )}
            {notebooks.isError ? (
              <div role="alert" className="flex flex-col items-center gap-3 py-14 text-center">
                <p className="font-medium">{t('error.title')}</p>
                <Button variant="outline" onClick={() => void notebooks.refetch()}>
                  {t('error.retry')}
                </Button>
              </div>
            ) : !byTab ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((index) => (
                  <Skeleton key={index} className="h-48 rounded-xl" />
                ))}
              </div>
            ) : byTab[item].length === 0 ? (
              <NotebooksEmptyTab tab={item} />
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {byTab[item].map((notebook) => (
                  <li key={notebook.id} className="flex flex-col [&>*]:flex-1">
                    <NotebookCard notebook={notebook} {...cardActions} />
                  </li>
                ))}
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>

      <CreateNotebookDialog open={creating} onOpenChange={setCreating} />
      <RenameNotebookDialog
        key={renaming?.id ?? 'none'}
        notebook={renaming}
        onClose={() => setRenaming(null)}
      />
      <ConfirmDialog
        open={resetting !== null}
        onOpenChange={(open) => !open && setResetting(null)}
        title={t('reset.title')}
        description={t('reset.description')}
        confirmLabel={t('reset.confirm')}
        cancelLabel={t('reset.cancel')}
        variant="default"
        isLoading={reset.isPending}
        onConfirm={() => {
          if (resetting) reset.mutate(resetting.id)
        }}
      />
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t('delete.title')}
        description={t('delete.description', { name: deleting?.name ?? '' })}
        confirmLabel={t('delete.confirm')}
        cancelLabel={t('delete.cancel')}
        isLoading={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id)
        }}
      />
    </PageLayout>
  )
}
