# Produto — Regras de Negócio: Início

Decisões de arquitetura: [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md) e adendos; [ADR 0005](../arquitetura/adr/0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md), decisão 2.

## 1. Objetivo

Definir o que o aluno vê no Início (`/home`): a saudação, a meta do dia e a sequência, onde continuar, os flashcards do dia, o caderno de erros da semana, a posição no ranking e o próximo simulado. Cada número diz se é global ou do curso ativo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

## 2. Cabeçalho

### 2.1. Saudação

"Bom dia" das 5h às 11h59, "Boa tarde" das 12h às 17h59 e "Boa noite" no resto do dia, no horário de Brasília, seguido do primeiro nome do aluno.

### 2.2. Curso ativo

Abaixo da saudação, o nome do curso ativo. Num concurso com data de prova, mostra quantos dias faltam ("Faltam 41 dias para a prova"); no dia, "A prova é hoje"; depois da data, nada. Concurso sem data e curso livre não mostram contagem.

## 3. Meta do dia e sequência

### 3.1. Meta do dia

Questões respondidas hoje, de 0h a 23h59 no horário de Brasília, sobre a meta. Contam todas as respostas do aluno, em qualquer curso e de qualquer origem (Questões, caderno, simulado): a meta é global. A meta começa em **20 questões por dia**, e o aluno a ajusta em Minha conta ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.1). Ao chegar na meta, o card diz que a meta do dia foi cumprida, e o número continua subindo.

### 3.2. Sequência

Dias seguidos, até hoje, com ao menos uma questão respondida. Se o aluno ainda não respondeu hoje, a sequência conta até ontem e o card avisa que falta responder hoje para mantê-la. Um dia sem resposta zera a sequência. A sequência é global.

### 3.3. Os últimos 7 dias

O card da meta mostra os últimos 7 dias, de 6 dias atrás até hoje, com o dia da semana de cada um. Dia com ao menos uma questão respondida (o mesmo critério da sequência, §3.2) tem fogo. Dia sem resposta fica sem fogo. Hoje sem resposta ainda aparece como dia em aberto, e não como dia perdido.

O fogo cresce com a sequência: o tamanho dele é o número de dias seguidos até aquele dia, de 1 a 7. Do sétimo dia seguido em diante, o fogo para de crescer e fica igual. Ex.: com 10 dias seguidos até hoje, os 7 dias aparecem com o fogo no tamanho máximo. Com resposta só ontem e hoje, ontem tem o fogo do 1º dia e hoje o do 2º.

Cada dia diz, para quem usa leitor de tela, a data e quantos dias seguidos tinha, ou que não houve resposta.

## 4. Continuar de onde parou

Mostra a última questão que o aluno respondeu em Questões ou num caderno, entre as questões do curso ativo: a disciplina, o assunto e quando foi ("hoje às 20:15", "ontem às 19:40", "há 3 dias"). Com a questão em mais de um assunto, vale o assunto principal ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4). O botão abre Questões filtrada por esse assunto ([regras de Questões](regras-negocio-questoes.md), §3.11). Respostas de simulado não contam, porque o simulado não se retoma por assunto. Sem resposta no curso, o card convida a começar pelas questões do curso.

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

## 10. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §5.
- [Regras do Pomodoro e do botão flutuante](regras-negocio-pomodoro.md).
- [Regras de Flashcards](regras-negocio-flashcards.md), §3 e §4.
- [Regras de Ranking](regras-negocio-ranking.md) e [de conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.
- `plano/PRODUTO.md`, seções 4 e 7.
