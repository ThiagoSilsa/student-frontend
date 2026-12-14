# Mappers

Mapper = transforma dados entre camadas.
Mappers de domínio pertencem à feature.

Evite criar mappers em shared, salvo quando a transformação
for completamente genérica e independente de domínio.

Exemplos:

Form -> Payload
Response -> ViewModel
Entity -> FormDefaults

Se o objetivo principal é transformar estruturas,
provavelmente é um mapper.

Exemplo:

```txt
mappers/
└── unit.mapper.ts
```

Exemplos:

```ts
/**
 * Normaliza os valores padrao do formulario de configuracao da unidade.
 * Se uma entidade for fornecida, preenche os campos com os dados existentes;
 * caso contrario, usa valores padrao (vazio/true).
 *
 * @param unit - Entidade de unidade opcional para edicao.
 * @returns Objeto com os valores padrao para o formulario.
 */
export function normalizeUnitSettingsFormDefaults(
  unit?: UnitSettingsEntity,
): UnitSettingsFormValues {
  return {
    name: unit?.name ?? '',
    city: unit?.city ?? '',
    state: unit?.state ?? '',
    isActive: unit?.isActive ?? true,
  }
}
```

Responsabilidade:

Transformar:

```txt
Form
↓
Payload
↓
Response
↓
ViewModel
```

Mappers pertencem ao domínio.

---
