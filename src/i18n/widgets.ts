// i18n
import mainLayoutPt from '#/widgets/main-layout/i18n/pt.json'
import mainLayoutEn from '#/widgets/main-layout/i18n/en.json'
import backofficeLayoutPt from '#/widgets/backoffice-layout/i18n/pt.json'
import backofficeLayoutEn from '#/widgets/backoffice-layout/i18n/en.json'
import studyToolsPt from '#/widgets/study-tools/i18n/pt.json'
import studyToolsEn from '#/widgets/study-tools/i18n/en.json'

/*
  O registro das traduções dos widgets (`src/widgets/*`). Fica fora do
  `index.ts`, que registra as features. Widget novo com i18n entra aqui, nos
  dois idiomas; o `index.ts` espalha os dois objetos nos recursos e a lista dos
  nomes no `ns`.
*/

/** Os namespaces dos widgets em português. */
export const widgetsPt = {
  mainLayout: mainLayoutPt,
  backofficeLayout: backofficeLayoutPt,
  studyTools: studyToolsPt,
}

/** Os namespaces dos widgets em inglês, com as mesmas chaves. */
export const widgetsEn = {
  mainLayout: mainLayoutEn,
  backofficeLayout: backofficeLayoutEn,
  studyTools: studyToolsEn,
} satisfies Record<keyof typeof widgetsPt, unknown>

/** Os nomes dos namespaces dos widgets, para a lista `ns` do `init`. */
export const widgetNamespaces = Object.keys(widgetsPt)
