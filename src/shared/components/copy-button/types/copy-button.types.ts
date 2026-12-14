// Types
import type { ComponentProps } from 'react'
import type { Button } from '#/shared/components/ui/button'

export type CopyButtonProps = {
  /** O texto que vai para a área de transferência. */
  value: string
  /** Nome do botão para o leitor de tela e a dica, ex.: "Copiar link". */
  label: string
  /** Desliga o botão, ex.: enquanto não há o que copiar. */
  disabled?: boolean
  /** Variante visual do botão. */
  variant?: ComponentProps<typeof Button>['variant']
  /** Tamanho do botão; só os tamanhos de ícone. */
  size?: 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'
  /** Classes extras para posicionar o botão. */
  className?: string
}

/** O que o `useCopyFeedback` devolve ao botão. */
export type CopyFeedback = {
  /** O texto de agora foi copiado há menos de 2 s: o botão mostra o ✓. */
  copied: boolean
  /** Copia o texto e avisa com toast, de sucesso ou de falha. */
  copy: () => Promise<void>
}

/** A última cópia feita por um botão de copiar. */
export type LastCopy = {
  /** O botão que copiou (o `useId` dele). */
  owner: string
  /** O texto copiado. */
  value: string
}
