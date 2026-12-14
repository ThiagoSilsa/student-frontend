import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Toaster as Sonner } from 'sonner'
import type { ToasterProps } from 'sonner'

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme()

  return (
    <Sonner
      position="top-center"
      richColors={true}
      theme={theme as ToasterProps['theme']}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius)',
        } as React.CSSProperties
      }
      toastOptions={{
        /*
          O sonner pinta o botão de ação com a cor do texto do aviso normal, que
          aqui é a do popover: preto no tema claro e branco no escuro, em cima
          de avisos coloridos (`richColors`). Ele passa a seguir a cor do aviso
          em que está. Inline porque a folha do sonner, fora das camadas do
          Tailwind, ganharia de uma classe.
        */
        actionButtonStyle: {
          background: 'transparent',
          color: 'inherit',
          border: '1px solid color-mix(in oklab, currentColor 45%, transparent)',
        },
        // A ação que age uma vez só (o Desfazer) desabilita o botão no clique; a folha do sonner não o apaga.
        classNames: { actionButton: 'disabled:cursor-not-allowed disabled:opacity-50' },
      }}
      {...props}
    />
  )
}

export { Toaster }
