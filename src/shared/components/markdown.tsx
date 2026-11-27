import type { ReactNode } from 'react'

type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2 | 3; content: string }
  | { type: 'paragraph'; content: string }
  | { type: 'list'; items: string[] }

interface MarkdownProps {
  content: string
  className?: string
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean)

  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={`${part}-${index}`}
          className="border-border bg-muted text-foreground rounded border px-1.5 py-0.5 font-mono text-sm"
        >
          {part.slice(1, -1)}
        </code>
      )
    }

    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`${part}-${index}`} className="text-foreground font-semibold">
          {part.slice(2, -2)}
        </strong>
      )
    }

    return <span key={`${part}-${index}`}>{part}</span>
  })
}

function parseMarkdown(content: string): MarkdownBlock[] {
  const lines = content.split(/\r?\n/)
  const blocks: MarkdownBlock[] = []
  let paragraph: string[] = []
  let listItems: string[] = []

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: 'paragraph', content: paragraph.join(' ') })
      paragraph = []
    }
  }

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', items: listItems })
      listItems = []
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()

    if (!line) {
      flushParagraph()
      flushList()
      continue
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/)
    if (headingMatch) {
      flushParagraph()
      flushList()
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length as 1 | 2 | 3,
        content: headingMatch[2],
      })
      continue
    }

    if (line.startsWith('- ')) {
      flushParagraph()
      listItems.push(line.slice(2).trim())
      continue
    }

    paragraph.push(line)
  }

  flushParagraph()
  flushList()

  return blocks
}

export function Markdown({ content, className }: MarkdownProps) {
  const blocks = parseMarkdown(content)

  return (
    <div className={className}>
      {blocks.map((block, blockIndex) => {
        if (block.type === 'heading') {
          const HeadingTag = block.level === 1 ? 'h1' : block.level === 2 ? 'h2' : 'h3'

          return (
            <HeadingTag
              key={`${block.type}-${blockIndex}`}
              className={
                block.level === 1
                  ? 'text-foreground text-3xl font-semibold tracking-tight'
                  : block.level === 2
                    ? 'text-foreground text-2xl font-semibold tracking-tight'
                    : 'text-foreground text-xl font-semibold tracking-tight'
              }
            >
              {block.content}
            </HeadingTag>
          )
        }

        if (block.type === 'list') {
          return (
            <ul
              key={`${block.type}-${blockIndex}`}
              className="text-foreground list-disc space-y-2 pl-5 text-sm leading-7"
            >
              {block.items.map((item) => (
                <li key={item}>{renderInline(item)}</li>
              ))}
            </ul>
          )
        }

        return (
          <p key={`${block.type}-${blockIndex}`} className="text-foreground text-sm leading-7">
            {renderInline(block.content)}
          </p>
        )
      })}
    </div>
  )
}
