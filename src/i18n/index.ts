import i18n from 'i18next'

// i18n
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

// Lib
import { DEFAULT_LANGUAGE, LANGUAGE_OVERRIDE_KEY } from '#/shared/lib/resolve-language.lib'

// Widgets
import { widgetNamespaces, widgetsEn, widgetsPt } from './widgets'

// Features
import loginPt from '#/features/login/i18n/pt.json'
import loginEn from '#/features/login/i18n/en.json'
import coursesPt from '#/features/courses/i18n/pt.json'
import coursesEn from '#/features/courses/i18n/en.json'
import homePt from '#/features/home/i18n/pt.json'
import homeEn from '#/features/home/i18n/en.json'
import questionsPt from '#/features/questions/i18n/pt.json'
import questionsEn from '#/features/questions/i18n/en.json'
import notebooksPt from '#/features/notebooks/i18n/pt.json'
import notebooksEn from '#/features/notebooks/i18n/en.json'
import mockExamsPt from '#/features/mock-exams/i18n/pt.json'
import mockExamsEn from '#/features/mock-exams/i18n/en.json'
import learnPt from '#/features/learn/i18n/pt.json'
import learnEn from '#/features/learn/i18n/en.json'
import flashcardsPt from '#/features/flashcards/i18n/pt.json'
import flashcardsEn from '#/features/flashcards/i18n/en.json'
import quizPt from '#/features/quiz/i18n/pt.json'
import quizEn from '#/features/quiz/i18n/en.json'
import performancePt from '#/features/performance/i18n/pt.json'
import performanceEn from '#/features/performance/i18n/en.json'
import rankingPt from '#/features/ranking/i18n/pt.json'
import rankingEn from '#/features/ranking/i18n/en.json'
import accountPt from '#/features/account/i18n/pt.json'
import accountEn from '#/features/account/i18n/en.json'
import pomodoroPt from '#/features/pomodoro/i18n/pt.json'
import pomodoroEn from '#/features/pomodoro/i18n/en.json'
import notFoundPt from '#/features/not-found/i18n/pt.json'
import notFoundEn from '#/features/not-found/i18n/en.json'

// Componentes compartilhados
import demoSessionPt from '#/shared/components/demo-session-banner/i18n/pt.json'
import demoSessionEn from '#/shared/components/demo-session-banner/i18n/en.json'
import languageSelectorPt from '#/shared/components/language-selector/i18n/pt.json'
import languageSelectorEn from '#/shared/components/language-selector/i18n/en.json'
import periodFilterPt from '#/shared/components/period-filter/i18n/pt.json'
import periodFilterEn from '#/shared/components/period-filter/i18n/en.json'
import filtersPanelPt from '#/shared/components/filters-panel/i18n/pt.json'
import filtersPanelEn from '#/shared/components/filters-panel/i18n/en.json'
import richTextPt from '#/shared/components/rich-text/i18n/pt.json'
import richTextEn from '#/shared/components/rich-text/i18n/en.json'
import questionViewPt from '#/shared/components/question-view/i18n/pt.json'
import questionViewEn from '#/shared/components/question-view/i18n/en.json'
import summaryContentPt from '#/shared/components/summary-content/i18n/pt.json'
import summaryContentEn from '#/shared/components/summary-content/i18n/en.json'
import courseRequiredPt from '#/shared/components/course-required/i18n/pt.json'
import courseRequiredEn from '#/shared/components/course-required/i18n/en.json'

// Comum
import commonPt from './locales/pt/common.json'
import commonEn from './locales/en/common.json'

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      pt: {
        ...widgetsPt,
        common: commonPt,
        login: loginPt,
        courses: coursesPt,
        home: homePt,
        questions: questionsPt,
        notebooks: notebooksPt,
        mockExams: mockExamsPt,
        learn: learnPt,
        flashcards: flashcardsPt,
        quiz: quizPt,
        performance: performancePt,
        ranking: rankingPt,
        account: accountPt,
        pomodoro: pomodoroPt,
        notFound: notFoundPt,
        demoSession: demoSessionPt,
        languageSelector: languageSelectorPt,
        periodFilter: periodFilterPt,
        filtersPanel: filtersPanelPt,
        richText: richTextPt,
        questionView: questionViewPt,
        summaryContent: summaryContentPt,
        courseRequired: courseRequiredPt,
      },

      en: {
        ...widgetsEn,
        common: commonEn,
        login: loginEn,
        courses: coursesEn,
        home: homeEn,
        questions: questionsEn,
        notebooks: notebooksEn,
        mockExams: mockExamsEn,
        learn: learnEn,
        flashcards: flashcardsEn,
        quiz: quizEn,
        performance: performanceEn,
        ranking: rankingEn,
        account: accountEn,
        pomodoro: pomodoroEn,
        notFound: notFoundEn,
        demoSession: demoSessionEn,
        languageSelector: languageSelectorEn,
        periodFilter: periodFilterEn,
        filtersPanel: filtersPanelEn,
        richText: richTextEn,
        questionView: questionViewEn,
        summaryContent: summaryContentEn,
        courseRequired: courseRequiredEn,
      },
    },

    fallbackLng: DEFAULT_LANGUAGE,

    /*
      Tradução vazia é tradução: renderiza nada. O padrão do i18next 27 trata o
      `""` como ausente e cai no idioma de reserva e depois na chave, o que
      escreveria a chave crua onde o texto é vazio de propósito.
    */
    returnEmptyString: true,

    supportedLngs: ['pt', 'en'],

    ns: [
      ...widgetNamespaces,
      'common',
      'login',
      'courses',
      'home',
      'questions',
      'notebooks',
      'mockExams',
      'learn',
      'flashcards',
      'quiz',
      'performance',
      'ranking',
      'account',
      'pomodoro',
      'notFound',
      'demoSession',
      'languageSelector',
      'periodFilter',
      'filtersPanel',
      'richText',
      'questionView',
      'summaryContent',
      'courseRequired',
    ],

    defaultNS: 'common',

    interpolation: {
      escapeValue: false,
    },

    /*
      Lê só a escolha guardada, e **não escreve nenhuma**: quem grava é o
      `LanguageProvider`, e só quando alguém mexe no seletor. O navegador fica
      de fora de propósito: sem escolha, o produto começa em português
      (regras de acesso e contas, §7.1), e o `fallbackLng` é que leva até ele.

      Ler aqui, e não só no provedor, é o que evita o piscar: a primeira
      renderização já sai no idioma escolhido.
    */
    detection: {
      order: ['localStorage'],
      lookupLocalStorage: LANGUAGE_OVERRIDE_KEY,
      caches: [],
    },
  })

// Formatador de interpolação `lowercase`: usado com rótulos personalizados
// (ex.: "Aluno") quando aparecem no meio de uma frase, onde o caixa-baixa é
// mais natural — "Buscar por aluno" em vez de "Buscar por Aluno".
// Ver uso como {{label, lowercase}} nos arquivos de tradução.
i18n.services.formatter?.add('lowercase', (value) =>
  typeof value === 'string' ? value.toLocaleLowerCase() : String(value),
)

export default i18n
