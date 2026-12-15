# ADR 0005 — Estudo fora das questões: revisão espaçada, eventos de revisão e quiz corrigido na resposta

|                   |                                                                                                                                                                |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Número do ADR** | 0005                                                                                                                                                           |
| **Título**        | Flashcards com revisão espaçada em caixas, calculada do histórico global; revisões gravadas como eventos; o item do quiz chega sem resposta e corrige no envio |
| **Data**          | 2026-12-14                                                                                                                                                     |
| **Responsável**   | Thiago Santos                                                                                                                                                  |

## Contexto

A F6 traz as três formas de estudo que não são questões: Aprendizado (resumos e mapas), Flashcards e Quiz. O conteúdo é global e o curso só recorta (ADR 0002, decisão 1). O responsável decidiu que os flashcards chegam prontos por curso e que a primeira versão é simples (D12), e que o lote de flashcards do dia começa em 20 e é ajustável pelo aluno (D24). O Início, feito na F3, mostrava o começo do baralho enquanto não havia regra de revisão.

As regras do que o aluno vê estão em [Aprendizado](../../produto/regras-negocio-aprendizado.md), [Flashcards](../../produto/regras-negocio-flashcards.md) e [Quiz](../../produto/regras-negocio-quiz.md).

## Decisão

### 1. A revisão de flashcard é um histórico global de respostas

Cada "sabia" ou "não sabia" vira um registro (`FlashcardReview`: card, `knew`, instante) na atividade do aluno, sem curso, como as respostas às questões. O estado de cada card (caixa, última revisão, dia em que volta) não é guardado: é calculado desse histórico, na ordem do tempo.

### 2. Revisão espaçada em cinco caixas (Leitner)

O card novo não tem caixa; "sabia" sobe uma caixa até a 5, e "não sabia" volta à 1. O card volta depois de 1, 3, 7, 14 ou 30 dias, conforme a caixa, contados do dia civil de Brasília da última revisão. O lote do dia junta os vencidos (do mais atrasado) e os novos (na ordem do baralho), até o limite do dia menos os cards do baralho já revisados hoje. A regra mora numa lib pura (`shared/lib/flashcard-review.lib.ts`), com teste, usada pela rota do Início e pela de Flashcards; ela é a especificação do cálculo no `student-backend`.

### 3. A revisão de resumo é um evento que se desfaz

O registro de resumo revisado (`SummaryReview`) ganha `reviewed`: marcar grava `true`, desmarcar grava `false`, e vale o último registro de cada resumo. O histórico fabricado da demonstração continua válido (o padrão é `true`), e desmarcar um resumo revisado no histórico fabricado não precisa apagar nada.

### 4. O item do quiz chega sem resposta, e a correção vem no envio

Como em Questões (adendo de Questões ao ADR 0002), `GET /quizzes/:id` devolve os itens sem a resposta, a dica, os trechos e as explicações; `POST /quizzes/:id/answers` grava a resposta no histórico global (`QuizAnswer`) e devolve a correção, com os gêmeos (classificar) ou o porquê das outras opções (escolher) e o histórico do aluno no item. A rodada (fila sorteada, ordem das opções, acertos) vive na página e não vai ao servidor; as respostas vão uma a uma, na hora.

### 5. Aprendizado: índice leve, assunto inteiro e busca no servidor

`GET /learn?courseId=` devolve o índice (disciplinas, assuntos, número de resumos e de revisados). `GET /learn/topics/:id?courseId=` devolve os resumos do assunto inteiros e o mapa, com o estado de revisado e quantas questões do curso cada "Treinar" abre. `GET /learn/search?courseId=&q=` procura nos resumos do curso. O resumo ganha `subtopicId`, o subassunto das questões que ele resume, para o "Treinar" filtrar sem depender do título.

### 6. Campos novos com padrão

`flashcardReviews` (padrão vazio), `SummaryReview.reviewed` (padrão `true`), `Summary.subtopicId` e `ClassifyQuizItem.twinIds` entram nos schemas. Os dois primeiros têm padrão: o store da demonstração guardado antes da F6 continua válido, sem trocar a versão. Os dois últimos vêm do gerador da amostra.

## Consequências

- O Início e Flashcards nunca divergem no lote do dia: os dois usam a mesma lib sobre o mesmo histórico.
- Trocar os intervalos das caixas muda a hora de volta de todos os cards de uma vez, sem migração, porque nada do estado é guardado. O custo é ler o histórico de revisões do aluno a cada consulta, que o backend resolve com um índice em (aluno, card).
- Um card em dois cursos volta no mesmo dia nos dois baralhos.
- A ida ao servidor a cada item do quiz é o preço de não entregar a resposta na listagem.
- O limite do lote é uma constante até a F7, que o leva para as preferências do aluno (D24).

