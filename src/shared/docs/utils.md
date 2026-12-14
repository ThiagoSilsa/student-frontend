# Utils

Contém funções genéricas reutilizáveis por qualquer outra aplicaçao;
Utils não importam nada do projeto.

Um util deve poder ser copiado para outro projeto
sem modificações.

Exemplos:

```txt
shared/utils/
├── format-brl.ts
├── format-cpf.ts
```

Características:

- Devem ficar em shared
- Não conhecem o domínio da aplicação;
  Utils não conhecem:
- API
- Usuário
- Permissões
- Curso
- Questões
- Regras de negócio

## getInitials

`getInitials(nome?: string): string` — as iniciais de um nome, em maiúsculas.

```ts
getInitials('Maria Aparecida Silva') // 'MS'
getInitials('Ana de Souza') // 'AS'
getInitials('Madonna') // 'MA'
getInitials('') // ''
```

Regra — a única de iniciais no projeto:

- Ignora as partículas `de`, `da`, `do`, `dos`, `das`.
- Nome de uma palavra → as duas primeiras letras.
- Nome composto → inicial da primeira palavra + inicial da última.
- Sempre em maiúsculas; nome vazio, só espaços ou só partículas → string vazia.

Teste: `src/shared/utils/get-initials.test.ts`.

Consumido por todas as telas via `#/shared/utils/get-initials`; não reimplemente a regra (nada de `slice(0, 2)` para iniciais).

## foldIgnoringSeparators

`foldIgnoringSeparators(texto?: string | null): string` — a forma tolerante de comparar nomes, igual ao `foldNameIgnoringSeparators` do backend.

```ts
foldIgnoringSeparators('Ilha - Jardim Carioca') // 'ilha jardim carioca'
foldIgnoringSeparators('colegio-e-curso_centro') // 'colegio e curso centro'
foldIgnoringSeparators('---') // ''
```

- Sem acento nem outra marca combinante, em minúsculas, e cada sequência que não é letra nem número vira um espaço; o resultado vem aparado.
- Texto ausente, em branco ou só com separadores fica vazio. Quem precisa distinguir esses casos (o rótulo só de emoji) cai no `foldForComparison`.

Teste: `src/shared/utils/normalize.test.ts`.
