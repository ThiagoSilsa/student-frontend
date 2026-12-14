import 'i18next'

/*
  Mantém a tipagem do `t()` como era no i18next 26. As chaves aqui não são
  tipadas pelos recursos, então a checagem estrita de interpolação do 27 não
  confere variável nenhuma: só recusa o `t(key, options?)` que o app inteiro
  usa e o `TFunction` passado onde se espera `(key, options?) => string`.

  `returnEmptyString` acompanha a opção de mesmo nome no `init()`.
*/
declare module 'i18next' {
  interface CustomTypeOptions {
    strictInterpolationChecks: false
    returnEmptyString: true
  }
}