## Alternativas consideradas

- **Estado do card guardado (caixa e data de volta):** consulta mais barata, mas duplica o histórico e pode divergir dele, como o progresso do caderno (ADR 0004, decisão 2).
- **SM-2 (o algoritmo do Anki), com fator de facilidade:** mais fino, mas pede quatro botões de resposta e contradiz o "sabia ou não sabia" simples de propósito (D12).
- **Revisão de flashcard por curso:** o mesmo card teria dois históricos, contra a regra central (ADR 0002, decisão 1).
- **Quiz com a resposta na listagem:** dispensa a ida ao servidor, mas entrega a resposta a quem só abriu o quiz, ao contrário de Questões.
- **Busca de resumos no navegador:** dispensa a rota, mas obriga a baixar todos os resumos do curso para buscar.

## Adendo (2026-12-15) — quatro botões com sm-2 simplificado, e as revisões antigas valem como caixas

Na Parada 2, o responsável trocou o "sabia ou não sabia" por quatro botões, como o Anki (D29): Errei, Difícil, Bom e Fácil, cada um mostrando quando o card volta. A decisão 2 (cinco caixas) fica substituída; a decisão 1 (estado calculado do histórico global) continua. As regras estão em [Flashcards](../../produto/regras-negocio-flashcards.md), §3.5 a §3.8 e §5.6 a §5.8.

### Decisão

- `FlashcardReview` ganha `grade` (`again`, `hard`, `good` ou `easy`), com padrão `null` para as revisões gravadas antes. `knew` continua no registro e vale `grade !== 'again'`: o Desempenho e o resumo da sessão seguem lendo o mesmo campo.
- O estado do card, ainda calculado do histórico na ordem do tempo, passa a ser intervalo, fator de facilidade (2,5 no começo, mínimo 1,3) e acertos seguidos desde o último Errei. A revisão com `grade` segue o SM-2 simplificado das regras (§3.5); a revisão sem `grade` segue a regra antiga convertida em intervalo (§3.8): "não sabia" vale Errei, "sabia" leva ao intervalo da caixa seguinte. O dia de volta dos cards já revisados não muda.
- `POST /flashcards/:id/reviews` recebe `{ grade }` e devolve o estado novo com `nextIntervals` (os dias de cada botão na próxima revisão). Cada card da sessão chega com `nextIntervals`: a tela só mostra o número, e a conta fica na lib (`shared/lib/flashcard-review.lib.ts`), que segue sendo a especificação do `student-backend`.

### Consequências

- O store da demonstração guardado antes continua válido, sem trocar a versão e sem regravar nada: a conversão acontece na leitura.
- "Rever os que errei" usa os `nextIntervals` devolvidos pela revisão, e não os da fila do começo, porque o card errado recomeçou.
- Trocar os números do SM-2 muda a hora de volta de todos os cards de uma vez, como antes com as caixas.

### Alternativas consideradas

- **Regravar o histórico antigo com `grade`** ("sabia" como Bom): pede versão nova do store e mudaria o dia de volta de cards já agendados.
- **Recomeçar todos os cards:** simples, mas o aluno perderia o progresso.
- **Calcular os intervalos dos botões na tela:** dispensa um campo, mas tira a regra do servidor, que é o contrato.

## Adendo (2026-12-15) — o limite do dia vale só para os cards novos

Também na Parada 2, o responsável decidiu que o limite diário do aluno vale só para os cards novos (D32): quem acumulou revisões vencidas precisa revê-las, e um teto único escondia parte delas. As regras estão em [Flashcards](../../produto/regras-negocio-flashcards.md), §4.5 e §4.6.

### Decisão

- O lote do dia (`buildDailyBatch`) junta todos os vencidos, sem teto, e os novos até o limite menos os cards do baralho vistos pela primeira vez hoje (a primeira revisão do card no histórico global caiu hoje). Revisar de novo um card antigo não desconta do limite.
- O lote devolve a divisão: `GET /flashcards` ganha `reviewToday` e `newToday` (somam `remainingToday`), e `GET /me/home` ganha os mesmos dois campos no card de flashcards.
- A preferência continua `flashcardsPerDay` (ADR 0006), agora lida como "cards novos por dia". Não muda o nome do campo, para não trocar o contrato nem o store.

### Consequências

- O lote pode passar do limite em dias com muitos vencidos; a tela mostra a divisão para o aluno entender o número.
- Diminuir o limite tira só os novos: os vencidos do dia continuam.

