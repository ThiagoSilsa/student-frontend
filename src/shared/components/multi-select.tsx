// React
import { useEffect, useMemo, useRef, useState } from 'react'

// Icons
import { Check, ChevronsUpDown, X } from 'lucide-react'

// Components
import { Badge } from '#/shared/components/ui/badge'
import { Button } from '#/shared/components/ui/button'
import { Input } from '#/shared/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '#/shared/components/ui/popover'

// Utils
import { cn } from '#/shared/lib/utils'
import { SINGLE_CHOICE_CLASSES } from '#/shared/lib/single-choice.lib'

// Types
import type { LucideIcon } from 'lucide-react'

/**
 * Tom do selo de uma opção.
 *
 * `primary` destaca, `muted` apaga e `outline` fica neutro, só com o contorno.
 */
export type MultiSelectOptionBadgeTone = 'primary' | 'muted' | 'outline'

/**
 * Selo curto depois do rótulo da opção, na lista e na etiqueta do escolhido:
 * o estado de uma pipeline, por exemplo. Ele só informa; a busca usa o rótulo.
 */
export type MultiSelectOptionBadge = {
  label: string
  /** Sem tom, o selo fica `outline`. */
  tone?: MultiSelectOptionBadgeTone
  /** Ícone antes do texto do selo. */
  icon?: LucideIcon
}

/** Uma opção escolhível: o operador lê o rótulo, o formulário guarda o id. */
export type MultiSelectOption = {
  id: string
  label: string
  /** Selo depois do rótulo, na lista e na etiqueta. Sem ele, só o rótulo. */
  badge?: MultiSelectOptionBadge
  /**
   * Esmaece a linha na lista, sem desabilitá-la: a opção que não traria nada
   * com o resto da escolha (uma contagem 0), que continua escolhível.
   */
  muted?: boolean
}

/**
 * Um id de `value` já resolvido contra as opções oferecidas.
 *
 * Existe porque nem todo id escolhido continua sendo oferecido — pipeline
 * desativada, registro apagado — e o que não é encontrado precisa virar
 * etiqueta assim mesmo, marcada como indisponível.
 */
type SelectedValue = {
  id: string
  label: string
  /** Verdadeiro quando o id não está em `options`. */
  unavailable: boolean
  /**
   * Verdadeiro quando o rótulo do indisponível não distingue a etiqueta: é o
   * genérico (ou o próprio id), ou outro item escolhido tem o mesmo rótulo.
   */
  ambiguous: boolean
  /** O selo da opção; o indisponível não tem, porque a opção saiu da lista. */
  badge?: MultiSelectOptionBadge
}

/**
 * A escolha "todas", no alto da lista.
 *
 * Existe porque "todas" não é o mesmo que marcar uma a uma: ela vale também
 * para as opções que aparecerem depois, e quem grava precisa saber a diferença.
 * Por isso ela anda à parte de `value`, com o próprio estado e o próprio aviso.
 */
export type MultiSelectAllOption = {
  label: string
  /** A linha menor embaixo do rótulo, na lista: o que "todas" inclui. */
  description?: string
  /** Se "todas" está escolhida. */
  selected: boolean
  /**
   * Liga ou desliga "todas". Ligar também esvazia `value`, pelo `onChange`,
   * e escolher uma opção com "todas" ligada a desliga e fica só com a opção.
   * Nessa troca, o `onChange` da lista vem antes deste: quem reage a "todas"
   * desligada já encontra a lista nova, e não um instante sem escolha nenhuma.
   */
  onChange: (selected: boolean) => void
}

export type MultiSelectProps = {
  options: MultiSelectOption[]
  /** Ids selecionados. */
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyLabel?: string
  disabled?: boolean
  /** Quando verdadeiro, aplica estilo de erro no gatilho. */
  'aria-invalid'?: boolean
  /**
   * Nome acessível do gatilho, quando o rótulo visível não está ligado a ele
   * (o campo do painel de filtros, por exemplo). Sem ele, o nome é o texto do
   * gatilho: as etiquetas ou o texto de vazio.
   */
  'aria-label'?: string
  id?: string
  /**
   * Marca o controle como condição opcional, e não como campo obrigatório.
   *
   * Muda o que "vazio" significa, e por isso desliga a trava de opção única.
   * Num campo obrigatório, vazio é inválido e adotar a opção única é o certo —
   * é o que a trava faz. Numa condição opcional, vazio quer dizer "qualquer
   * um", e adotar sozinho **estreita o filtro sem ninguém pedir**.
   *
   * Não é detalhe de estilo: no recorte de público, adotar a etapa única de uma
   * pipeline passaria a excluir quem está nela sem etapa nenhuma.
   */
  optional?: boolean
  /**
   * Rótulo da etiqueta cujo id não está entre as opções.
   *
   * Sem ele a etiqueta mostra o próprio id: ilegível, mas honesto, e é o que
   * `ruleValueLabels` já faz no resumo do recorte. Quem exibe o controle
   * conhece o seu dicionário e deve passar um texto legível — o que nenhum dos
   * dois caminhos permite é sumir com o valor.
   *
   * A função recebe o id e devolve o rótulo de cada um, para quem ainda sabe
   * o nome do que saiu da lista (a unidade desativada, por exemplo). Esse
   * rótulo já distingue a etiqueta, e o id não entra no nome acessível nem no
   * `title`, a menos que outro item escolhido tenha o mesmo rótulo; quando a
   * função devolve o próprio id, ela vale como sem rótulo.
   * Passe-a estável (`useCallback`), porque ela entra no cálculo das etiquetas.
   */
  unavailableLabel?: string | ((id: string) => string)
  /**
   * A escolha "todas", no alto da lista. Com ela não há opção única para
   * adotar: "todas" e a única são duas escolhas diferentes.
   */
  allOption?: MultiSelectAllOption
}

