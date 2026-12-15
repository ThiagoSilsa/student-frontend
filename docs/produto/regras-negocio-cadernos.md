# Produto — Regras de Negócio: Cadernos

Decisões de arquitetura: [ADR 0004](../arquitetura/adr/0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md) e [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), com os adendos.

## 1. Objetivo

Definir os cadernos do aluno (`/notebooks`): o que é um caderno, como o aluno cria, organiza e resolve os dele, e o **caderno de erros semanal**, que o sistema gera sozinho no fim de cada semana. A resolução usa a mesma tela de Questões ([regras de Questões](regras-negocio-questoes.md), §4).

## 2. O que é um caderno

### 2.1. Uma lista de questões

Um caderno é uma lista de questões, numa ordem fixa, com um nome. A lista não muda sozinha: uma questão nova no banco não entra num caderno que já existe. Muda só quando o aluno acrescenta ou tira questões (§3.4).

### 2.2. Dois tipos

| Tipo                       | Quem cria      | O que o aluno pode fazer                                            |
| -------------------------- | -------------- | ------------------------------------------------------------------- |
| Caderno do aluno           | O aluno        | Resolver, renomear, acrescentar e tirar questões, reiniciar, apagar |
| Caderno de erros da semana | O sistema (§5) | Resolver e reiniciar **(premissa)**                                 |

### 2.3. Global

O caderno é do aluno, não do curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1): aparece em qualquer curso, e resolvê-lo mostra todas as questões dele, mesmo as que o curso ativo não tem.

### 2.4. Limites

O nome tem de 1 a 80 caracteres (os espaços nas pontas não contam). Um caderno tem até 500 questões e não repete questão.

## 3. Criar e organizar

### 3.1. Por filtro

Na página de Questões, o botão **"Criar caderno"** usa os filtros em uso ([regras de Questões](regras-negocio-questoes.md), §3.7): o aluno dá o nome e vê quantas questões entram. O caderno recebe as questões que a lista mostra, no curso ativo, na ordem do código: o status (respondida, errada) vale no instante em que o aluno aplicou os filtros, o mesmo da lista ([regras de Questões](regras-negocio-questoes.md), §3.3), e o número da janela é o que entra. Filtro sem questão, ou com mais de 500, não cria caderno. O caderno guarda o curso e os filtros, para mostrar de onde veio; cada filtro com a lista de valores escolhidos ([regras de Questões](regras-negocio-questoes.md), §3.9). O caderno criado antes da D36, com um valor por filtro, é lido como uma lista de um valor.

### 3.2. Questão a questão

Em Cadernos, **"Novo caderno"** cria um caderno vazio com o nome escolhido. A página explica os dois caminhos: por filtro, em Questões; questão a questão, com "Salvar no caderno" em cada questão (§3.4).

### 3.3. Renomear e apagar

O aluno renomeia um caderno dele a qualquer momento. Apagar pede confirmação. Apagar o caderno não apaga as respostas: elas continuam no histórico de cada questão, com a origem "caderno".

### 3.4. Salvar no caderno

Na questão aberta, em Questões ou num caderno, **"Salvar no caderno"** mostra os cadernos do aluno, cada um marcado quando já tem a questão. Marcar acrescenta a questão no fim do caderno; desmarcar a tira. Ali mesmo o aluno cria um caderno novo, que já nasce com a questão. O caderno cheio (500) não aceita mais questões. O caderno de erros não aparece nessa lista.

## 4. Resolver

### 4.1. Mesma tela de Questões

Resolver um caderno abre a tela de Questões com as questões do caderno, na ordem dele, com marcar, cortar, responder, os atalhos e as abas ([regras de Questões](regras-negocio-questoes.md), §4 a §9). Sem os filtros: o caderno já é o recorte. Uma questão por vez, com a posição no endereço, até a Parada 2: **substituída por §4.7** (D28).

### 4.2. Onde começa

Abrir um caderno vai para a primeira questão ainda não respondida nele; resolvido, vai para a primeira.

### 4.3. A resposta

A resposta dada no caderno entra no histórico global com a origem "caderno" e o caderno de onde veio. Conta em tudo que uma resposta de Questões conta (meta do dia, sequência, ranking, desempenho e o próximo caderno de erros).