### Alternativas consideradas

- **Limite separado para revisões:** mais controle, mas deixa cards vencidos para trás sem o aluno ver, que é o problema a resolver.

## Adendo (2026-12-15) — errei e difícil em aprendizado voltam em minutos, e a revisão diz a regra

Depois da Parada 2, o responsável decidiu que o "Errei" faz o card voltar em 15 minutos, para qualquer card, e que o "Difícil" de um card em aprendizado volta em 25 (D43, que substitui a premissa J4, "volta amanhã"). As regras estão em [Flashcards](../../produto/regras-negocio-flashcards.md), §3.9 a §3.11, §4.7, §5.9 e §5.10.

### Decisão

- O estado do card, ainda calculado do histórico (decisão 1), ganha os **passos em minutos**: o card em aprendizado (novo, ou com zero acertos seguidos) tem Errei 15 min, Difícil 25 min, Bom 3 dias e Fácil 5 dias; o card em revisão tem Errei 15 min (fator −0,20, volta ao aprendizado) e os outros três no SM-2 do adendo anterior. O card vence num instante (`dueAt`): a última revisão mais os minutos, ou 0h de Brasília do dia de volta. O lote do dia (`buildDailyBatch`) recebe o instante, e não só o dia.
- `FlashcardReview` ganha `learningSteps` (padrão `false`): a revisão gravada com a regra nova leva `true`; a que não tem o campo segue a regra do adendo anterior (Errei 1 dia, Difícil 2 dias no card novo). Nada é regravado, e o dia de volta dos cards já agendados não muda.
- O intervalo deixa de ser um número de dias no contrato: `nextIntervals` e o intervalo devolvido pela revisão são `{ unit: 'minutes' | 'days', value }`, e a revisão devolve também `dueAt`. `GET /flashcards` e o card de flashcards de `GET /me/home` ganham `returningCount` e `nextReturnAt` (os cards que voltam em minutos e ainda não venceram), para a tela dizer a hora e se atualizar quando ela chega.
- A sessão segue na página: guarda os cards que voltam, com o `dueAt` que a revisão devolveu, e os põe de volta na fila quando vencem. Nada da sessão vai ao servidor além das revisões.

### Consequências

- Um card errado pode voltar várias vezes no mesmo dia; o lote cresce com eles, mas eles não contam no limite de novos.
- A tela depende do relógio do aparelho para saber quando o card venceu; o servidor só devolve o instante. Um relógio adiantado faz o card voltar antes na sessão, e a revisão adiantada conta igual (§3.5), como já valia para "Estudar este assunto".
- As revisões dos dois esquemas convivem no histórico de um mesmo card, cada uma pela própria regra.

### Alternativas consideradas

- **Ler as revisões antigas pela regra nova:** dispensa o campo, mas mudaria o dia de volta de cards já agendados (o Difícil de ontem num card novo, que voltaria amanhã, já estaria vencido).
- **Guardar o estado do card no servidor:** dispensa o cálculo, mas é a alternativa já recusada na decisão 1.

## Adendo (2026-12-15) — o resumo sobe para shared e abre numa janela a partir da correção

O responsável pediu que a correção da questão tenha o botão que abre o resumo do assunto numa janela, como o "Revisar o assunto no resumo" do simulador antigo (decisão D44 do plano). Questões e Simulados não podem importar o Aprendizado. As regras estão em [Questões](../../produto/regras-negocio-questoes.md), §5.4, [Simulados](../../produto/regras-negocio-simulados.md), §7.4, e [Aprendizado](../../produto/regras-negocio-aprendizado.md), §3.6.

### Decisão

- O desenho do corpo do resumo (ideia, seções com pontos e tabelas, trecho da lei, doutrina, "Na prática", pegadinhas e "Para lembrar") sobe para `shared/components/summary-content`, com o namespace de tradução `summaryContent`. O Aprendizado passa a usá-lo; o cabeçalho da sanfona e as ações ("Treinar", "Marcar como revisado") continuam no Aprendizado.
- A correção leva a lista leve dos resumos da questão: `summaries: [{ id, title, topicName }]` na resposta de `POST /questions/:id/answers` e em cada correção de `GET /mock-exam-attempts/:id`. A escolha fica em `shared/lib/question-summaries.lib.ts`, com teste: para cada assunto da questão, o principal primeiro, os resumos do assunto que correspondem a um subassunto da questão, ou, sem correspondência, os resumos do assunto; só os de cursos do aluno; sem repetir.
- O corpo do resumo vem de `GET /learn/summaries/:id`, sem curso (o conteúdo é global, decisão 1 do ADR 0002), recusado com 404 para resumo fora dos cursos do aluno. Ele não traz revisado nem "Treinar": a janela é só leitura. A janela só busca ao abrir.

