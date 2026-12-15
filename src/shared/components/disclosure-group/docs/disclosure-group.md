# DisclosureGroup

Um grupo de uma lista que abre e fecha pelo cabeçalho, com o estado de fora:
quem usa decide o que está aberto (no endereço, por exemplo). Serve às
disciplinas fechadas do Aprendizado (D33) e do baralho de Flashcards (D45).
Para um bloco de painel que lembra a escolha no navegador, use
`CollapsibleSection`.

```tsx
<DisclosureGroup
  title={discipline.name}
  meta={t('nav.topics', { count })}
  open={openIds.includes(discipline.id)}
  onToggle={() => onToggle(discipline.id)}
>
  <ul>...</ul>
</DisclosureGroup>
```

Com `shared/lib/open-groups.lib.ts` (`openGroupIds`, `toggleOpenGroup`) e o
campo `openGroupsSearchField` de `shared/schemas/open-groups-search.schema.ts`,
o que está aberto fica no endereço, e o assunto do endereço abre a disciplina
dele.

## Regras

- O botão fica dentro do título (`headingLevel`, padrão `h2`), leva
  `aria-expanded` e, aberto, `aria-controls`; abre com clique, `Enter` ou espaço.
- O resumo (`meta`) aparece também fechado: é onde vão as contagens do grupo.
- O conteúdo só monta aberto.
