// React
import { useEffect, useRef } from 'react'

// Components
import { QuestionCard } from './question-card'
import { QuestionPager } from './question-pager'
import { QuestionShortcutsHint } from './question-shortcuts-hint'
import { QuestionSkeleton } from './question-skeleton'

// Lib
import { questionCardDomId } from '../lib/question-dom.lib'

// Types
import type { QuestionSolveAreaProps } from '../types/questions-components.types'

/** Quantos contornos de questão aparecem enquanto a página carrega. */
const SKELETON_CARDS = 2

/**
 * A página de questões (regras de Questões, §4.10 a §4.13), igual em Questões
 * e no caderno (§4.8): a navegação com o tamanho, os atalhos, as questões da
 * página, cada uma no seu cartão, e a navegação de novo embaixo. Enquanto a
 * página não chega, o contorno das questões (§11).
 */
export function QuestionSolveArea({ page, scope }: QuestionSolveAreaProps) {
  const topRef = useRef<HTMLDivElement>(null)
  const { scrollRequest, scrollDone, questions } = page

  // §4.11 e §4.12: trocar de página leva ao começo da lista; o Enter na
  // questão respondida leva o foco e a tela à seguinte.
  useEffect(() => {
    if (!scrollRequest) return
    if (scrollRequest.target === 'top') {
      topRef.current?.scrollIntoView({ block: 'start' })
      scrollDone()
      return
    }
    const card = document.getElementById(questionCardDomId(scrollRequest.questionId))
    if (!card) return
    card.focus({ preventScroll: true })
    card.scrollIntoView({ block: 'start', behavior: 'smooth' })
    scrollDone()
  }, [scrollRequest, scrollDone, questions])

  const { total, pageCount, range } = page
  const pagerProps =
    total !== undefined && pageCount !== undefined && range
      ? {
          page: page.page,
          pageCount,
          pageSize: page.pageSize,
          total,
          range,
          onGo: page.goPage,
        }
      : null

  return (
    <div ref={topRef} className="flex scroll-mt-24 flex-col gap-4">
      {pagerProps && <QuestionPager {...pagerProps} onPageSizeChange={page.setPageSize} />}
      <QuestionShortcutsHint />
      {!page.ready || total === undefined ? (
        <div className="flex flex-col gap-6">
          {Array.from({ length: SKELETON_CARDS }, (_, index) => (
            <QuestionSkeleton key={index} />
          ))}
        </div>
      ) : (
        <ol className="flex flex-col gap-5">
          {questions.map((question, index) => (
            <li key={question.id}>
              <QuestionCard
                question={question}
                state={page.stateOf(question.id)}
                position={(range?.first ?? 1) + index}
                total={total}
                active={question.id === page.activeId}
                scope={scope}
                isSending={page.isSending(question.id)}
                tab={page.tabOf(question.id)}
                onActivate={() => page.activate(question.id)}
                onTabChange={(tab) => page.setTab(question.id, tab)}
                onSelect={(choice) => page.select(question, choice)}
                onCut={(choice) => page.cut(question, choice)}
                onAnswer={() => page.submit(question)}
              />
            </li>
          ))}
        </ol>
      )}
      {pagerProps && page.ready && questions.length > 1 && <QuestionPager {...pagerProps} />}
    </div>
  )
}
