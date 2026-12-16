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

**Complementada pelo §3.5** (D69): em "Todas as questões", o caderno é do catálogo inteiro.

Na página de Questões, o botão **"Criar caderno"** usa os filtros em uso ([regras de Questões](regras-negocio-questoes.md), §3.7): o aluno dá o nome e vê quantas questões entram. O caderno recebe as questões que a lista mostra, no curso ativo, na ordem do código: o status (respondida, errada) vale no instante em que o aluno aplicou os filtros, o mesmo da lista ([regras de Questões](regras-negocio-questoes.md), §3.3), e o número da janela é o que entra. Filtro sem questão, ou com mais de 500, não cria caderno. O caderno guarda o curso e os filtros, para mostrar de onde veio; cada filtro com a lista de valores escolhidos ([regras de Questões](regras-negocio-questoes.md), §3.9). O caderno criado antes da D36, com um valor por filtro, é lido como uma lista de um valor.

### 3.2. Questão a questão

Em Cadernos, **"Novo caderno"** cria um caderno vazio com o nome escolhido. A página explica os dois caminhos: por filtro, em Questões; questão a questão, com "Salvar no caderno" em cada questão (§3.4).

### 3.3. Renomear e apagar

O aluno renomeia um caderno dele a qualquer momento. Apagar pede confirmação. Apagar o caderno não apaga as respostas: elas continuam no histórico de cada questão, com a origem "caderno".

### 3.4. Salvar no caderno

Na questão aberta, em Questões ou num caderno, **"Salvar no caderno"** mostra os cadernos do aluno, cada um marcado quando já tem a questão. Marcar acrescenta a questão no fim do caderno; desmarcar a tira. Ali mesmo o aluno cria um caderno novo, que já nasce com a questão. O caderno cheio (500) não aceita mais questões. O caderno de erros não aparece nessa lista.

### 3.5. Por filtro em "Todas as questões"

Desde a decisão D69 do plano (16/12/2026). Em Questões, com curso, o aluno pode passar de "Meu curso" a "Todas as questões" ([regras de Questões](regras-negocio-questoes.md), §2.4 e §3.16). O "Criar caderno" em "Todas" usa o catálogo inteiro, como sem curso (§5.11): o caderno recebe as questões que a lista mostra, guarda o curso vazio e os filtros (com as disciplinas do sistema), e o cartão diz só "Criado por filtro" (§6.2) **(premissa)**. Em "Meu curso", nada muda (§3.1).

- **API:** a tela manda `courseId: null` em `POST /notebooks` com `source: "filters"` quando está em "Todas"; o contrato não muda.

## 4. Resolver

### 4.1. Mesma tela de Questões

Resolver um caderno abre a tela de Questões com as questões do caderno, na ordem dele, com marcar, cortar, responder, os atalhos e as abas ([regras de Questões](regras-negocio-questoes.md), §4 a §9). Sem os filtros: o caderno já é o recorte. Uma questão por vez, com a posição no endereço, até a Parada 2: **substituída por §4.7** (D28).

### 4.2. Onde começa

Complementada por §5.7 (D38): abrir um caderno de erros mostra antes as questões que o aluno mais erra; o "Resolver o caderno" de lá segue esta seção.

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

### 4.8. Revisar o assunto no resumo

O gabarito da questão no caderno tem o botão que abre o resumo do assunto numa janela, como em Questões ([regras de Questões](regras-negocio-questoes.md), §5.4; decisão D44 do plano).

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

### 5.7. As questões que o aluno mais erra

Desde a D38, abrir um caderno de erros (no cartão, §6.2) mostra, antes de resolver, as questões dele **da mais errada à menos errada**: pelo total de vezes que o aluno errou cada uma, no histórico inteiro e em qualquer origem (Questões, caderno, simulado), e não só na semana do caderno **(premissa)**. No empate, vem primeiro a errada mais recentemente. Cada questão mostra:

- o código (`#100013`), o assunto principal e a disciplina ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4);
- quantas vezes o aluno errou ("Errou 3 vezes");
- o selo "Recuperada", quando o aluno já a acertou depois do erro (§6.5);
- as ações "Resolver só esta questão" (§5.8) e "Resolver o assunto" (§5.9), e "Estudar assunto" (§5.10), desde o acréscimo à D38.

