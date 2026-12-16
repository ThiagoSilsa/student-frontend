# Produto — Regras de Negócio: Início

Decisões de arquitetura: [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md) e adendos (o de 2026-12-16 trata do novo Início); [ADR 0005](../arquitetura/adr/0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md), decisão 2.

## 1. Objetivo

Definir o que o aluno vê no Início (`/home`): a saudação, a meta do dia e a sequência, onde continuar, os flashcards do dia, o caderno de erros da semana, a posição no ranking e o próximo simulado. Cada número diz se é global ou do curso ativo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

Desde 16/12/2026 (decisões D53 a D57 do plano), o Início começa pelo curso ativo e pela próxima ação (§2.3 a §2.6 e §4.1), com as datas importantes ao lado (§2.7 a §2.9) e o ritmo da semana logo abaixo (§3.4 a §3.6); o aluno sem curso ativo vê um Início próprio (§2.6); e tudo conta no relógio real (§9.1).

## 2. Cabeçalho

### 2.1. Saudação

"Bom dia" das 5h às 11h59, "Boa tarde" das 12h às 17h59 e "Boa noite" no resto do dia, no horário de Brasília, seguido do primeiro nome do aluno.

### 2.2. Curso ativo

**Em parte substituída pelo §2.7** (D54): a contagem até a prova saiu do cabeçalho para o card "Datas importantes". O cabeçalho mostra só o nome do curso ativo, ou "Nenhum curso escolhido" (§2.6).

Abaixo da saudação, o nome do curso ativo. Num concurso com data de prova, mostra quantos dias faltam ("Faltam 41 dias para a prova"); no dia, "A prova é hoje"; depois da data, nada. Concurso sem data e curso livre não mostram contagem.

### 2.3. O card do curso ativo

O primeiro card do Início é o do curso ativo (decisão D53 do plano). Ele mostra:

- o nome do curso e, abaixo, o cargo e o órgão do concurso;
- a situação do edital (§2.4), em destaque, com ícone e texto;
- a banca, as vagas (as imediatas e, quando o edital prevê, o cadastro de reserva: "200 + 250 em cadastro de reserva"), o salário inicial e o número do edital;
- o tamanho do curso: quantas disciplinas e quantos assuntos o recorte do curso cobre ("8 disciplinas · 20 assuntos"), contados pela classificação global ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4), e não pelas seções do edital (**substituído pelo §2.12**, D66: as disciplinas são as seções do edital);
- a próxima ação (§4.1).

Cada dado que o curso não tem some do card, em vez de aparecer vazio. Os dados vêm do cadastro do curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §2.4).

### 2.4. Situação do edital

A situação sai das datas do curso e de hoje, em dias de Brasília (§9.1), nesta ordem (a primeira que vale):

1. **Prova adiada**, quando o curso marca a prova como adiada;
2. **Prova realizada**, depois do dia da prova;
3. **Prova hoje**, no dia da prova;
4. **Inscrições abertas**, do primeiro ao último dia das inscrições, os dois inclusive;
5. **Inscrições encerradas**, depois do último dia das inscrições e antes da prova;
6. **Edital publicado**, do dia da publicação até o começo das inscrições;
7. **Pré-edital**, antes da publicação do edital ou sem data de publicação.

### 2.5. Curso livre

O curso livre não é um concurso: o card mostra o nome, o tamanho do curso e a próxima ação, sem situação, banca, vagas, salário e edital, e o card "Datas importantes" não aparece.

### 2.6. Sem curso ativo

O aluno pode estar sem curso ativo (decisão D57 do plano: o aluno não é obrigado a ter curso; hoje, o estado aparece quando o curso ativo se perde ou o endereço o pede). Para o Início, é um estado normal, e não um erro:

- o cabeçalho diz "Nenhum curso escolhido";
- no lugar do card do curso e das datas, um convite para escolher o curso pretendido, com o botão "Escolher curso", que abre a escolha de cursos ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.5). O texto diz o que o curso traz (os dados do concurso, as datas da prova, os flashcards do dia, o ranking e o próximo simulado) e que dá para estudar sem curso: as respostas, o ritmo e o caderno de erros contam do mesmo jeito;
- a próxima ação usa o último assunto respondido em qualquer curso (§4.2);
- "Seu ritmo" (§3.4) e o caderno de erros (§6) aparecem, porque são globais;
- os flashcards do dia, o ranking e o próximo simulado não aparecem, porque dependem do curso (§5, §7 e §8).

