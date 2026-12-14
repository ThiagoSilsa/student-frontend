// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Toast
import { toast } from 'sonner'

// Icons
import { UserRound } from 'lucide-react'

// Providers
import { useStudentCourse } from '#/app/providers/student-course-provider'

// Hooks
import { useUpdateProfile } from '../hooks/use-account'

// Components
import { SectionCard } from '#/shared/components/section-card'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'
import { AccountSectionSkeleton } from './account-section-state'

// Lib
import { canSaveName } from '../lib/account.lib'

// Constants
import { PROFILE_NAME_LIMITS } from '../constants/account.constants'

/** O formulário do nome, montado quando o aluno já carregou. */
function ProfileForm({ name, email }: { name: string; email: string }) {
  const { t } = useTranslation('account')
  const update = useUpdateProfile()
  const [draft, setDraft] = useState(name)
  const nameId = useId()
  const emailId = useId()
  const canSave = canSaveName(draft, name) && !update.isPending

  return (
    <form
      className="flex max-w-md flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSave) return
        update.mutate(draft.trim(), {
          onSuccess: (me) => {
            setDraft(me.name)
            toast.success(t('profile.saved'))
          },
        })
      }}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={nameId}>{t('profile.name')}</Label>
        <Input
          id={nameId}
          value={draft}
          maxLength={PROFILE_NAME_LIMITS.max + 10}
          autoComplete="name"
          aria-describedby={`${nameId}-hint`}
          onChange={(event) => setDraft(event.target.value)}
        />
        <p id={`${nameId}-hint`} className="text-muted-foreground text-xs">
          {t('profile.name-hint')}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={emailId}>{t('profile.email')}</Label>
        <Input id={emailId} value={email} readOnly aria-describedby={`${emailId}-hint`} />
        <p id={`${emailId}-hint`} className="text-muted-foreground text-xs">
          {t('profile.email-hint')}
        </p>
      </div>
      <div>
        <Button type="submit" disabled={!canSave}>
          {t('profile.save')}
        </Button>
      </div>
    </form>
  )
}

/** Perfil (regras de conta e privacidade, §3). */
export function ProfileSection() {
  const { t } = useTranslation('account')
  const { me } = useStudentCourse()

  return (
    <SectionCard icon={UserRound} title={t('profile.title')} description={t('profile.description')}>
      {me ? (
        <ProfileForm key={me.name} name={me.name} email={me.email} />
      ) : (
        <AccountSectionSkeleton />
      )}
    </SectionCard>
  )
}