No fim da lista, **"Resolver o caderno"** abre a resolução do caderno inteiro, na primeira questão ainda não respondida nele (§4.2). O título é o do caderno (§5.4), com o número de questões e o de recuperadas, e o caminho de volta a Cadernos.

### 5.8. Resolver só uma questão

"Resolver só esta questão" abre a resolução do caderno com aquela questão sozinha, com o aviso "Só a questão #100013 deste caderno" e o link "Resolver o caderno inteiro". A resposta é do caderno, como as outras (§4.3): conta no progresso dele **(premissa)**. A questão que não está no caderno (link antigo, questão tirada) não abre: a página diz que ela não está no caderno e leva ao caderno inteiro.

### 5.9. Resolver o assunto

**Em parte substituída pelo §5.14** (D70): com curso, o assunto sem questão no curso ativo leva a "Todas as questões", em vez de ficar desabilitado.

"Resolver o assunto" abre Questões filtrada pelo **assunto principal** da questão, no curso ativo ([regras de Questões](regras-negocio-questoes.md), §3), e mostra quantas questões do curso entram ("Resolver o assunto (12)"), contando as que têm o assunto entre os seus, também quando não é o principal (como o "Treinar" do [Aprendizado](regras-negocio-aprendizado.md), §4) **(premissa)**. Quando o curso ativo não tem questão do assunto, o botão fica desabilitado e diz isso: o caderno é global (§2.3), e a questão pode ser de outro curso.

### 5.10. Estudar o assunto

**Em parte substituída pelo §5.13** (D68): sem curso, "Estudar assunto" não aparece.

Acréscimo à D38: cada questão tem também **"Estudar assunto"**, que abre o assunto da questão no [Aprendizado](regras-negocio-aprendizado.md), com a disciplina dele já aberta na lista (§2.5 de lá). O assunto é o **principal** da questão, o mesmo de "Resolver o assunto" (§5.9) **(premissa)**. Quando um dos subassuntos da questão tem resumo nesse assunto, o link abre esse resumo; com mais de um, o primeiro na ordem do assunto **(premissa)**. O Aprendizado é do curso ativo: quando o assunto não tem resumo nem mapa mental no curso ativo, "Estudar assunto" não aparece.

### 5.11. Sem curso

**Em parte substituída pelo §5.13** (D68): sem curso, "Estudar assunto" não aparece.

Os cadernos e o caderno de erros semanal são do aluno (§2.3), e funcionam igual sem curso (D57; [cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). Sem curso ativo, o que o §5.9 e o §5.10 contavam "no curso ativo" conta no catálogo inteiro: "Resolver o assunto" mostra quantas questões do catálogo têm o assunto, e "Estudar assunto" aparece quando algum curso tem resumo ou mapa do assunto. O caderno criado por filtro sem curso (§3.1) recebe as questões que a lista de Questões traz sem curso, e o cartão diz só "Criado por filtro" (§6.2).

### 5.12. A disciplina do edital

Desde a decisão D66 do plano (16/12/2026) ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18), com curso, a disciplina de cada questão das mais erradas (§5.7) e a da trilha na resolução de um caderno ([regras de Questões](regras-negocio-questoes.md), §4.17) são as do **edital do curso ativo**; sem curso, as do sistema. O caderno continua global (§2.3): trocar de curso só troca os nomes. Uma questão de outro curso, que o edital do ativo não cobre, mostra a disciplina do sistema **(premissa)**.

### 5.13. Sem curso, sem "Estudar assunto"

Desde a decisão D68 do plano (16/12/2026), que muda o §5.10, o §5.11 e a premissa U1: o Aprendizado é o conteúdo de um curso e pede um ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.17). Sem curso ativo, as mais erradas do caderno de erros (§5.7) **não mostram "Estudar assunto"**, como o "Estudar" do Início ([regras do Início](regras-negocio-inicio.md), §2.11). "Resolver só esta questão" e "Resolver o assunto" continuam, no catálogo inteiro (§5.11). Com curso, nada muda (§5.10).

- **API:** `GET /notebooks/:id/errors` sem `courseId` traz `topic.learn: null` em todas as questões. A tela não decide: mostra "Estudar assunto" só quando `learn` vem preenchido.

### 5.14. O assunto fora do curso, em "Todas as questões"