### 2.7. Datas importantes

Ao lado do card do curso, num concurso, o card "Datas importantes" (decisão D54 do plano) mostra a data da prova, com o dia da semana, e a contagem até ela, em dias de Brasília no relógio real (§9.1):

- antes da prova, "Faltam N dias" ("Falta 1 dia" na véspera);
- no dia, "É hoje";
- depois do dia, "Prova realizada";
- com a prova adiada, "Prova adiada" no lugar da data e da contagem, sem nova data;
- sem data e sem adiamento, "Data da prova ainda não divulgada".

Abaixo, uma linha curta lembra que as datas são as do cronograma do edital e podem mudar por retificação.

### 2.8. Linha do tempo do concurso

O mesmo card mostra a linha do tempo do concurso em quatro etapas, nesta ordem: **Concurso autorizado**, **Edital publicado**, **Inscrições** (do primeiro ao último dia) e **Prova**. Cada etapa tem a data, quando o curso a tem, e um estado:

- **concluída**: a data dela já passou (para as inscrições, o último dia) ou uma etapa seguinte já começou. Uma etapa concluída sem data diz "Data não informada";
- **atual**: a primeira etapa que não está concluída. Ela fica em destaque, com o texto "Agora" (ou "Próxima", quando a data dela ainda não chegou) para não depender da cor;
- **a seguir**: as que vêm depois da atual.

Com a prova adiada, a etapa da prova nunca conclui e diz "Adiada". Depois da prova, todas estão concluídas e nenhuma fica em destaque. Para quem usa leitor de tela, cada etapa diz o nome, a data e o estado.

### 2.9. Prova adiada ou sem data

Uma prova adiada não tem data no curso: o card diz "Prova adiada" (§2.7), a situação do edital é "Prova adiada" (§2.4) e a linha do tempo mostra as etapas que já aconteceram. Quando a equipe cadastrar a nova data e tirar a marca de adiada, a contagem volta.

### 2.10. Sem curso, com o resto do app sem curso

**Substituída pelo §2.11** (D65): sem curso, os flashcards do dia e "Estudar" não aparecem.

O §2.6 valia quando só o Início funcionava sem curso. Desde a rodada 5 da D57 (16/12/2026), o resto do app também funciona sem curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4), e isso muda o último item do §2.6 em parte:

- os **flashcards do dia** (§5) aparecem também sem curso, com o lote do dia do baralho do catálogo inteiro ([regras de Flashcards](regras-negocio-flashcards.md), §2.5) **(premissa)**;
- o ranking e o próximo simulado continuam escondidos sem curso, porque são de um curso;
- "Estudar" da próxima ação (§4.2) abre o Aprendizado sem curso, sobre todo o catálogo ([regras de Aprendizado](regras-negocio-aprendizado.md), §2.6);
- o texto do convite deixa de citar os flashcards entre o que o curso traz.

### 2.11. Sem curso, sem flashcards do dia e sem "Estudar"

Desde a decisão D65 do plano (16/12/2026), que substitui o §2.10 e desfaz a premissa Q6, Aprendizado e Flashcards pedem um curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.17). Sem curso, o Início volta ao §2.6:

- os **flashcards do dia** (§5) não aparecem, como o ranking e o próximo simulado;
- a próxima ação (§4.2) mostra só **"Resolver questões"**; "Estudar" não aparece, e o texto sem resposta convida a começar pelas questões;
- o convite (§2.6) diz que o curso traz os dados do concurso, as datas da prova, os flashcards do dia, o ranking e o próximo simulado, e que sem curso dá para resolver questões e montar cadernos sobre todo o catálogo, enquanto Aprendizado, flashcards, quiz, simulados e ranking pedem um curso.
- **API:** `GET /me/home` sem `courseId` traz `flashcards: null` e `continueStudying.hasLearn: false`.

### 2.12. O curso pelo edital

Desde a decisão D66 do plano (16/12/2026) ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18), o Início segue o edital do curso ativo:

- o **tamanho do curso** (§2.3) conta as disciplinas como as seções do edital que cobram algum assunto, e os assuntos como os que o edital cobra ("8 disciplinas · 21 assuntos");
- a **próxima ação** (§4.1) mostra a disciplina do edital do assunto.

## 3. Meta do dia e sequência

### 3.1. Meta do dia

