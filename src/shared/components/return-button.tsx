// Icons
import { IoIosReturnLeft } from 'react-icons/io'

// i18n
import { useTranslation } from 'react-i18next'

// Router
import { useNavigate } from '@tanstack/react-router'

// Components
import { Button } from './ui/button'

interface ReturnButtonProps {
  path?: string
  /** Search do destino. Sem ele, o destino abre sem filtro e na aba padrão. */
  search?: Record<string, unknown>
}

export function ReturnButton({ path, search }: ReturnButtonProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          if (path) {
            navigate({ to: path, search })
          } else {
            window.history.back()
          }
        }}
        title={t('detail.back')}
      >
        <IoIosReturnLeft />
        <p>{t('detail.back')}</p>
      </Button>
    </div>
  )
}
