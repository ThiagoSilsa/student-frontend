# Produto — Regras de Negócio: Desempenho

Decisões de arquitetura: [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md) e adendos (o adendo do Desempenho em especial).

## 1. Objetivo

Definir o que o aluno vê em Desempenho (`/performance`): os números gerais, a taxa de acerto por disciplina e por assunto, a evolução no tempo, as questões que mais erra e o histórico de simulados e de quizzes. Tudo aqui é global ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

## 2. Escopo

### 2.1. Global

O Desempenho é do aluno, e não do curso: conta as respostas de todos os cursos e de todas as origens (Questões, caderno, simulado). Trocar de curso não muda nada nesta página. Uma questão que está em dois cursos conta uma vez só, com o mesmo histórico.

### 2.2. Taxonomia

O Desempenho agrupa pela classificação global do conteúdo (disciplina e assunto; [cursos e recorte](regras-negocio-cursos-e-recorte.md), §4), e nunca pelas seções do edital. O art. 5º da Constituição conta em Direito Constitucional mesmo quando o edital o cobra em Direito Penal.

### 2.3. Relógio

Os dias e as semanas são os de Brasília (de segunda 0h a domingo 23h59), contados no relógio real de quem está olhando. Uma resposta dada agora aparece no dia de hoje.

### 2.4. Simulado vencido

Antes de montar o Desempenho, o servidor entrega os simulados cujo tempo acabou ([regras de Simulados](regras-negocio-simulados.md), §4.5): as respostas deles entram no instante do prazo.

## 3. Números gerais

O topo da página mostra quatro números:

- **Respostas:** quantas vezes o aluno respondeu, e a quantas questões diferentes;
- **Taxa de acerto:** acertos sobre respostas, em porcentagem inteira; sem resposta, mostra um traço;
- **Simulados entregues:** quantas tentativas foram entregues, em qualquer curso;
- **Flashcards revisados:** quantas vezes o aluno respondeu a um flashcard (Errei, Difícil, Bom ou Fácil; antes da Parada 2, "sabia" ou "não sabia"), e quantos resumos estão marcados como revisados.

## 4. Por disciplina e assunto

### 4.1. Uma linha por disciplina ou por assunto

A aba começa com uma linha por disciplina em que o aluno respondeu alguma questão, na ordem da classificação. O seletor "Disciplina" troca a vista para os assuntos de uma disciplina, também na ordem da classificação. Disciplina ou assunto sem resposta não aparece.

### 4.2. O que cada linha mostra

- respostas e acertos;
- taxa de acerto (acertos sobre respostas);
- questões diferentes respondidas;
- **erros pendentes:** questões cuja última resposta foi errada;
- a situação (§4.3).

### 4.3. Situação

| Situação             | Quando                                |
| -------------------- | ------------------------------------- |
| **Poucas respostas** | menos de 10 respostas, sem julgamento |
| **Bom**              | taxa de 70% ou mais                   |
| **Regular**          | taxa de 50% a 69%                     |
| **Atenção**          | taxa abaixo de 50%                    |

A situação aparece com ícone e texto, nunca só pela cor **(premissa)**.

### 4.4. Gráfico e tabela

A aba mostra um gráfico de barras horizontais com a taxa de acerto de cada linha, numa escala de 0% a 100%, e a tabela com os números da §4.2. A tabela é a alternativa ao gráfico: tem tudo o que o gráfico mostra.

### 4.5. Questão em vários assuntos

A questão em mais de um assunto ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4; decisão D35 do plano) conta **em cada um dos assuntos** dela: as respostas, os acertos, a questão e o erro pendente entram na linha de cada assunto. Na disciplina, ela conta **uma vez só**, mesmo com dois assuntos da mesma disciplina: a linha da disciplina nunca soma a mesma resposta duas vezes. Por isso a soma das linhas de assunto pode passar da linha da disciplina. Questão em duas disciplinas conta uma vez em cada uma; os números gerais (§3) contam cada resposta uma vez.

Nas "Questões que mais erra" (§6.2), a disciplina e o assunto mostrados são os principais.

## 5. Evolução

### 5.1. Por dia ou por semana

O aluno escolhe ver por dia (os últimos 28 dias, até hoje) ou por semana (as últimas 12 semanas, até a semana em andamento). Dia ou semana sem resposta aparece com zero, para o tempo não encolher.

### 5.2. Gráfico

Barras empilhadas, uma por dia ou semana: acertos embaixo e erros em cima, na mesma escala (número de respostas), com a legenda. A taxa de acerto do período aparece ao passar o mouse e na tabela. A semana em andamento e o dia de hoje estão incompletos, e a tabela diz isso.

### 5.3. Tabela

Uma linha por período, do mais recente ao mais antigo: respostas, acertos e taxa de acerto. Sem resposta no período, a taxa é um traço.

## 6. Questões que mais erra

### 6.1. Quais

As 10 questões com mais respostas erradas, de qualquer curso. Empate: a que foi errada por último vem antes. Questão que o aluno nunca errou não entra.

### 6.2. O que cada uma mostra

O código público (`#100001`), a disciplina e o assunto, o começo do enunciado, os erros sobre as tentativas ("3 erros em 4 tentativas") e se a última resposta foi certa ou errada, com ícone e texto.

### 6.3. Ver suas respostas

"Ver suas respostas" abre as tentativas do aluno na questão, da mais recente à mais antiga, como o Histórico de Questões ([regras de Questões](regras-negocio-questoes.md), §7): a data, a letra marcada, certo ou errado e a origem (Questões, caderno ou simulado).

## 7. Histórico de simulados

Todas as tentativas entregues, de todos os cursos, da mais recente à mais antiga: o nome do simulado, o curso, o dia da entrega, os acertos sobre as questões, a taxa e o aviso "Entregue no fim do tempo" quando foi o caso. "Ver resultado" abre o resultado da tentativa ([regras de Simulados](regras-negocio-simulados.md), §6 e §8), onde estão a nota no critério do edital e o veredito.

## 8. Histórico de quizzes

Um quiz por linha, dos que o aluno já respondeu, do respondido por último ao mais antigo: o nome, a disciplina, os itens vistos e os dominados sobre o total de itens, as respostas e os acertos, e a última vez. O domínio é o do Quiz: a última resposta ao item foi certa ([regras de Quiz](regras-negocio-quiz.md), §4).

## 9. Navegação

A aba aberta, a disciplina escolhida (§4.1) e o período da evolução (§5.1) ficam no endereço: recarregar ou compartilhar o link abre a mesma vista. Um valor desconhecido no endereço é ignorado e a página abre no padrão.

## 10. Sem resposta, carregamento e erro

Quem ainda não respondeu nenhuma questão vê os números zerados e, em cada aba, o convite para começar por Questões. Enquanto carrega, a página mostra o contorno do conteúdo. Se a carga falhar, mostra o erro e "Tentar de novo".

## 11. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §4.
- [Regras de Questões](regras-negocio-questoes.md), §7 (Histórico).
- [Regras de Simulados](regras-negocio-simulados.md), §4.5, §6 e §8.
- [Regras de Quiz](regras-negocio-quiz.md), §4.
- `old-project/entregas/simulador/js/desempenho.js`: tabelas por tema, "Questões que você mais erra", gráfico de evolução com a tabela.