/** A partir daqui a lista ganha campo de busca. */
const SEARCH_THRESHOLD = 8

/** Cores de cada tom do selo da opção, sobre o `Badge` de contorno. */
const OPTION_BADGE_TONE_CLASSES: Record<MultiSelectOptionBadgeTone, string> = {
  primary: 'border-primary text-primary bg-primary/10',
  muted: 'border-transparent bg-muted text-muted-foreground',
  outline: 'border-border text-foreground',
}

/**
 * Seleção de vários itens de uma lista, mostrando nomes e guardando ids.
 *
 * O gatilho mostra os escolhidos como etiquetas removíveis em vez de uma
 * contagem: "3 selecionados" obriga a abrir a lista para lembrar quais são, e
 * quem monta um recorte de público precisa conferir isso o tempo todo.
 */
export function MultiSelect({
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  emptyLabel,
  disabled,
  id,
  'aria-invalid': ariaInvalid,
  'aria-label': ariaLabel,
  optional,
  unavailableLabel,
  allOption,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')

  /**
   * A opção única, quando a lista tem exatamente uma.
   *
   * Condição opcional nunca tem opção única para adotar: ali vazio é uma
   * escolha legítima, e não a ausência dela.
   */
  const soleOption = !optional && !allOption && options.length === 1 ? options[0] : undefined
  const allSelected = !!allOption?.selected

  /**
   * Se dá para afirmar que um id deixou de ser oferecido.
   *
   * Lista vazia **com o controle desabilitado** é o consumidor dizendo que a
   * resposta ainda não chegou — `disabled` é o canal dele para isso. Julgar ali
   * faria "ainda não chegou" parecer "não existe", e todo recorte salvo
   * piscaria etiqueta de indisponível enquanto as opções carregam.
   *
   * Lista vazia com o controle ativo é outra coisa: não há mesmo o que
   * oferecer — todas as pipelines desativadas, por exemplo — e o que está
   * gravado precisa aparecer.
   */
  const canJudge = options.length > 0 || !disabled

  /**
   * Os ids escolhidos, na ordem em que o formulário os guarda.
   *
   * Resolver percorrendo `value`, e não filtrando `options`, é o ponto: a
   * interseção descarta em silêncio o id que deixou de ser oferecido, e a tela
   * passa a descrever um filtro mais largo do que o gravado. O valor não se
   * perde — `onChange` só é chamado em interação explícita, então ele é salvo
   * de volta intacto e continua recortando —, e a etiqueta é o único lugar
   * onde isso tem como aparecer.
   */
  const selected = useMemo<SelectedValue[]>(() => {
    const byId = new Map(options.map((option) => [option.id, option]))

    // `value` é um conjunto: id repetido não é escolha em dobro, e desenhá-lo
    // duas vezes daria duas etiquetas iguais com a mesma chave de React.
    const uniqueIds = Array.from(new Set(value))

    // O parâmetro de tipo é necessário: sem ele o `flatMap` infere o tipo do
    // primeiro `return` e trava `unavailable` em `false`.
    const resolved = uniqueIds.flatMap<SelectedValue>((valueId) => {
      const option = byId.get(valueId)

      if (option) {
        return [
          {
            id: valueId,
            label: option.label,
            badge: option.badge,
            unavailable: false,
            ambiguous: false,
          },
        ]
      }
      if (!canJudge) return []

      const label =
        (typeof unavailableLabel === 'function' ? unavailableLabel(valueId) : unavailableLabel) ??
        valueId
      const named = typeof unavailableLabel === 'function' && label !== valueId

      return [{ id: valueId, label, unavailable: true, ambiguous: !named }]
    })

    // Dois itens com o mesmo rótulo também se confundem: o indisponível leva o id.
    const labelCount = new Map<string, number>()
    for (const item of resolved) labelCount.set(item.label, (labelCount.get(item.label) ?? 0) + 1)
    return resolved.map((item) =>
      item.unavailable && (labelCount.get(item.label) ?? 0) > 1
        ? { ...item, ambiguous: true }
        : item,
    )
  }, [options, value, unavailableLabel, canJudge])

  /** Há escolha gravada que a lista atual não oferece. */
  const hasUnavailable = selected.some((item) => item.unavailable)

  /**
   * Uma opção só não é escolha — ver `single-choice.lib`.
   *
   * **Nenhuma opção também não é escolha, e ainda assim não trava.** Aqui o
   * valor é submetido, e travar sem ter o que adotar produz um campo que não
   * tem como ficar válido: o formulário recusa e a tela não diz por quê. Com a
   * lista vazia, o controle continua ativo e o texto de lista vazia é a
   * informação de verdade — não há o que escolher nesta dimensão.
   *
   * **Com valor indisponível gravado também não trava.** Ali sobrou uma
   * escolha: tirar o que não é mais oferecido. Travar deixaria o operador
   * vendo a etiqueta sem ter como removê-la.
   *
   * A espera pela busca é outro assunto, e quem responde por ela é o `disabled`
   * que o consumidor passa. Confundir as duas faz "ainda não chegou" parecer
   * "não existe".
   */
  const locked = soleOption !== undefined && !hasUnavailable

  /**
   * Última opção adotada sozinha.
   *
   * É o que impede o laço: se quem chama ignorar o `onChange` — porque o campo
   * é controlado por um formulário que descartou a mudança —, `value` continua
   * vazio e o efeito rodaria de novo a cada render. Com a marca, a adoção
   * acontece **uma vez por opção**, dê no que der.
   */
  const adoptedOptionId = useRef<string | null>(null)

  // Adotar o valor é o que torna a trava honesta: sem isto o controle bloqueia
  // no vazio e o formulário nunca fica válido (`single-choice.lib`).
  useEffect(() => {
    if (!soleOption) {
      adoptedOptionId.current = null
      return
    }

    // Campo desabilitado por quem chama é leitura, e leitura não escreve.
    if (disabled) return
    // Escolha já feita não é sobrescrita.
    if (value.length > 0) return
    if (adoptedOptionId.current === soleOption.id) return

    adoptedOptionId.current = soleOption.id
    onChange([soleOption.id])
  }, [soleOption, disabled, value, onChange])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return options

    return options.filter((option) => option.label.toLowerCase().includes(term))
  }, [options, search])

  const toggle = (optionId: string) => {
    // Com "todas" ligada, escolher uma opção é trocar "todas" por ela. A lista
    // nova vai antes: desligar "todas" com a lista ainda vazia faria quem
    // depende dela soltar o que apontava para essa opção.
    if (allSelected) {
      onChange([optionId])
      allOption?.onChange(false)
      return
    }
    onChange(
      value.includes(optionId) ? value.filter((item) => item !== optionId) : [...value, optionId],
    )
  }

  const toggleAll = () => {
    if (!allOption) return
    if (allSelected) {
      allOption.onChange(false)
      return
    }
    allOption.onChange(true)
    if (value.length > 0) onChange([])
  }

  // A busca procura entre as opções; "todas" volta quando ela é apagada.
  const showAllRow = !!allOption && !search.trim()

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        // Zera a busca ao fechar: reabrir com o filtro anterior faria a lista
        // parecer incompleta.
        if (!next) setSearch('')
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          disabled={disabled || locked}
          aria-invalid={ariaInvalid}
          aria-label={ariaLabel}
          className={cn(
            'h-auto min-h-9 w-full justify-between gap-2 py-1.5 font-normal',
            locked && SINGLE_CHOICE_CLASSES,
          )}
        >
          {/* `min-w-0` e o `max-w-full` das etiquetas: um rótulo longo se corta
              na largura do campo, em vez de passar por cima do que vem ao lado. */}
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {selected.length === 0 && !allSelected && (
              <span className="text-muted-foreground">{placeholder}</span>
            )}

            {allSelected && allOption ? (
              <Badge variant="secondary" className="gap-1 font-normal">
                {allOption.label}
                <span
                  role="button"
                  tabIndex={-1}
                  aria-label={`${allOption.label} ✕`}
                  className="hover:text-foreground cursor-pointer"
                  onClick={(event) => {
                    event.stopPropagation()
                    allOption.onChange(false)
                  }}
                >
                  <X className="h-3 w-3" />
                </span>
              </Badge>
            ) : null}

            {(allSelected ? [] : selected).map((item) => {
              /* O id entra no nome acessível quando o rótulo é genérico: duas
                 etiquetas indisponíveis anunciariam o mesmo texto, e não
                 haveria como dizer ao leitor de tela qual está sendo removida.
                 O rótulo que a função deu a este id já o distingue, a menos que
                 outro item escolhido tenha o mesmo. O selo entra pelo mesmo
                 motivo: duas pipelines de mesmo nome só se separam por ele. */
              const removeLabel =
                item.unavailable && item.ambiguous && item.label !== item.id
                  ? `${item.label} (${item.id}) ✕`
                  : item.badge
                    ? `${item.label} (${item.badge.label}) ✕`
                    : `${item.label} ✕`

              return (
                <Badge
                  key={item.id}
                  variant={item.unavailable ? 'outline' : 'secondary'}
                  /* Traço interrompido e contorno em vez de preenchimento: a
                     etiqueta precisa se separar das outras sem parecer erro —
                     o que está gravado continua valendo. */
                  className={cn(
                    'max-w-full gap-1 font-normal',
                    item.unavailable && 'border-dashed',
                  )}
                  // Com rótulo genérico, é o que sobra para descobrir a que
                  // registro a regra ainda se refere.
                  title={item.unavailable && item.ambiguous ? item.id : undefined}
                >
                  {/* O nome inteiro, quando o corte esconde parte dele; no rótulo
                      genérico vale o `title` da etiqueta, com o id. */}
                  <span
                    className="truncate"
                    title={item.unavailable && item.ambiguous ? undefined : item.label}
                  >
                    {item.label}
                  </span>
                  {item.badge ? <OptionBadge badge={item.badge} /> : null}
                  {/* `span`, e não `button`: este gatilho já é um botão, e botão
                      dentro de botão é HTML inválido. */}
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={removeLabel}
                    className="hover:text-foreground cursor-pointer"
                    onClick={(event) => {
                      event.stopPropagation()
                      toggle(item.id)
                    }}
                  >
                    <X className="h-3 w-3" />
                  </span>
                </Badge>
              )
            })}
          </span>

          <ChevronsUpDown className="text-muted-foreground h-4 w-4 shrink-0" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        {options.length > SEARCH_THRESHOLD && (
          <div className="border-b p-2">
            <Input
              autoFocus
              value={search}
              placeholder={searchPlaceholder}
              onChange={(event) => setSearch(event.target.value)}
              className="h-8"
            />
          </div>
        )}

        <div className="max-h-64 overflow-y-auto p-1">
          {visible.length === 0 && !showAllRow && (
            <p className="text-muted-foreground p-3 text-center text-sm">{emptyLabel}</p>
          )}

          {showAllRow && allOption ? (
            <>
              <button
                type="button"
                onClick={toggleAll}
                className={cn(
                  'hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm',
                  allSelected && 'bg-accent/50',
                )}
              >
                <Check
                  className={cn('h-4 w-4 shrink-0', allSelected ? 'opacity-100' : 'opacity-0')}
                />
                <span className="min-w-0">
                  <span className="block truncate">{allOption.label}</span>
                  {allOption.description ? (
                    <span className="text-muted-foreground block text-xs">
                      {allOption.description}
                    </span>
                  ) : null}
                </span>
              </button>
              {visible.length > 0 ? (
                <div role="separator" className="bg-border -mx-1 my-1 h-px" />
              ) : null}
            </>
          ) : null}

          {visible.map((option) => {
            const checked = !allSelected && value.includes(option.id)

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => toggle(option.id)}
                data-muted={option.muted ? 'true' : undefined}
                className={cn(
                  'hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm',
                  checked && 'bg-accent/50',
                  option.muted && 'text-muted-foreground',
                )}
              >
                <Check className={cn('h-4 w-4 shrink-0', checked ? 'opacity-100' : 'opacity-0')} />
                {option.badge ? (
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate">{option.label}</span>
                    <OptionBadge badge={option.badge} />
                  </span>
                ) : (
                  <span className="truncate">{option.label}</span>
                )}
              </button>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * O selo da opção, na lista e na etiqueta do escolhido. Na lista, o rótulo é
 * que se corta quando falta espaço: o selo fica inteiro, porque é curto e é o
 * que distingue duas opções de nome igual ou parecido. O texto de 10px cabe
 * dentro da etiqueta, que é de 12px.
 */
function OptionBadge({ badge }: { badge: MultiSelectOptionBadge }) {
  const Icon = badge.icon

  return (
    <Badge
      variant="outline"
      className={cn('px-1.5 py-0 text-[10px]', OPTION_BADGE_TONE_CLASSES[badge.tone ?? 'outline'])}
    >
      {Icon ? <Icon aria-hidden /> : null}
      {badge.label}
    </Badge>
  )
}
