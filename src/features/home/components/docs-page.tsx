// Components
import { DocsCard } from '#/features/home/components/docs-card'
import { Markdown } from '#/shared/components/markdown'
import { useTranslation } from 'react-i18next'

// Hooks
import { useDocs } from '../hooks/use-docs'
import { Button } from '#/shared/components/ui/button'
import i18n from '#/i18n'

//
export function DocsPage() {
  // Trans
  const { t } = useTranslation('home')
  // Requisição
  const { team, techDocs } = useDocs()

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-12 px-4 py-12 sm:px-6 lg:px-10">
      <header className="border-border bg-card rounded-3xl border p-8 shadow-sm sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <p className="text-muted-foreground text-xs font-semibold tracking-[0.24em] uppercase">
              Techlithy
            </p>
            <h1 className="text-foreground text-4xl font-semibold tracking-tight sm:text-5xl">
              {t('hero.title')}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-base leading-7">
              {t('hero.description')}
            </p>
          </div>
          <div className="flex w-full flex-col items-end gap-6 lg:w-auto">
            <div>
              <Button variant="outline" onClick={() => i18n.changeLanguage('pt')}>
                PT
              </Button>

              <Button variant="outline" onClick={() => i18n.changeLanguage('en')}>
                EN
              </Button>
            </div>
            <div className="border-border bg-background w-m rounded-2xl border p-5 shadow-sm">
              <p className="text-muted-foreground text-xs font-semibold tracking-[0.24em] uppercase">
                {t('team.title')}
              </p>
              <div className="mt-4 flex flex-col gap-3 text-sm">
                {team?.map((person) => (
                  <a
                    key={person.name}
                    href={person.url}
                    className="text-foreground hover:text-primary font-medium transition"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {person.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <h2 className="text-foreground text-2xl font-semibold tracking-tight">
              {t('tech.title')}
            </h2>
            <p className="text-muted-foreground text-sm">{t('tech.subtitle')}</p>
          </div>
          <span className="text-muted-foreground text-xs font-semibold tracking-[0.24em] uppercase">
            {t('tech.stack')}
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {techDocs?.map((doc) => (
            <DocsCard key={doc.id} doc={doc} />
          ))}
        </div>
      </section>

      <section className="space-y-8">
        {techDocs?.map((doc) => (
          <article
            key={doc.id}
            id={doc.id}
            className="border-border bg-card rounded-3xl border p-8 shadow-sm sm:p-10"
          >
            <header className="border-border space-y-3 border-b pb-6">
              <p className="text-muted-foreground text-xs font-semibold tracking-[0.24em] uppercase">
                {t('tech.sectionTitle')}
              </p>
              <h2 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
                {doc.title}
              </h2>
              <p className="text-muted-foreground text-sm leading-7">{doc.description}</p>
            </header>

            <div className="pt-6">
              <Markdown content={doc.content} className="space-y-6" />
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}
