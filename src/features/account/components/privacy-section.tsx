// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Toast
import { toast } from 'sonner'

// Icons
import { Download, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react'

// Providers
import { useAuth } from '#/app/providers/auth-provider'

// Hooks
import { useDeleteAccount, useExportData, useResetDemo } from '../hooks/use-account'

// Mocks
import { isMockSession } from '#/shared/mocks'

// Components
import { ConfirmDialog } from '#/shared/components/confirm-dialog'
import { SectionCard } from '#/shared/components/section-card'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'

// Lib
import { dataExportFileName, isDeleteConfirmed } from '../lib/account.lib'
import { downloadJson } from '../lib/download-json.lib'

// Constants
import { DELETE_ACCOUNT_CONFIRMATION } from '../constants/account.constants'

/** Um bloco da seção: título, texto e a ação. */
function PrivacyBlock({
  title,
  text,
  children,
}: {
  title: string
  text: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 border-t pt-5 first:border-t-0 first:pt-0">
      <div className="space-y-1">
        <h4 className="font-semibold">{title}</h4>
        <p className="text-muted-foreground text-sm">{text}</p>
      </div>
      <div>{children}</div>
    </div>
  )
}

/** Baixar meus dados (§7.1). */
function ExportBlock() {
  const { t } = useTranslation('account')
  const exportData = useExportData()
  return (
    <PrivacyBlock title={t('privacy.export-title')} text={t('privacy.export-text')}>
      <Button
        variant="outline"
        disabled={exportData.isPending}
        onClick={() =>
          exportData.mutate(undefined, {
            onSuccess: (data) => {
              downloadJson(data, dataExportFileName(data.exportedAt))
              toast.success(t('privacy.exported'))
            },
          })
        }
      >
        <Download aria-hidden="true" />
        {t('privacy.export')}
      </Button>
    </PrivacyBlock>
  )
}

/** Excluir conta, com a palavra de confirmação (§7.2 e §7.3). */
function DeleteBlock({ isDemo }: { isDemo: boolean }) {
  const { t } = useTranslation('account')
  const { logout } = useAuth()
  const remove = useDeleteAccount()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const inputId = useId()
  const word = DELETE_ACCOUNT_CONFIRMATION

  const close = () => {
    setOpen(false)
    setTyped('')
  }

  return (
    <PrivacyBlock title={t('privacy.delete-title')} text={t('privacy.delete-text')}>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        <Trash2 aria-hidden="true" />
        {t('privacy.delete')}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => {
          if (!next && !remove.isPending) close()
        }}
        title={t('privacy.delete-confirm-title')}
        description={
          <>
            {isDemo && <span className="mb-2 block">{t('privacy.delete-confirm-demo')}</span>}
            <span className="block">{t('privacy.delete-confirm-text', { word })}</span>
          </>
        }
        bannerDescription
        body={
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={inputId}>{t('privacy.delete-confirm-label', { word })}</Label>
            <Input
              id={inputId}
              value={typed}
              autoComplete="off"
              onChange={(event) => setTyped(event.target.value)}
            />
          </div>
        }
        confirmLabel={t('privacy.delete-confirm')}
        cancelLabel={t('privacy.delete-cancel')}
        variant="destructive"
        confirmDisabled={!isDeleteConfirmed(typed)}
        isLoading={remove.isPending}
        keepOpenOnConfirm
        onConfirm={() => {
          if (!isDeleteConfirmed(typed)) return
          remove.mutate(undefined, {
            onSuccess: () => {
              toast.success(isDemo ? t('privacy.deleted-demo') : t('privacy.deleted'))
              close()
              logout()
            },
          })
        }}
      />
    </PrivacyBlock>
  )
}

/** Restaurar a demonstração (§7.4), só numa sessão demo. */
function DemoResetBlock() {
  const { t } = useTranslation('account')
  const reset = useResetDemo()
  const [open, setOpen] = useState(false)
  return (
    <PrivacyBlock title={t('privacy.demo-title')} text={t('privacy.demo-text')}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <RotateCcw aria-hidden="true" />
        {t('privacy.demo-reset')}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={(next) => {
          if (!next && !reset.isPending) setOpen(false)
        }}
        title={t('privacy.demo-confirm-title')}
        description={t('privacy.demo-confirm-text')}
        confirmLabel={t('privacy.demo-confirm')}
        cancelLabel={t('privacy.demo-cancel')}
        isLoading={reset.isPending}
        keepOpenOnConfirm
        onConfirm={() =>
          reset.mutate(undefined, {
            onSuccess: () => {
              toast.success(t('privacy.demo-restored'))
              setOpen(false)
            },
          })
        }
      />
    </PrivacyBlock>
  )
}

/** Privacidade e dados (regras de conta e privacidade, §7). */
export function PrivacySection() {
  const { t } = useTranslation('account')
  const isDemo = isMockSession()

  return (
    <SectionCard
      icon={ShieldCheck}
      title={t('privacy.title')}
      description={t('privacy.description')}
    >
      <div className="flex flex-col gap-5">
        <ExportBlock />
        {isDemo && <DemoResetBlock />}
        <DeleteBlock isDemo={isDemo} />
      </div>
    </SectionCard>
  )
}
