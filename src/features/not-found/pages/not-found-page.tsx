// Router
import { Link } from '@tanstack/react-router'

// Icons
import { AlertTriangle, ArrowLeft } from 'lucide-react'

// i18n
import { useTranslation } from 'react-i18next'

// Components
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/shared/components'

// Provider
import { useAuth } from '#/app/providers/auth-provider'

// Lib
import { homePathFor } from '#/shared/lib/auth-access'

/**
 * Página 404 — rota não encontrada. O botão volta para a área do papel de quem
 * tem sessão, ou para o login de quem não tem.
 */
export function NotFoundPage() {
  const { t } = useTranslation('notFound')

  const { user, isAuthenticated } = useAuth()
  const backTo = isAuthenticated ? homePathFor(user) : '/'

  return (
    <main className="bg-popover-foreground dark:bg-background relative min-h-dvh overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(99,102,241,0.16),transparent_32%)]" />
      <div className="absolute inset-0" />

      <div className="relative flex min-h-dvh items-center justify-center px-4 py-12">
        <Card className="border-border/60 bg-background/90 w-full max-w-lg shadow-xl backdrop-blur">
          <CardHeader className="space-y-4 text-center">
            <div className="bg-destructive/10 text-destructive mx-auto flex size-14 items-center justify-center rounded-full">
              <AlertTriangle className="size-7" aria-hidden="true" />
            </div>
            <p className="text-6xl">404</p>
            <div className="space-y-2">
              <CardTitle className="text-3xl">{t('title')}</CardTitle>
              <CardDescription className="text-base">{t('description')}</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="flex justify-center pb-6">
            <Button asChild>
              <Link to={backTo}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                {t('goBackButton')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
