# lib

Funções dependentes de domínio.
shared/lib -> São funções reutilizaveis por esta aplicação mas não por outra aplicação qualquer;

Lib pode conter regra de negócio pura.

Exemplos:

- permissões
- validações de acesso
- cálculos de domínio
- decisões de negócio

Regra usada por mais de uma camada (feature, widget ou mock) mora aqui, por ser contrato com a API ou cálculo que os dois lados leem.
Exemplos: access-report-contact.lib.ts, access-report-attachments.lib.ts, access-report-access.lib.ts, conversation-erasure.lib.ts, appointment-calendar.lib.ts.

Regra de uma tela só fica na lib da feature.

shared não importa de features: a regra que o mock usa não muda de casa sem virar duas cópias.

Lib não deve fazer chamadas HTTP.

Exemplo:

```ts
/**
 * Função para traduzir um código de erro de API em uma chave de tradução. Ela verifica se o código de erro existe no mapa de chaves de erro da API e retorna a chave correspondente. Se o código não for encontrado, retorna uma chave genérica para erros.
 * @param payload A carga útil do erro, que pode conter um código de erro.
 * @returns A chave de tradução correspondente ao código de erro ou uma chave genérica se o código não for encontrado.
 */
export function translateApiCodeError(payload?: ApiErrorPayload | null) {
  const code = payload?.code
  if (!code) {
    return 'errors.generic'
  }

  return apiErrorKeyMap[code] ?? 'errors.generic'
}
```

features/nome-da-feature/lib -> São funções reutilizaveis pela feature mas não por outra feature qualquer;

Exemplo:

```ts
export function canEditUnit(unit: UnitEntity, user: User) {
  return unit.ownerId === user.id
}
```
