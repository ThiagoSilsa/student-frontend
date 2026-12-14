<!--
  Preencha todas as seções. Se alguma não se aplica, escreva "Não se aplica" e o
  motivo em uma linha — não apague a seção.
  As instruções em comentário não aparecem na PR publicada.
-->

## Título

<!--
  Uma frase em português dizendo o que muda para quem usa o sistema.
  Vira o assunto do commit no main (squash merge), então repita aqui o título da PR.
  Sem prefixo de commit convencional — esse formato é dos commits, não da PR.
  Ex.: O quadro de pipelines volta a mostrar os leads do gestor
-->

## Contexto

<!-- O problema e por que ele importa. 2 a 4 linhas. -->

Closes #

## Solução

<!-- A decisão tomada e o que passa a valer. 2 a 4 linhas, sem detalhar código. -->

## Detalhe das alterações

<!-- Um item por mudança relevante, com o arquivo. Agrupe por área quando ajudar. -->

-

## Como validar

<!-- Passos que o revisor consegue repetir sozinho: comandos e/ou fluxo na aplicação. -->

```bash

```

## Impactos

<!--
  O que muda para quem usa e para quem opera: comportamento, contrato de API,
  banco, permissões, performance. "Nenhum" também é resposta.
-->

## Riscos / Atenções

<!-- O que pode dar errado, o que o revisor deve olhar de perto, como reverter. -->

## Dependências

<!-- PRs, migrations, variáveis de ambiente ou acessos que precisam vir antes. "Nenhuma" se for o caso. -->

## Evidências

<!-- Saída de testes, prints, logs — o que comprova que funciona. -->

## Checklist

- [ ] `npm run lint` e `npm run typecheck` sem erro
- [ ] `npm run test:unit` cobrindo a mudança
- [ ] Testes de integração rodados quando o caminho toca o banco
- [ ] ADR e regras de negócio atualizados (AGENTS.md §8)
- [ ] Commits convencionais, um assunto por commit (AGENTS.md §9)
- [ ] Issue vinculada, assignee e labels definidos