Questões respondidas hoje, de 0h a 23h59 no horário de Brasília, sobre a meta. Contam todas as respostas do aluno, em qualquer curso e de qualquer origem (Questões, caderno, simulado): a meta é global. A meta começa em **20 questões por dia**, e o aluno a ajusta em Minha conta ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.1). Ao chegar na meta, o card diz que a meta do dia foi cumprida, e o número continua subindo.

### 3.2. Sequência

Dias seguidos, até hoje, com ao menos uma questão respondida. Se o aluno ainda não respondeu hoje, a sequência conta até ontem e o card avisa que falta responder hoje para mantê-la. Um dia sem resposta zera a sequência. A sequência é global.

### 3.3. Os últimos 7 dias

O card da meta mostra os últimos 7 dias, de 6 dias atrás até hoje, com o dia da semana de cada um. Dia com ao menos uma questão respondida (o mesmo critério da sequência, §3.2) tem fogo. Dia sem resposta fica sem fogo. Hoje sem resposta ainda aparece como dia em aberto, e não como dia perdido.

O fogo cresce com a sequência: o tamanho dele é o número de dias seguidos até aquele dia, de 1 a 7. Do sétimo dia seguido em diante, o fogo para de crescer e fica igual. Ex.: com 10 dias seguidos até hoje, os 7 dias aparecem com o fogo no tamanho máximo. Com resposta só ontem e hoje, ontem tem o fogo do 1º dia e hoje o do 2º.

Cada dia diz, para quem usa leitor de tela, a data e quantos dias seguidos tinha, ou que não houve resposta.

**Substituída pelo §3.4 e pelo §3.5** (D55): o fogo saiu do Início.

### 3.4. Seu ritmo

O card da meta do dia e da sequência virou **"Seu ritmo"** (decisão D55 do plano). Ele é global, como a meta (§3.1), e mostra:

- as questões respondidas hoje;
- a taxa de acerto e a de erro de hoje, cada uma com a contagem ("87% de acerto · 61 acertos", "13% de erro · 9 erros"). As duas taxas somam 100%. Sem resposta hoje, as taxas mostram "—";
- o progresso da meta do dia (§3.1), com a barra e quantas questões faltam, ou "Meta do dia cumprida";
- a semana de segunda a domingo (§3.5);
- a sequência, em texto discreto (§3.6);
- o link "Ver desempenho", que abre Desempenho. "Resolver questões" fica na próxima ação (§4.1), para não repetir o botão.

### 3.5. A semana de segunda a domingo

O gráfico do card é a **semana corrente, fixa, de segunda a domingo**, em dias de Brasília no relógio real (§9.1), a mesma semana do caderno de erros e do ranking. Cada dia é uma barra com as questões respondidas nele, em qualquer curso e de qualquer origem (o mesmo critério do §3.1), empilhada em acertos (verde, embaixo) e erros (vermelho, em cima), com as cores validadas do Desempenho ([regras de Desempenho](regras-negocio-desempenho.md), §4.13). O total do dia fica escrito acima da barra.

- Hoje fica em destaque: o nome do dia em negrito e o fundo da coluna marcado.
- Dia que já passou sem resposta mostra "0" e nenhuma barra.
- Dia que ainda não chegou fica vazio: sem barra e sem número, para não parecer um dia sem estudo.
- Na segunda-feira às 0h de Brasília, a semana recomeça vazia; a semana anterior não aparece no card (ela está no Desempenho).

A escala das barras é a do dia com mais respostas na semana. Acima do gráfico, o total da semana ("42 questões nesta semana"). A legenda tem ícone e texto (o visto para acertos, o X para erros). **A linha de leitura abaixo do gráfico está substituída pelo §3.7** (D58): abaixo do gráfico, uma linha dizia o dia, o total, os acertos e os erros: de hoje, por padrão, e do dia sob o mouse, em foco ou tocado, sem tooltip, como o centro da rosca do Desempenho ([regras de Desempenho](regras-negocio-desempenho.md), §4.14); no lugar dela, a caixinha acima da barra. Para quem usa leitor de tela, cada dia do gráfico tem um texto com os mesmos números (o dia, o total, os acertos e os erros), e os dias que ainda não chegaram dizem isso.

### 3.6. A sequência em texto

A sequência (§3.2) continua contada como antes e aparece no card como uma linha discreta, sem fogo: "5 dias seguidos com questões" e, sem resposta hoje com sequência em andamento, "Responda hoje para manter a sequência". Sem sequência, a linha não aparece.

### 3.7. A caixinha do dia, acima da barra

