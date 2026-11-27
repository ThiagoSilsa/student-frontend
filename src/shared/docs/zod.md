# Zod

## O que é

Biblioteca de validação e tipagem runtime para JavaScript/TypeScript.

## Para que serve

Garantir contratos de dados válidos em formulários, payloads e integrações.

## Vantagens

- Tipos inferidos automaticamente.
- Erros claros e centralizados.
- Fácil integração com forms.

## Desvantagens

- Overhead de runtime em validações muito extensas.
- Verbosidade em schemas grandes.

## Como o projeto utiliza

- Schemas vivem dentro de `src/features/*/schemas/`.
- Validação é feita junto de forms e services.

## Exemplos reais do projeto

- `src/features/docs/schemas/` (estrutura prevista para schemas da feature).

## Boas práticas

- Defina schemas próximos da feature.
- Exporte tipos inferidos (`z.infer`).
- Reutilize schemas em services e forms.

## Motivos da escolha no template

Melhora type safety e reduz bugs em integrações e formulários, alinhado ao objetivo de consistência do template.
