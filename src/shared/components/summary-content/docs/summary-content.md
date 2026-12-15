# SummaryContent

O corpo de um resumo, igual onde ele aparecer: a ideia em destaque, as seções
(pontos ou tabela), o artigo que abre o trecho da lei, o selo de doutrina, as
histórias "Na prática", as pegadinhas e o "Para lembrar" (regras de
Aprendizado, §3.2 a §3.6). O namespace de tradução é `summaryContent`.

Mora em `shared` porque o Aprendizado e a correção das questões (Questões,
cadernos e revisão do simulado) mostram o mesmo resumo, e Questões não pode
importar o Aprendizado (ADR 0005, adendo do resumo em shared).

```tsx
<SummaryContent summary={summary} examplesOpen={false} />
```

## Regras

- Não tem cabeçalho nem ações: o Aprendizado põe em volta o número, o título,
  "Treinar este assunto" e "Marcar como revisado"; a janela do gabarito, o
  título e o "Fechar".
- `examplesOpen` diz se as histórias "Na prática" começam abertas. Para abrir
  ou fechar todas de uma vez, troque a `key` de quem usa.
- As peças (`StudyPointItem`, `ArticleExcerpt`, `DoctrineBadge`,
  `PracticeExample`, `SummaryTable`) saem também pelo barril: o mapa mental e a
  busca do Aprendizado usam o artigo e o selo soltos.
