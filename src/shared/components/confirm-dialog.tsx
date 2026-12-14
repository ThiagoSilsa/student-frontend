// Shared components
import type React from 'react'
import { AlertTriangle } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#/shared/components'

// Hooks
import { useStableWhileClosing } from '#/shared/hooks/use-stable-while-closing'

export type ConfirmDialogProps = {
  /** Controla a abertura do dialog. */
  open: boolean
  /** Callback ao alterar o estado de abertura. */
  onOpenChange: (open: boolean) => void
  /** Titulo do dialog de confirmacao. */
  title: string
  /** Descricao explicando a consequencia da acao. */
  description: React.ReactNode
  /**
   * Conteudo extra (ex.: formulario) renderizado FORA do paragrafo de descricao,
   * entre o header e o footer. Necessario para controles interativos, que nao
   * podem ficar dentro de <p> (AlertDialogDescription).
   */
  body?: React.ReactNode
  /** Texto do botao de confirmacao. */
  confirmLabel: string
  /** Texto do botao de cancelamento. */
  cancelLabel: string
  /** Callback disparado ao confirmar. */
  onConfirm: () => void
  /** Variante visual do botao de confirmacao. */
  variant?: 'destructive' | 'default'
  /**
   * Se true, desabilita os botoes durante o processamento, e o Esc e o clique
   * fora não fecham o dialog.
   */
  isLoading?: boolean
  /** Se true, desabilita apenas o botao de confirmar (ex.: form invalido). */
  confirmDisabled?: boolean
  /**
   * Se true, realca a descricao na caixa de aviso destrutiva do sistema —
   * fundo e borda tingidos, icone e texto na cor de perigo. O icone faz o
   * papel de rotulo: a caixa nao escreve titulo nenhum, e por isso o
   * componente segue sem texto proprio para traduzir. A caixa e um `<div>`, e
   * nao o `<p>` da descricao comum, e por isso aceita blocos, como uma lista.
   */
  bannerDescription?: boolean
  /** Se true, fecha o dialog ao clicar fora (no overlay). */
  closeOnOverlayClick?: boolean
  /**
   * Se true, o confirmar não fecha o dialog: quem chama o fecha quando a ação
   * termina, e o `isLoading` aparece enquanto ela está no ar.
   */
  keepOpenOnConfirm?: boolean
}

/**
 * Dialog generico de confirmacao de acao (excluir, desativar, etc.).
 * Exibe titulo, descricao e dois botoes: cancelar e confirmar.
 *
 * @example
 * <ConfirmDialog
 *   open={!!deleteTarget}
 *   onOpenChange={(open) => !open && setDeleteTarget(null)}
 *   title="Excluir unidade"
 *   description="Tem certeza? Essa acao nao pode ser desfeita."
 *   confirmLabel="Sim, excluir"
 *   cancelLabel="Cancelar"
 *   onConfirm={handleConfirmDelete}
 *   variant="destructive"
 * />
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  variant = 'destructive',
  isLoading = false,
  confirmDisabled = false,
  bannerDescription = false,
  closeOnOverlayClick = false,
  keepOpenOnConfirm = false,
}: ConfirmDialogProps) {
  // Mesmo congelamento que o FormDialog aplica: o pai tipicamente zera o alvo
  // (`deleteTarget`, `reviewTarget`, …) no mesmo instante em que fecha, e sem
  // isso o conteúdo esvazia no meio da animação de saída.
  const stableTitle = useStableWhileClosing(title, open)
  const stableDescription = useStableWhileClosing(description, open)
  const stableBody = useStableWhileClosing(body, open)
  const stableConfirmLabel = useStableWhileClosing(confirmLabel, open)
  const stableCancelLabel = useStableWhileClosing(cancelLabel, open)
  const stableVariant = useStableWhileClosing(variant, open)

  // Com a ação no ar, o dialog só fecha quando quem chama o fechar.
  const handleOpenChange = (next: boolean) => {
    if (!next && isLoading) return
    onOpenChange(next)
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onOverlayClick={closeOnOverlayClick ? () => handleOpenChange(false) : undefined}
      >
        <AlertDialogHeader className="flex flex-col items-start gap-2">
          <AlertDialogTitle>{stableTitle}</AlertDialogTitle>
          {bannerDescription ? (
            <AlertDialogDescription
              asChild
              className="text-destructive border-destructive/50 bg-destructive/5 flex items-start gap-2 rounded-md border p-3 text-left"
            >
              <div>
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>{stableDescription}</div>
              </div>
            </AlertDialogDescription>
          ) : (
            <AlertDialogDescription className="text-left">
              {stableDescription}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        {stableBody ? <div className="min-w-0 text-left">{stableBody}</div> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>{stableCancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            variant={stableVariant}
            onClick={(event) => {
              // O `Action` do Radix fecha o dialog no clique, a menos que o evento seja cancelado.
              if (keepOpenOnConfirm) event.preventDefault()
              onConfirm()
            }}
            disabled={isLoading || confirmDisabled}
          >
            {stableConfirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
