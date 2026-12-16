// i18n
import { useTranslation } from 'react-i18next'

// Components
import { RichText } from '#/shared/components/rich-text'
import { PracticeExample } from './practice-example'
import { StudyPointItem } from './study-point-item'
import { SummaryTable } from './summary-table'

// Types
import type { SummaryContentProps } from '../types/summary-content.types'

/**
 * O corpo de um resumo (regras de Aprendizado, §3.2 a §3.6): a ideia em
 * destaque, as seções com pontos ou tabela, as pegadinhas e o "Para lembrar".
 * O Aprendizado o mostra dentro da sanfona, com as ações; o gabarito, numa
 * janela, só para ler (regras de Questões, §5.4).
 */
export function SummaryContent({ summary, examplesOpen }: SummaryContentProps) {
  const { t } = useTranslation('summaryContent')

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-primary/5 border-primary/20 rounded-lg border px-4 py-3">
        <RichText text={summary.idea} className="leading-relaxed" />
      </div>

      {summary.sections.map((section, index) => (
        <section key={index} className="flex flex-col gap-2">
          <h4 className="font-semibold">{section.title}</h4>
          {section.items && (
            <ul className="ml-5 flex list-disc flex-col gap-2 text-sm">
              {section.items.map((item, itemIndex) => (
                <StudyPointItem
                  key={itemIndex}
                  text={item.text}
                  article={item.article}
                  excerpts={item.excerpts}
                  doctrine={item.doctrine === true}
                  example={item.example ?? null}
                  examplesOpen={examplesOpen}
                />
              ))}
            </ul>
          )}
          {section.table && (
            <SummaryTable columns={section.table.columns} rows={section.table.rows} />
          )}
          {section.example && <PracticeExample text={section.example} defaultOpen={examplesOpen} />}
        </section>
      ))}

      {summary.pitfalls.length > 0 && (
        <section className="flex flex-col gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3">
          <h4 className="font-semibold text-red-700 dark:text-red-300">{t('pitfalls')}</h4>
          <ul className="ml-5 flex list-disc flex-col gap-2 text-sm">
            {summary.pitfalls.map((item, index) => (
              <StudyPointItem
                key={index}
                text={item.text}
                article={item.article}
                excerpts={item.excerpts}
                doctrine={item.doctrine === true}
                example={item.example ?? null}
                examplesOpen={examplesOpen}
              />
            ))}
          </ul>
        </section>
      )}

      {summary.mnemonic && (
        <p className="text-sm">
          <strong>{t('mnemonic')}</strong> <RichText as="inline" text={summary.mnemonic} />
        </p>
      )}
    </div>
  )
}