### Consequências

- A correção de Questões e a de Simulados mudam de contrato juntas; o caderno resolve pela tela de Questões e ganha o botão sem mudança própria.
- Os atalhos de teclado de Questões já esperam uma janela aberta (`[role="dialog"]`): com o resumo aberto, as letras e o Enter não marcam nem respondem.

### Alternativas consideradas

- **Mandar o resumo inteiro na correção:** dispensa a segunda consulta, mas pesa em cada resposta, também quando o aluno não abre a janela.
- **Abrir o Aprendizado em outra aba:** tira o aluno da sessão, que é o que o simulador antigo evitava.

## Adendo (2026-12-16) — as revisões de antes da d43 passam a valer pela regra dos minutos

O responsável decidiu que as revisões feitas antes da D43 também valem pela regra nova (decisão D50 do plano, que muda a premissa L10). As regras estão em [Flashcards](../../produto/regras-negocio-flashcards.md), §3.12.

### Decisão

- `applyReview` (`shared/lib/flashcard-review.lib.ts`) aplica `applyGrade` a toda revisão com botão, com ou sem `learningSteps`; o "não sabia" das revisões sem botão vale o Errei da regra nova, sem mudar o fator; o "sabia" continua na caixa seguinte. A conversão é determinística e acontece ao calcular o estado, como as outras.
- `learningSteps` continua no registro e no contrato (padrão `false`), gravado `true` pela rota de revisão: o store não perde nada, e a informação de qual regra valia fica para auditoria, mas deixou de mudar a conta. `applyDayGrade` fica só como a parte em dias de `applyGrade`.
- O histórico fabricado do demo é gerado pela mesma `applyGrade`: os passos em minutos se repetem na mesma noite, até o card sair do aprendizado ou até quatro passos seguidos.

### Consequências

- Cards já agendados podem mudar de dia; o caso que o aluno nota é o card errado antes, que volta vencido já hoje.
- O estado do card depende só da sequência de botões e dos instantes: o `student-backend` não precisa guardar a versão da regra para calcular.

### Alternativas consideradas

- **Regravar as revisões antigas com `learningSteps: true`:** daria o mesmo resultado, mas mexeria no histórico, e a regra do projeto é calcular na leitura.

## Adendo (2026-12-16) — o quiz marca, corta e confirma, com as alternativas compartilhadas

O responsável pediu que o item do quiz se responda como uma questão: marcar e cortar antes, e a correção só na confirmação (decisão D64 do plano). As regras estão em [Quiz](../../produto/regras-negocio-quiz.md), §5.6 e §5.7.

### Decisão

- A decisão 4 continua: o item chega sem resposta, e o `POST /quizzes/:id/answers` só sai no "Responder", com a resposta marcada. A rota não muda.
- A rodada (`features/quiz/lib/quiz-run.lib.ts`) ganha o rascunho do item na tela (a marcada e as cortadas), que zera ao passar ao próximo. Fica só na página, como a fila e a ordem das opções.
- As respostas do quiz passam a ser a lista de alternativas de `shared/components/question-view`, com os efeitos da D63. A lista ganha a tecla de cada resposta (`letters`, no classificar as letras das listas), e o "Responder" com o aviso de marcar uma sobe para `shared` (`AnswerSubmitBar`), usado por Questões e pelo Quiz.
- Os leitores de teclas do quiz devolvem também o corte (`Shift`), no formato dos atalhos de Questões; o hook compartilhado mantém as exceções de campo de texto e de janela aberta.

### Consequências

- Questões, cadernos, simulados e o Quiz têm o mesmo visual e o mesmo comportamento de alternativa; um ajuste no componente vale para todos.
- O botão próprio do quiz (`QuizOptions`) sai; a lista compartilhada empilha as respostas uma por linha, também as listas do classificar.

## Referências

- [ADR 0002](0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), decisões 1 e 6 e o adendo de Questões.
- [ADR 0004](0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md), decisão 2.
- [Regras de negócio: Aprendizado](../../produto/regras-negocio-aprendizado.md), [Flashcards](../../produto/regras-negocio-flashcards.md) e [Quiz](../../produto/regras-negocio-quiz.md).
- [Regras de negócio: Início](../../produto/regras-negocio-inicio.md), §5.
- `old-project/entregas/simulador/js/resumo.js` e `quiz.js`.