Desde a decisão D70 do plano (16/12/2026), que muda o §5.9 e a premissa W5. Com curso, quando o curso ativo não tem questão do assunto principal (o assunto está fora do edital do curso, como uma questão de outro curso no caderno, §2.3, ou uma respondida em "Todas as questões", [regras de Questões](regras-negocio-questoes.md), §2.4), **"Resolver o assunto" deixa de ficar desabilitado e abre Questões em "Todas as questões", já filtrada pelo assunto** (`?scope=all&topicIds=[…]`, regras de Questões, §3.16). O número no botão conta as questões do catálogo inteiro que têm o assunto entre os seus, como "Todas" as mostra; o nome para o leitor de tela diz que é em "Todas as questões".

- **Quando o curso tem questão do assunto**, nada muda: Questões em "Meu curso", com as questões do curso (§5.9).
- **Quando nem o catálogo inteiro tem questão do assunto** (a questão saiu de todos os cursos), o botão continua desabilitado, como no §5.9.
- **Sem curso**, nada muda: Questões já é o catálogo inteiro, e o link vai sem escopo (§5.11); "Estudar assunto" continua sem aparecer (§5.13).
- **"Estudar assunto"** segue o §5.10: só quando o curso ativo tem resumo ou mapa do assunto.
- **API:** `GET /notebooks/:id/errors` traz em `topic` o campo novo **`questionsScope`**: `"course"` quando o curso pedido tem questão do assunto, `"all"` quando não tem (com curso), e `null` sem `courseId`. `questionCount` conta no recorte que `questionsScope` diz (o curso; o catálogo inteiro com `"all"` ou sem curso). A tela não decide: monta o link pelo que vem (com `"all"`, `scope=all` no endereço).

## 6. A página de Cadernos

### 6.1. Abas

A página tem três abas, com a aba no endereço:

- **Meus cadernos:** os cadernos do aluno ainda não resolvidos, do mais recente ao mais antigo, com o botão "Novo caderno";
- **Erros da semana:** os cadernos de erros não resolvidos, da semana mais recente à mais antiga, e o aviso da semana em andamento (§5.6);
- **Resolvidos:** os cadernos resolvidos, dos dois tipos.

### 6.2. O cartão do caderno

Complementada por §6.4 e §6.5 (D37): o cartão mostra também o percentual de acerto e, no caderno de erros, o de recuperadas.

Cada caderno mostra o nome, o tipo e de onde veio (por filtro, com o curso; questão a questão; ou a semana), o número de questões, o progresso (respondidas, certas e erradas, com a barra) e as ações: resolver ou continuar, e no menu renomear, reiniciar e apagar, conforme o tipo (§2.2). O caderno vazio diz como acrescentar questões.

### 6.3. Sem cadernos

Cada aba vazia diz o que falta: o aluno ainda não criou caderno; ainda não houve semana com erro; ainda não resolveu caderno.

### 6.4. Percentual de acerto

Cada caderno com alguma resposta mostra o **percentual de acerto**: as questões certas sobre as respondidas, pelo progresso do §4.4 (a última resposta dada no caderno a cada questão, desde a criação ou o último reinício), arredondado ao inteiro ("75% de acerto"). Caderno sem resposta mostra "—", e não 0%. Como o progresso, só contam as respostas dadas no caderno (D37).

### 6.5. Percentual de recuperadas

O caderno de erros mostra também o **percentual de recuperadas**: as questões dele que o aluno acertou **depois** do erro que as pôs no caderno, sobre as questões do caderno ("3 de 8 recuperadas · 38%"). O erro que pôs a questão no caderno é o último erro dela na semana do caderno (§5.2). O acerto vale **em qualquer lugar**: em Questões, no próprio caderno, noutro caderno ou num simulado, em qualquer data depois desse erro **(premissa)**. Uma questão errada de novo depois do acerto continua recuperada. Reiniciar o caderno (§4.5) não muda o percentual, que sai do histórico, e não do progresso.

## 7. Carregamento e erro

Enquanto a lista carrega, a página mostra o contorno dos cartões. Se a carga falhar, mostra o erro e "Tentar de novo". Se criar, renomear, apagar, reiniciar ou salvar falhar, o aluno vê o aviso de erro e o que escreveu continua lá.

## 8. Referências

- [ADR 0004](../arquitetura/adr/0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md).
- [Regras de Questões](regras-negocio-questoes.md), §3, §4 e §10.
- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §7.3.
- [Regras do Início](regras-negocio-inicio.md), §6.
- `plano/PRODUTO.md`, seções 4 e 7.
