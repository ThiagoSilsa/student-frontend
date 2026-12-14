// Lib
import { highlightParts } from '../lib/search-highlight.lib'

/** O texto do ponto com o termo buscado realçado (regras de Aprendizado, §7.2). */
export function HighlightedText({ text, query }: { text: string; query: string }) {
  return highlightParts(text, query).map((part, index) =>
    part.match ? (
      <mark key={index} className="rounded bg-amber-200 px-0.5 text-inherit dark:bg-amber-500/40">
        {part.text}
      </mark>
    ) : (
      <span key={index}>{part.text}</span>
    ),
  )
}
