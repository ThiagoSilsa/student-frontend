# Produto — Regras de Negócio: Ranking

Decisões de arquitetura: [ADR 0004](../arquitetura/adr/0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md) e adendos (o adendo do ranking em especial).

## 1. Objetivo

Definir o ranking semanal (`/ranking`): quem entra, o critério, a semana em andamento e as fechadas, e o que o aluno vê. O card do Início mostra a parcial da semana com as mesmas regras ([regras do Início](regras-negocio-inicio.md), §7).

## 2. Escopo

### 2.1. Por curso

O ranking é do curso ativo: trocar de curso troca o ranking. Entram todos os alunos matriculados no curso, inclusive quem não respondeu nada na semana (com zero).

### 2.2. A semana

A semana vai de segunda 0h a domingo 23h59min59s, no horário de Brasília, esteja o aluno onde estiver. A semana em andamento é contada no relógio real.

### 2.3. Sem curso

O ranking compara os alunos de um curso (§2.1), e não existe sem curso (D57; [cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). Sem curso ativo, a página Ranking mostra o estado de escolher curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.14): "O ranking é de um curso", com o motivo e o botão "Escolher curso". O item do menu continua lá. Escolhido um curso, a página mostra o ranking dele, na semana do endereço.

`GET /ranking` sem `courseId` responde 400 com o código `CURSO_OBRIGATORIO`.

## 3. Critério

### 3.1. Acertos na semana

O placar de um aluno numa semana é o número de acertos nas questões do curso, de qualquer origem (Questões, caderno, simulado). Uma questão que está em dois cursos conta nos dois rankings. Toda resposta conta, também a segunda resposta à mesma questão **(premissa)**.

### 3.2. Desempate

Empate em acertos: fica na frente quem tem a maior taxa de acerto na semana (acertos sobre respostas). Sem resposta, a taxa é zero.

### 3.3. Empate nos dois

Alunos com os mesmos acertos e a mesma taxa dividem a posição, e a posição seguinte pula: dois alunos em 3º, o próximo é o 5º. Dentro do empate, a lista segue a ordem do nome.

### 3.4. Quanto falta para subir

Quando o aluno não é o primeiro, o ranking diz quantos acertos faltam para alcançar o placar do aluno logo acima (ao menos 1).

## 4. Semanas

### 4.1. Em andamento e fechadas

O aluno escolhe entre a semana em andamento e as **doze anteriores** (D30; até a Parada 2, eram quatro). A semana em andamento é **parcial**: muda a cada resposta, e a tela diz quando ela fecha (domingo, 23h59). A semana anterior fecha na virada de domingo para segunda, 0h de Brasília, junto com o caderno de erros semanal ([regras de Cadernos](regras-negocio-cadernos.md), §5).

### 4.2. A semana fechada não muda

O ranking de uma semana fechada é uma foto: ele não muda depois do fechamento. Um simulado vencido no domingo à noite é entregue no prazo antes do fechamento, e as respostas dele contam na semana do prazo.

### 4.3. Semana pedida fora da lista

Uma semana que não é a em andamento nem uma das doze anteriores (ou um endereço com uma data que não é segunda-feira) abre a semana em andamento.

### 4.4. Semana sem resposta do aluno

Numa semana em que o aluno não respondeu nada, ele aparece com zero acertos e sem taxa (§2.1), na posição que o zero dá, e o ranking diz quantos acertos faltavam para subir. É o que acontece nas semanas de antes de o aluno começar a estudar no curso.

## 5. O que o aluno vê

### 5.1. A posição dele

No topo, a posição do aluno ("5º de 23"), os acertos e a taxa dele na semana, e quanto falta para subir (§3.4) ou "Você está em primeiro!".

### 5.2. A lista

Uma linha por aluno, na ordem do ranking: a posição, o nome, os acertos, as respostas e a taxa. Os três primeiros ganham um troféu, com o texto da posição para o leitor de tela.

### 5.3. Nomes

Os outros alunos aparecem com o primeiro nome e a inicial do sobrenome ("Ana S."), nunca com o nome inteiro nem com o e-mail **(premissa)**. O próprio aluno aparece como "Você", com o selo e o fundo de destaque, e não só por uma cor.

## 6. Navegação, carregamento e erro

A semana escolhida fica no endereço (`?week=AAAA-MM-DD`, a segunda-feira). O seletor de semana é uma lista suspensa que ocupa a largura da tela no celular e rola por dentro com as treze semanas. Trocar de curso mantém a semana escolhida. Enquanto carrega, a página mostra o contorno do conteúdo; se a carga falhar, mostra o erro e "Tentar de novo".

## 7. Dados da demonstração

Os 30 alunos fictícios têm placares de cada semana, estáveis por aluno, curso e semana; na semana em andamento, o placar deles cresce com o que já passou da semana. Todos estão no primeiro curso do catálogo, e cada um está ou não nos outros. O aluno demo entra com as respostas dele (o histórico fabricado e o que fizer na sessão). O histórico fabricado cobre só a semana em andamento e as três anteriores: nas outras nove semanas fechadas, a turma tem placar e o aluno demo aparece com zero (§4.4) **(premissa)**.

## 8. Referências

- [Regras do Início](regras-negocio-inicio.md), §7.
- [Regras de Cadernos](regras-negocio-cadernos.md), §5 (a mesma virada de semana).
- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §7.3.
- Código: `src/shared/lib/weekly-ranking.lib.ts` (especificação da tarefa agendada).