Desde a decisão D58 do plano (16/12/2026), que muda a premissa P7, o gráfico da semana (§3.5) tem uma **caixinha flutuante acima da barra** do dia, no lugar da linha de leitura abaixo do gráfico, que sai da tela:

- **O que diz:** o dia ("terça-feira, 15 de dez."), o total ("12 questões"), os acertos e os erros, cada um com o ícone da legenda (o visto e o X) e o número escrito. Dia que já passou sem resposta diz "nenhuma questão"; dia que ainda não chegou diz "ainda não chegou".
- **Onde fica:** acima do total escrito no topo da barra, sem cobri-lo; nos dias sem barra, acima do "0" ou da base do dia. Nas pontas da semana, a caixinha se alinha pelo lado de dentro (segunda e terça pela esquerda da coluna, sábado e domingo pela direita) para ficar dentro do cartão, também no celular.
- **Quando aparece:** com o mouse sobre a coluna do dia; com o foco do teclado na coluna (cada dia é uma parada do Tab); com o toque ou o clique na coluna, e fica até tocar fora. O mouse que sai de uma coluna não apaga a caixinha do dia em foco: a caixinha volta ao dia em foco. `Esc` fecha a caixinha.
- **Leitor de tela:** cada coluna continua com o texto inteiro do dia (§3.5), e a caixinha, que repete esse texto, fica escondida do leitor de tela. Não há linha de leitura só para o leitor de tela: o texto de cada coluna basta.
- **Dia sem resposta, sem barra:** o dia que passou sem resposta mostra só o "0", e o que ainda não chegou fica vazio, sem traço na base (§3.5). A base do gráfico é a linha dos nomes dos dias.

## 4. Continuar de onde parou

**Substituída pelo §4.1** (D53): o "Continuar de onde parou" virou a próxima ação, dentro do card do curso, com dois caminhos.

Mostra a última questão que o aluno respondeu em Questões ou num caderno, entre as questões do curso ativo: a disciplina, o assunto e quando foi ("hoje às 20:15", "ontem às 19:40", "há 3 dias"). Com a questão em mais de um assunto, vale o assunto principal ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4). O botão abre Questões filtrada por esse assunto ([regras de Questões](regras-negocio-questoes.md), §3.11). Respostas de simulado não contam, porque o simulado não se retoma por assunto. Sem resposta no curso, o card convida a começar pelas questões do curso.

### 4.1. Próxima ação

A próxima ação fica no card do curso (§2.3), abaixo dos dados. O assunto é o mesmo de antes: o da última questão respondida em Questões ou num caderno, entre as questões do curso ativo, com o assunto principal e sem as respostas de simulado. O card mostra a disciplina, o assunto e quando foi, e dois botões:

- **"Resolver questões"**: abre Questões filtrada por esse assunto ([regras de Questões](regras-negocio-questoes.md), §3.11, com os filtros em lista da D36);
- **"Estudar"**: abre Aprendizado nesse assunto ([regras de Aprendizado](regras-negocio-aprendizado.md)), com a disciplina dele aberta. Se o assunto não tem resumo nem mapa no curso, abre Aprendizado na lista do curso.

Sem resposta no curso, a próxima ação convida a começar: "Resolver questões" abre Questões sem filtro e "Estudar" abre Aprendizado.

### 4.2. Próxima ação sem curso

**Em parte substituída pelo §2.11** (D65): sem curso, só "Resolver questões".

Sem curso ativo (§2.6), o assunto é o da última questão respondida em Questões ou num caderno, em qualquer curso, com as mesmas regras do §4.1. Sem nenhuma resposta, o card convida a começar por Questões.

## 5. Flashcards do dia

O baralho do curso ativo dá um lote de até **20 cards por dia**, número que o aluno ajusta em Minha conta ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.2), como a meta. O card mostra quantos cards há para hoje e o tamanho do baralho, e abre Flashcards. Curso sem flashcard diz que o curso ainda não tem flashcards.

### 5.1. O lote segue a revisão espaçada

Os cards para hoje são os que faltam do lote do dia, pela revisão espaçada de Flashcards ([regras de Flashcards](regras-negocio-flashcards.md), §3 e §4): os vencidos e os novos, até o limite menos os cards do baralho já revisados hoje. O número desce a cada card revisado. Com o lote do dia concluído, o card diz isso e quantos cards foram revisados hoje.

### 5.2. Só os novos têm limite

