// Icons
import { Timer } from 'lucide-react'

// Features
import { PomodoroPanel } from '#/features/pomodoro/components/pomodoro-panel'

// Types
import type { StudyTool } from '../types/study-tools.types'

/**
 * As ferramentas do botão flutuante, na ordem do menu (regras do Pomodoro,
 * §2.2). Uma ferramenta nova é uma feature nova e uma linha aqui (ADR 0003,
 * decisão 1). O nome e a descrição ficam no i18n do widget, em `tools.<id>`.
 */
export const STUDY_TOOLS: StudyTool[] = [{ id: 'pomodoro', icon: Timer, Panel: PomodoroPanel }]
