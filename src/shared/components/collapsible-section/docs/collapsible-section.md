# CollapsibleSection

Bloco de painel que se recolhe: o cabeçalho mostra o **título** e **uma linha de
resumo**, sempre visíveis; o corpo só monta aberto. Serve para telas com muitos
blocos (a Central de IA, por exemplo), em que a pessoa lê os resumos e abre só o
que quer ver.

```tsx
<CollapsibleSection
  title={t('funnel.title')}
  summary={t(summary.key, summary.values)}
  icon={TrendingDown}
  storageKey={`minha-tela:${user.id}:funil`}
>
  <FunnelTable ... />
</CollapsibleSection>
```

## Props

| Prop           | Tipo          | Padrão  | O que faz                                                |
| -------------- | ------------- | ------- | -------------------------------------------------------- |
| `title`        | `ReactNode`   | —       | Nome da seção; é o nome acessível do botão.              |
| `summary`      | `string`      | —       | Uma linha do que a seção mostra; descreve o botão.       |
| `icon`         | `ElementType` | —       | Ícone ao lado do título.                                 |
| `defaultOpen`  | `boolean`     | `false` | Se abre quando a pessoa ainda não escolheu.              |
| `storageKey`   | `string`      | —       | Onde lembrar a escolha no navegador; ausente, não grava. |
| `headingLevel` | `2 \| 3 \| 4` | `3`     | Nível do título no documento.                            |

## Regras

- **Fechada por padrão.** Use `defaultOpen` só no bloco mais importante e
  acionável da tela. O padrão é relido a cada render: pode depender de dados
  (abrir a fila quando há itens) até a pessoa escolher.
- **A escolha é da pessoa.** A chave deve levar o id do usuário; sem usuário
  conhecido, não passe `storageKey` (a escolha vale só na tela). O navegador é
  lido uma vez por chave, via `readBooleanPreference`/`writeBooleanPreference`
  (`#/shared/lib/boolean-preference.lib`), tolerante a aba anônima e cota.
- **O resumo sai dos dados que o bloco já tem**, montado numa `lib/` da feature
  (com teste) e traduzido no componente; nada de texto fixo.
- **Corpo pesado só aberto.** O conteúdo é desmontado fechado; mantenha as
  consultas de que o resumo precisa e deixe as tabelas dentro do corpo.
- **Explicações longas vão para dentro do corpo**, não para o cabeçalho.

## Acessibilidade

- O botão fica dentro do título (`h3` por padrão), com `aria-expanded`;
  `aria-controls` só aparece aberto, quando o corpo existe (Radix).
- O nome do botão é o título (`aria-labelledby`); o resumo é a descrição
  (`aria-describedby`) e aparece inteiro no `title` quando a linha corta.
- Enter e Espaço abrem e fecham (botão nativo).
