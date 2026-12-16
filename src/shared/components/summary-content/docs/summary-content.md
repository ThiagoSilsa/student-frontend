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

## A janela do gabarito

```tsx
<SummaryReviewButtons summaries={correction.summaries} />
```

`QuestionCorrection` (`shared/components/question-view`) já a mostra quando
recebe `summaries`. São os botões "Revisar o assunto no resumo" (regras de
Questões, §5.4):

- um `SummaryDialog` por resumo, na ordem da correção; com mais de um, cada
  botão leva o título do resumo; sem resumo, nada aparece;
- a janela é o `Dialog` do shadcn: prende o foco, fecha com `Esc`, no
  "Fechar" ou clicando fora, e devolve o foco ao botão;
- o corpo vem de `GET /learn/summaries/:id` (`summaryContentService`, em
  `shared/services`) pelo `useSummaryView`, que só busca com a janela aberta;
  enquanto carrega, a janela mostra o título que a correção já trouxe;
- só leitura: as histórias "Na prática" começam fechadas, e abrir não marca o
  resumo como revisado.
- sem curso, não aparece (regras de Questões, §5.5; D65): a correção chega com
  `summaries: []`, e o componente não desenha nada. A tela não pergunta pelo
  curso: quem decide é o servidor, e `GET /learn/summaries/:id` também recusa
  o aluno sem curso (`CURSO_OBRIGATORIO`).
