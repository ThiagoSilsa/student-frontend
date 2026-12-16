// Lib
import { wrapAxisLabel } from '../lib/accuracy-chart.lib'

// Constants
import { ACCURACY_AXIS_LINE_HEIGHT } from '../constants/performance-chart.constants'

interface AccuracyAxisTickProps {
  x?: number
  y?: number
  payload?: { value?: string }
  /** Quantas letras cabem numa linha do eixo. */
  lineChars: number
}

/** Quanto a linha de texto desce para o meio dela ficar na altura do ponto, em px. */
const BASELINE_SHIFT = 4

/**
 * O nome da disciplina no eixo do gráfico por disciplina (regras de
 * Desempenho, §4.16; D61): em até duas linhas inteiras, centradas na barra,
 * em vez de cortado no meio; o nome inteiro fica no título, que aparece ao
 * passar o mouse, além do tooltip da barra e da tabela.
 */
export function AccuracyAxisTick({ x = 0, y = 0, payload, lineChars }: AccuracyAxisTickProps) {
  const name = payload?.value ?? ''
  const lines = wrapAxisLabel(name, lineChars)
  // A primeira linha sobe metade das outras, para o bloco ficar centrado na barra.
  const firstShift = BASELINE_SHIFT - ((lines.length - 1) * ACCURACY_AXIS_LINE_HEIGHT) / 2
  return (
    <g transform={`translate(${x},${y})`}>
      <text textAnchor="end" fontSize={11} className="fill-muted-foreground">
        <title>{name}</title>
        {lines.map((line, index) => (
          <tspan key={index} x={0} dy={index === 0 ? firstShift : ACCURACY_AXIS_LINE_HEIGHT}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}