Desde a decisão D32, o limite do aluno vale só para os cards novos, e todos os cards vencidos entram ([regras de Flashcards](regras-negocio-flashcards.md), §4.5). O card mostra o total de cards para hoje e a divisão "x para revisar · y novos" (§4.6 das mesmas regras). O resto do §5 e do §5.1 vale com essa conta.

### 5.3. O card que volta em minutos

Desde a D43, o card errado volta em 15 minutos, e o Difícil de um card em aprendizado, em 25 ([regras de Flashcards](regras-negocio-flashcards.md), §3.9). Quando ele vence, entra no "para revisar" do card do Início, e o número sobe sozinho, sem recarregar. Antes disso, o card diz quantos cards ainda voltam e a hora do próximo ("1 card volta às 14h15"), também quando o lote está concluído (§4.7 das mesmas regras).

## 6. Caderno de erros da semana

O caderno de erros é global (§3.1 de cursos e recorte). O card mostra o caderno da semana passada (de segunda a domingo, no horário de Brasília): quantas questões ele tem, sem repetir, e as datas da semana. Semana passada sem erro não tem caderno, e o card diz isso. O card também mostra quantas questões o aluno já errou na semana em andamento, que formam o caderno do próximo domingo à noite. O botão abre Cadernos, na aba dos cadernos de erros ([regras de Cadernos](regras-negocio-cadernos.md), §5 e §6.1).

## 7. Posição no ranking

O ranking é semanal e do curso ativo. O card mostra a parcial da semana em andamento: a posição do aluno entre os alunos do curso, quantos alunos há e quantos acertos ele tem na semana nas questões do curso. O critério é o número de acertos, com desempate pela taxa de acerto (D21); empate nos dois divide a posição ([regras de Ranking](regras-negocio-ranking.md), §3). Quando não é o primeiro, o card diz quantos acertos faltam para alcançar a posição de cima. O botão abre Ranking.

### 7.1. Relógio do ranking

A parcial do card é contada no relógio real, como a página de Ranking, e não no relógio da demonstração: uma resposta dada agora entra na parcial na próxima vez que o Início carregar.

## 8. Próximo simulado

O próximo simulado é o primeiro simulado do curso ativo, na ordem do curso, que o aluno ainda não fez: nome, número de questões e duração. Se o aluno fez todos, o card mostra a nota do último simulado entregue no curso. Curso sem simulado diz que o curso ainda não tem simulado. O botão abre o próximo simulado, nas regras de antes de começar ([regras de Simulados](regras-negocio-simulados.md), §3); sem próximo, abre Simulados.

## 9. Carregamento e erro

Enquanto o Início carrega, cada card mostra o contorno do conteúdo. Se a carga falhar, a página mostra o erro e o botão "Tentar de novo". Trocar de curso recarrega os cards do curso e mantém os globais.

### 9.1. Relógio do Início

Desde a D56 (que adiantou a D31), **o Início inteiro conta no relógio real**, em dias de Brasília: a meta do dia, as taxas de hoje, a semana de segunda a domingo, a sequência, a contagem até a prova, a situação do edital, a linha do tempo, o caderno de erros, os flashcards (§5.1) e o ranking (§7.1). São as mesmas contas de Flashcards, Desempenho e Ranking: uma resposta dada às 23h50 conta no dia dela, e às 0h o Início já está no dia seguinte.

### 9.2. A ordem dos cards

No alto, o card do curso com a próxima ação (ou o convite do §2.6) e, ao lado, as datas importantes; logo abaixo, "Seu ritmo", ao lado dos flashcards do dia; depois, o caderno de erros, o ranking e o próximo simulado. Sem o card das datas (curso livre), o card do curso ocupa a linha inteira. No celular, os cards ficam em uma coluna, na mesma ordem.

### 9.3. A virada do dia com a página aberta

Com o Início aberto na virada do dia (0h de Brasília), a página pede os números de novo sozinha: hoje passa para o dia seguinte, a barra de hoje muda de dia e, na segunda-feira, a semana recomeça. Voltar ao Início depois de responder questões também traz os números novos.

## 10. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §5.
- [Regras do Pomodoro e do botão flutuante](regras-negocio-pomodoro.md).
- [Regras de Flashcards](regras-negocio-flashcards.md), §3 e §4.
- [Regras de Ranking](regras-negocio-ranking.md) e [de conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.
- [Regras de Desempenho](regras-negocio-desempenho.md), §4.13 (as cores de acertos e erros) e [de Aprendizado](regras-negocio-aprendizado.md).
- `plano/PRODUTO.md`, seções 4 e 7.
