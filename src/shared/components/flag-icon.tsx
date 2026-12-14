// Types
import type { AppLanguage } from '#/shared/lib/resolve-language.lib'

type FlagIconProps = {
  language: AppLanguage
  className?: string
}

/** Proporção 3:2, que é a das duas bandeiras desenhadas aqui. */
const VIEW_BOX = '0 0 30 20'

/**
 * Bandeira do idioma, em desenho e não em emoji.
 *
 * Emoji de bandeira **não renderiza no Windows**: Chrome e Edge mostram as duas
 * letras do país no lugar. Como o propósito é reconhecer o idioma de relance, e
 * boa parte de quem usa o CRM está no Windows, o emoji entregaria exatamente
 * nada onde mais importa.
 *
 * São desenhos simplificados — o suficiente para identificar, sem o peso de uma
 * biblioteca de bandeiras que traria duzentas para usar duas.
 *
 * @param language Idioma cuja bandeira será desenhada.
 * @param className Classes de tamanho e borda.
 */
export function FlagIcon({ language, className }: FlagIconProps) {
  return (
    <svg
      viewBox={VIEW_BOX}
      className={className}
      // Decorativa: quem nomeia a opção é o texto ao lado.
      aria-hidden="true"
      focusable="false"
    >
      {language === 'pt' ? <BrazilFlag /> : <UnitedStatesFlag />}
    </svg>
  )
}

/** Bandeira do Brasil: campo verde, losango amarelo, círculo azul. */
function BrazilFlag() {
  return (
    <>
      <rect width="30" height="20" fill="#009b3a" />
      <path d="M15 2.6 27.4 10 15 17.4 2.6 10Z" fill="#fedf00" />
      <circle cx="15" cy="10" r="4.4" fill="#002776" />
      <path
        d="M10.9 8.3a9.6 9.6 0 0 1 8.2 3.1 4.4 4.4 0 0 1-.5 1.3 8.4 8.4 0 0 0-7.9-3.1Z"
        fill="#fff"
      />
    </>
  )
}

/** Bandeira dos Estados Unidos: sete faixas vermelhas e o cantão azul. */
function UnitedStatesFlag() {
  return (
    <>
      <rect width="30" height="20" fill="#fff" />
      {[0, 1, 2, 3, 4, 5, 6].map((stripe) => (
        <rect key={stripe} y={(stripe * 20) / 6.5} width="30" height={20 / 13} fill="#b22234" />
      ))}
      <rect width="13" height={(20 / 13) * 7} fill="#3c3b6e" />
    </>
  )
}
