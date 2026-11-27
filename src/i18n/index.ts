// src/i18n/index.ts

import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import commonPt from './locales/pt/common.json'
import commonEn from './locales/en/common.json'
import aboutPt from '#/features/about-page/i18n/pt.json'
import aboutEn from '#/features/about-page/i18n/en.json'
import homePt from '#/features/home/i18n/pt.json'
import homeEn from '#/features/home/i18n/en.json'

i18n.use(initReactI18next).init({
  resources: {
    pt: {
      common: commonPt,
      about: aboutPt,
      home: homePt,
    },
    en: {
      common: commonEn,
      about: aboutEn,
      home: homeEn,
    },
  },

  lng: 'pt',
  fallbackLng: 'en',

  ns: ['common', 'about', 'home'],
  defaultNS: 'common',

  interpolation: {
    escapeValue: false,
  },
})

export default i18n
