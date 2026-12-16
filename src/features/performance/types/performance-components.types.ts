// Types
import type { CustomPeriod } from '#/shared/components/period-filter'
import type {
  PerformanceDiscipline,
  PerformanceOutOfSyllabus,
  PerformanceSubjects,
  PerformanceTopic,
  SubjectPeriod,
  SubjectSort,
} from './performance.types'

/** Uma parte da rosca: os acertos ou os erros (§4.14). */
export type DonutPart = 'correct' | 'wrong'

/** Props da rosca do período (regras de Desempenho, §4.7). */
export type AccuracyDonutProps = {
  totals: PerformanceSubjects['totals']
}

/** Props da barra do período e da turma (§4.6 e §4.9). */
export type SubjectsToolbarProps = {
  period: SubjectPeriod
  customPeriod: CustomPeriod
  onPeriodChange: (period: SubjectPeriod) => void
  onCustomPeriodChange: (range: CustomPeriod | undefined) => void
  /** O período em uso, quando já chegou do servidor. */
  range: Pick<PerformanceSubjects, 'period' | 'from' | 'to'> | null
  /** O nome do curso da turma, e quantos colegas ela tem. */
  classInfo: { course: string; size: number } | null
}

/** Props da aba por disciplina e assunto (§4). */
export type SubjectsPanelProps = {
  /** O curso ativo, a turma (§4.9), ou `null` sem curso (§4.15). */
  courseId: string | null
  courseName: string | null
}

/** Props da tabela (§4.2, §4.8 a §4.10). */
export type SubjectsTableProps = {
  disciplines: readonly PerformanceDiscipline[]
  /** O grupo "Fora do edital", no fim; nulo sem ele (§4.18). */
  outOfSyllabus: PerformanceOutOfSyllabus | null
  openIds: readonly string[]
  onToggle: (disciplineId: string) => void
  /** A ordenação em uso (§4.11), e o que a troca. */
  sort: SubjectSort
  onSortChange: (sort: SubjectSort) => void
  /** Se há turma: sem curso, a coluna Turma diz por que está vazia (§4.15). */
  hasClass: boolean
}

/** Props da linha do grupo "Fora do edital" (§4.18). */
export type OutOfSyllabusRowProps = {
  group: Pick<PerformanceOutOfSyllabus, 'answered' | 'correct' | 'questions' | 'pendingErrors'>
}

/** Props de uma linha da tabela, disciplina ou assunto. */
export type SubjectRowProps = {
  row: PerformanceDiscipline | PerformanceTopic
  level: 'discipline' | 'topic'
  /** Só na disciplina: se está aberta, e o que abre e fecha. */
  disclosure?: { open: boolean; controls: string | undefined; onToggle: () => void }
  /** O id da linha, para a disciplina apontar os assuntos dela (`aria-controls`). */
  id?: string
  /** Se há turma (§4.15). */
  hasClass: boolean
}

/** Props da célula da turma (§4.9). */
export type ClassPercentileCellProps = {
  row: Pick<PerformanceTopic, 'percentile' | 'answered'>
  /** Se há turma: sem curso, o traço diz que a turma é de um curso (§4.15). */
  hasClass: boolean
}

/** Props dos atalhos de uma linha (§4.10). */
export type SubjectActionsProps = {
  row: Pick<PerformanceTopic, 'id' | 'name' | 'questionsScope' | 'questionCount' | 'hasLearn'>
  level: 'discipline' | 'topic'
}
