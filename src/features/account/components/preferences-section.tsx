// React
import { useId, useState } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Toast
import { toast } from 'sonner'

// Icons
import { SlidersHorizontal } from 'lucide-react'

// Hooks
import { usePreferences, useSavePreferences } from '../hooks/use-account'

// Components
import { SectionCard } from '#/shared/components/section-card'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Label } from '#/shared/components/ui/label'
import { AccountSectionError, AccountSectionSkeleton } from './account-section-state'

// Lib
import { parseBoundedInt } from '../lib/account.lib'

// Constants
import {
  DAILY_GOAL_LIMITS,
  DEFAULT_STUDENT_PREFERENCES,
  FLASHCARDS_PER_DAY_LIMITS,
} from '#/shared/constants/student-preferences.constant'

// Types
import type { StudentPreferences } from '#/shared/schemas/student-preferences.schema'

type NumberFieldProps = {
  label: string
  hint: string
  invalid: string
  value: string
  onChange: (value: string) => void
  limits: { min: number; max: number }
}

/** Um campo de número inteiro com os limites e o aviso de valor inválido. */
function NumberField({ label, hint, invalid, value, onChange, limits }: NumberFieldProps) {
  const id = useId()
  const isInvalid = parseBoundedInt(value, limits) === null
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={limits.min}
        max={limits.max}
        step={1}
        className="w-32"
        value={value}
        aria-invalid={isInvalid}
        aria-describedby={`${id}-hint`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p
        id={`${id}-hint`}
        className={isInvalid ? 'text-destructive text-xs' : 'text-muted-foreground text-xs'}
      >
        {isInvalid ? invalid : hint}
      </p>
    </div>
  )
}

/** O formulário, montado com as preferências carregadas. */
function PreferencesForm({ saved }: { saved: StudentPreferences }) {
  const { t } = useTranslation('account')
  const save = useSavePreferences()
  const [goal, setGoal] = useState(String(saved.dailyGoal))
  const [cards, setCards] = useState(String(saved.flashcardsPerDay))
  const dailyGoal = parseBoundedInt(goal, DAILY_GOAL_LIMITS)
  const flashcardsPerDay = parseBoundedInt(cards, FLASHCARDS_PER_DAY_LIMITS)
  const changed = dailyGoal !== saved.dailyGoal || flashcardsPerDay !== saved.flashcardsPerDay
  const canSave = dailyGoal !== null && flashcardsPerDay !== null && changed && !save.isPending

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSave || dailyGoal === null || flashcardsPerDay === null) return
        save.mutate(
          { dailyGoal, flashcardsPerDay },
          { onSuccess: () => toast.success(t('preferences.saved')) },
        )
      }}
    >
      <div className="flex flex-wrap gap-6">
        <NumberField
          label={t('preferences.daily-goal')}
          hint={t('preferences.daily-goal-hint', DAILY_GOAL_LIMITS)}
          invalid={t('preferences.invalid', DAILY_GOAL_LIMITS)}
          value={goal}
          onChange={setGoal}
          limits={DAILY_GOAL_LIMITS}
        />
        <NumberField
          label={t('preferences.flashcards')}
          hint={t('preferences.flashcards-hint', FLASHCARDS_PER_DAY_LIMITS)}
          invalid={t('preferences.invalid', FLASHCARDS_PER_DAY_LIMITS)}
          value={cards}
          onChange={setCards}
          limits={FLASHCARDS_PER_DAY_LIMITS}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={!canSave}>
          {t('preferences.save')}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setGoal(String(DEFAULT_STUDENT_PREFERENCES.dailyGoal))
            setCards(String(DEFAULT_STUDENT_PREFERENCES.flashcardsPerDay))
          }}
        >
          {t('preferences.reset')}
        </Button>
      </div>
    </form>
  )
}

/** Preferências de estudo (regras de conta e privacidade, §4). */
export function PreferencesSection() {
  const { t } = useTranslation('account')
  const preferences = usePreferences()

  return (
    <SectionCard
      icon={SlidersHorizontal}
      title={t('preferences.title')}
      description={t('preferences.description')}
    >
      {preferences.isError && !preferences.data ? (
        <AccountSectionError onRetry={() => void preferences.refetch()} />
      ) : !preferences.data ? (
        <AccountSectionSkeleton />
      ) : (
        <PreferencesForm
          key={`${preferences.data.dailyGoal}-${preferences.data.flashcardsPerDay}`}
          saved={preferences.data}
        />
      )}
    </SectionCard>
  )
}
