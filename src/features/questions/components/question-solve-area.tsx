// Components
import { QuestionPager } from './question-pager'
import { QuestionSkeleton } from './question-skeleton'
import { QuestionWorkspace } from './question-workspace'

// Types
import type { QuestionSolveAreaProps } from '../types/questions-components.types'

/**
 * A posição, a navegação e a questão aberta (regras de Questões, §4), igual
 * em Questões e no caderno (§4.8). Enquanto o bloco não chega, o contorno da
 * questão (§11).
 */
export function QuestionSolveArea({ session, scope }: QuestionSolveAreaProps) {
  const { question, state, total, position } = session
  if (!question || !state || total === undefined) return <QuestionSkeleton />

  return (
    <>
      <QuestionPager position={position} total={total} onGo={session.go} />
      <QuestionWorkspace
        question={question}
        state={state}
        scope={scope}
        isSending={session.isSending}
        hasNext={session.hasNext}
        tab={session.tab}
        onTabChange={session.setTab}
        onSelect={session.select}
        onCut={session.cut}
        onAnswer={session.submit}
        onNext={() => session.go(position + 1)}
      />
    </>
  )
}
