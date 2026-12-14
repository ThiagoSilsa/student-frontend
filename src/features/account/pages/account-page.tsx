// React
import { useMemo } from 'react'

// i18n
import { useTranslation } from 'react-i18next'

// Icons
import {
  BookOpen,
  CreditCard,
  FileText,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'

// Hooks
import { useAccountSearch } from '../hooks/use-account-search'

// Components
import { Header } from '#/shared/components/header'
import { PageLayout } from '#/shared/components/page-layout'
import { SectionMenuLayout } from '#/shared/components/section-menu'
import { CoursesSection } from '../components/courses-section'
import { PreferencesSection } from '../components/preferences-section'
import { PrivacySection } from '../components/privacy-section'
import { ProfileSection } from '../components/profile-section'
import { SubscriptionSection } from '../components/subscription-section'
import { TermsSection } from '../components/terms-section'

// Types
import type { ElementType } from 'react'
import type { SectionMenuGroup, SectionMenuItem } from '#/shared/components/section-menu'
import type { AccountSection } from '../types/account.types'

type AccountMenuItem = SectionMenuItem & { key: AccountSection }

/** Os grupos do menu (regras de conta e privacidade, §2.1). */
const MENU: { key: string; items: { key: AccountSection; icon: ElementType }[] }[] = [
  {
    key: 'group-account',
    items: [
      { key: 'profile', icon: UserRound },
      { key: 'preferences', icon: SlidersHorizontal },
      { key: 'courses', icon: BookOpen },
    ],
  },
  {
    key: 'group-plan',
    items: [
      { key: 'subscription', icon: CreditCard },
      { key: 'privacy', icon: ShieldCheck },
      { key: 'terms', icon: FileText },
    ],
  },
]

/** O conteúdo de cada seção. */
const SECTIONS: Record<AccountSection, () => React.ReactNode> = {
  profile: () => <ProfileSection />,
  preferences: () => <PreferencesSection />,
  courses: () => <CoursesSection />,
  subscription: () => <SubscriptionSection />,
  privacy: () => <PrivacySection />,
  terms: () => <TermsSection />,
}

/**
 * Minha conta (regras de conta e privacidade): perfil, preferências, cursos,
 * assinatura simulada, privacidade e termos, com a seção no endereço (§2.1).
 */
export function AccountPage() {
  const { t } = useTranslation('account')
  const { section, setSection } = useAccountSearch()

  const groups = useMemo<SectionMenuGroup<AccountMenuItem>[]>(
    () =>
      MENU.map((group) => ({
        key: group.key,
        label: t(`menu.${group.key}`),
        items: group.items.map((item) => ({
          key: item.key,
          icon: item.icon,
          label: t(`menu.${item.key}`),
        })),
      })),
    [t],
  )

  return (
    <PageLayout>
      <Header title={t('title')} subtitle={t('subtitle')} />
      <SectionMenuLayout
        groups={groups}
        activeKey={section}
        onSelect={(item) => setSection(item.key)}
        searchable={false}
        labels={{ navigation: t('menu.navigation'), select: t('menu.select') }}
      >
        {SECTIONS[section]()}
      </SectionMenuLayout>
    </PageLayout>
  )
}