### 4.4. Progresso

O progresso de um caderno conta, desde a criação ou o último reinício, as questões dele respondidas **no caderno**: quantas, quantas certas e quantas erradas, pela última resposta a cada uma. Uma resposta dada em Questões ou noutro caderno não entra. Um caderno está **resolvido** quando todas as questões dele foram respondidas nele.

### 4.5. Reiniciar

"Reiniciar" pede confirmação e zera o progresso: o caderno volta a começar da primeira questão. As respostas continuam no histórico de cada questão.

### 4.6. Questão tirada

Tirar uma questão do caderno tira também a resposta dela do progresso, que conta só as questões que estão no caderno.

### 4.7. Várias questões por página

O caderno se resolve em páginas, como Questões ([regras de Questões](regras-negocio-questoes.md), §3.8 e §4.10 a §4.13): 5, 10 ou 20 questões por página, 20 por padrão, com a página e o tamanho no endereço, a questão ativa para os atalhos e as abas dentro de cada questão. Abrir o caderno (§4.2) abre a página que tem a primeira questão não respondida nele, com ela ativa e à vista.

## 5. Caderno de erros semanal

### 5.1. Quando

No fechamento da semana, domingo às 23h59 no horário de Brasília (na prática, na virada para segunda, 0h), o sistema cria para cada aluno o caderno de erros da semana que acabou. A semana vai de segunda, 0h, a domingo, 23h59min59s, sempre no horário de Brasília, esteja o aluno onde estiver.

### 5.2. Quais questões

As questões que o aluno errou na semana, de qualquer origem (Questões, caderno ou simulado), sem repetir, da que ele errou por último à que errou primeiro. Uma questão errada e depois acertada na mesma semana entra mesmo assim **(premissa)**. Questão em branco num simulado não é erro (não entra no histórico, [regras de Simulados](regras-negocio-simulados.md), §5.3).

### 5.3. Semana sem erro

Semana sem erro não gera caderno.

### 5.4. Nome

O caderno se chama "Erros da semana de 07/12 a 13/12", com as datas da segunda e do domingo.

### 5.5. Uma vez por semana

A tarefa cria um caderno por aluno e semana. Rodar de novo para a mesma semana não cria outro; se ela falhar, a próxima execução cria os que faltaram. Como a semana já acabou, rodar mais tarde dá o mesmo caderno.

### 5.6. A semana em andamento

Os erros da semana em andamento ainda não formam caderno: a página de Cadernos e o Início ([regras do Início](regras-negocio-inicio.md), §6) dizem quantas questões o aluno já errou na semana, que formam o caderno do próximo fechamento.

## 6. A página de Cadernos

### 6.1. Abas

A página tem três abas, com a aba no endereço:

- **Meus cadernos:** os cadernos do aluno ainda não resolvidos, do mais recente ao mais antigo, com o botão "Novo caderno";
- **Erros da semana:** os cadernos de erros não resolvidos, da semana mais recente à mais antiga, e o aviso da semana em andamento (§5.6);
- **Resolvidos:** os cadernos resolvidos, dos dois tipos.

### 6.2. O cartão do caderno

Cada caderno mostra o nome, o tipo e de onde veio (por filtro, com o curso; questão a questão; ou a semana), o número de questões, o progresso (respondidas, certas e erradas, com a barra) e as ações: resolver ou continuar, e no menu renomear, reiniciar e apagar, conforme o tipo (§2.2). O caderno vazio diz como acrescentar questões.

### 6.3. Sem cadernos

Cada aba vazia diz o que falta: o aluno ainda não criou caderno; ainda não houve semana com erro; ainda não resolveu caderno.

## 7. Carregamento e erro

Enquanto a lista carrega, a página mostra o contorno dos cartões. Se a carga falhar, mostra o erro e "Tentar de novo". Se criar, renomear, apagar, reiniciar ou salvar falhar, o aluno vê o aviso de erro e o que escreveu continua lá.

## 8. Referências

- [ADR 0004](../arquitetura/adr/0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md).
- [Regras de Questões](regras-negocio-questoes.md), §3, §4 e §10.
- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §7.3.
- [Regras do Início](regras-negocio-inicio.md), §6.
- `plano/PRODUTO.md`, seções 4 e 7.
