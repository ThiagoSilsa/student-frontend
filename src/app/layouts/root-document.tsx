// Router
import { HeadContent, Scripts } from '@tanstack/react-router'

// Providers
import AppThemeProvider from '#/app/providers/theme-provider'
import { AuthProvider } from '#/app/providers/auth-provider'
import { LanguageProvider } from '#/app/providers/language-provider'

// Mocks de domínio (registro no router de mocks — sessão demo)
import { registerDomainMocks } from '#/app/mocks'

// Toaster
import { Toaster } from '#/shared/components/ui/sonner'
import { TooltipProvider } from '#/shared/components/ui/tooltip'

// Interfaces
interface RootDocumentProps {
  children: React.ReactNode
}

// Registra os mocks de domínio antes do primeiro request (ADR 0001, decisão 3).
registerDomainMocks()

export function RootDocument({ children }: RootDocumentProps) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <AppThemeProvider>
          <AuthProvider>
            {/* Fora da área privada, porque o seletor de idioma também
                aparece no login. */}
            <LanguageProvider>
              <TooltipProvider>{children}</TooltipProvider>
              <Toaster />
            </LanguageProvider>
          </AuthProvider>
        </AppThemeProvider>
        <Scripts />
      </body>
    </html>
  )
}
