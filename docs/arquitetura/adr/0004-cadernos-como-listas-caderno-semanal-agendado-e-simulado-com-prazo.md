# ADR 0004 — Cadernos como listas, caderno semanal agendado e simulado com prazo

|                   |                                                                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Número do ADR** | 0004                                                                                                                                                       |
| **Título**        | O caderno é uma lista congelada de questões; o caderno de erros nasce de uma tarefa agendada no fechamento da semana; o simulado é uma tentativa com prazo |
| **Data**          | 2026-12-14                                                                                                                                                 |
| **Responsável**   | Thiago Santos                                                                                                                                              |

## Contexto

A F5 traz os cadernos e os simulados. Os dois reaproveitam a resolução de Questões, mas pedem modelo próprio: o caderno precisa de uma lista de questões estável e de um progresso que não se confunda com o histórico global; o caderno de erros semanal é gerado pelo sistema, sem ação do aluno; e o simulado tem tempo, correção só na entrega e nota pelo edital do curso.

O histórico do aluno é global e as respostas não têm dono de curso (ADR 0002, decisão 1). A resposta já leva a origem (`questions`, `notebook`, `mock_exam`). As regras do que o aluno vê estão em [Cadernos](../../produto/regras-negocio-cadernos.md) e [Simulados](../../produto/regras-negocio-simulados.md).

## Decisão

### 1. O caderno é uma lista congelada de questões

`Notebook` guarda o nome, a lista ordenada de ids de questão (até 500), a origem (`filters` ou `manual`) e, na origem por filtro, o curso e os filtros usados. Criar por filtro avalia o filtro no servidor, no instante da criação, e grava a lista; o filtro fica só como descrição. Uma questão nova no banco não entra num caderno existente. O caderno é global, como o histórico.

### 2. A resposta leva o caderno, e o progresso é calculado

A resposta (`QuestionAnswer`) ganha `notebookId`, nulo fora de caderno. O progresso de um caderno não é guardado: é calculado das respostas com aquele `notebookId` dadas desde a criação ou o último reinício (`resetAt`), pela última resposta a cada questão que ainda está na lista. Reiniciar só move o `resetAt`; o histórico não perde nada. Apagar o caderno deixa as respostas com um `notebookId` sem caderno, o que não afeta o histórico de cada questão.

### 3. A resolução do caderno é a de Questões

`GET /questions?notebookId=` devolve as questões do caderno na ordem dele, no mesmo formato e sem gabarito (adendo de Questões ao ADR 0002), sem exigir o curso. `POST /questions/:id/answers` recebe `origin: 'notebook'` e o `notebookId`, e recusa a questão que não está no caderno. No front, a página de resolução do caderno é da feature de Questões (a rota `/notebooks/$notebookId` a compõe), e a feature de Cadernos só lista e organiza: nenhuma importa a outra. Os componentes que Simulados também usa (alternativas, correção, atalhos) sobem para `shared/`.

### 4. O caderno de erros semanal nasce de uma tarefa agendada

No `student-backend`, uma tarefa agendada roda na virada de domingo para segunda, 0h de Brasília (UTC−3 fixo, sem horário de verão). Para cada aluno com erro na semana que acabou, ela cria um `Notebook` do tipo `weekly_errors`, com a semana (data da segunda) e as questões erradas de segunda 0h a domingo 23h59min59s, sem repetir, do erro mais recente ao mais antigo. A chave única (aluno, semana) torna a tarefa idempotente: rodar de novo não duplica, e uma execução atrasada cria os que faltaram com o mesmo conteúdo, porque a semana fechada não recebe resposta nova. Para isso, antes de montar os cadernos, a tarefa entrega no prazo os simulados cujo tempo acabou (decisão 5): a entrega do fim do tempo data as respostas no prazo, e um simulado vencido no domingo à noite cai na semana que fecha.

A regra mora numa lib pura (`shared/lib/weekly-error-notebook.lib.ts`), com teste, que é a especificação da tarefa. No protótipo não há tarefa: as rotas de mock derivam os cadernos das semanas fechadas do histórico (fabricado e da sessão) na leitura, com id estável por semana, depois de entregar os simulados vencidos (`shared/mocks/demo-world/demo-mock-exam-drafts.lib.ts`). O que o aluno faz num semanal (reiniciar) vai para o store da demonstração.

### 5. O simulado é uma tentativa no servidor, com prazo

`POST /mock-exams/:id/attempts` cria a tentativa com o início e o prazo (início + duração do simulado) e devolve as questões sem gabarito; se já há uma em andamento, devolve a mesma. Cada marcação vai para o servidor (`PUT /mock-exam-attempts/:id/answers/:questionId`) como rascunho, que não entra no histórico. A entrega (`POST /mock-exam-attempts/:id/submit`) leva a marcação final, corrige, grava a tentativa e as respostas marcadas no histórico (`origin: 'mock_exam'`, no instante da entrega) e devolve o resultado com a revisão. Tentativa lida depois do prazo é entregue pelo servidor com o rascunho e com o prazo como instante de entrega; o relógio que vale é o do servidor.

### 6. A nota e o corte vêm do edital do curso

O simulado não repete as regras de nota: usa as seções do edital do curso (peso, agrupamento, área) e o corte (`Course.cutoff`). A lib de nota das rotas de mock é a especificação do cálculo do backend.

## Consequências

- O progresso de um caderno nunca diverge do histórico, porque sai dele; o custo é uma consulta às respostas do aluno por caderno, que o backend resolve com um índice em (aluno, `notebookId`).
- O caderno criado por filtro não acompanha o banco: quem quiser as questões novas cria outro caderno.
- A tarefa semanal precisa de monitoramento (o painel do backoffice, F8, mostra a última execução).
- O tempo do simulado não depende do navegador do aluno: fechar a aba não o para, e não há como ganhar tempo mexendo no relógio local.
- Um store da demonstração guardado antes da F5 continua válido: os campos novos (cadernos, reinícios, rascunhos de simulado e o `notebookId` da resposta) têm padrão.

## Alternativas consideradas

- **Caderno por filtro dinâmico** (o filtro é reavaliado a cada abertura): acompanha o banco, mas o progresso e a posição mudam sozinhos quando a equipe cadastra questões, e o filtro de situação ("que errei") esvaziaria o caderno enquanto o aluno resolve.
- **Progresso guardado no caderno:** dispensa a consulta, mas duplica o histórico e pode divergir dele.
- **Caderno semanal calculado na hora, sem tarefa:** dispensa o agendamento, mas o caderno não teria id próprio nem estado (reinício), e mudaria se a regra mudasse.
- **Cronômetro só no navegador:** mais simples, mas o tempo para ao fechar a aba e se perde ao trocar de aparelho.

## Adendo (2026-12-14) — o ranking semanal fecha com a mesma tarefa do caderno de erros

A F7 traz o Ranking (`/ranking`), semanal e por curso (D21). A semana em andamento é parcial e as fechadas não mudam. As regras estão em [Ranking](../../produto/regras-negocio-ranking.md).

### Decisão

- A tarefa da decisão 4, na virada de domingo para segunda (0h de Brasília), também fecha o ranking da semana: para cada curso, grava o placar de cada aluno matriculado (acertos e respostas nas questões do curso) e a posição. Ela entrega os simulados vencidos antes, como já faz para o caderno. A chave (curso, semana, aluno) a torna idempotente.
- A regra mora numa lib pura, `shared/lib/weekly-ranking.lib.ts`, com teste: o placar de uma semana, a ordem (acertos, depois taxa, comparada sem arredondar), a posição dividida no empate e quanto falta para subir. O card do Início e a página de Ranking usam a mesma lib, no relógio real.
- `GET /ranking?courseId=&week=` devolve a semana pedida (a em andamento ou uma das doze anteriores; eram quatro até a Parada 2, D30), a lista e a posição do aluno. No protótipo não há tarefa: a rota deriva as semanas fechadas do histórico na leitura, e o placar da turma fictícia é estável por aluno, curso e semana.
- A rota devolve o nome dos outros alunos já abreviado (primeiro nome e inicial): o nome inteiro nunca sai do servidor.

### Consequências

- Mudar o critério muda a parcial na hora, mas as semanas fechadas no backend continuam com a foto do fechamento.
- O ranking de um curso grande pede paginação; com a turma do protótipo (31 alunos), a lista vem inteira.

### Alternativas consideradas

- **Ranking calculado na hora para toda semana:** dispensa a tarefa, mas uma semana fechada mudaria se o aluno saísse do curso ou se a regra mudasse.

## Adendo (2026-12-15) — percentuais do caderno e as questões mais erradas calculados na leitura

Depois da Parada 2, o responsável pediu o percentual de acerto de cada caderno e o de erros recuperados no caderno de erros (D37), e que o caderno de erros mostre antes as questões que o aluno mais erra, com resolver o caderno, só uma questão ou o assunto dela (D38). As regras estão em [Cadernos](../../produto/regras-negocio-cadernos.md), §5.7 a §5.9, §6.4 e §6.5, e em [Questões](../../produto/regras-negocio-questoes.md), §4.15.

### Decisão

- O percentual de acerto sai do progresso que a vista já devolve (decisão 2): a tela divide os certos pelos respondidos e mostra "—" sem resposta. Nada novo no contrato.
- A vista do caderno ganha `recoveredCount`: no caderno de erros, as questões que o aluno acertou, em qualquer origem, depois do último erro delas na semana do caderno; no caderno do aluno, `null`. Como o progresso, é calculado do histórico na leitura, e não gravado pela tarefa semanal: um acerto de hoje recupera a questão de um caderno antigo.
- `GET /notebooks/:id/errors?courseId=` devolve as questões do caderno de erros da mais errada à menos errada (total de erros no histórico, empate pelo erro mais recente), cada uma com o código, a posição no caderno, o assunto principal (com a disciplina e quantas questões do curso pedido têm o assunto), o número de erros, o último erro e se está recuperada. O assunto traz também `learn`: `null` quando o assunto não tem resumo nem mapa no curso pedido; senão, `{ summaryId }`, o resumo do assunto que corresponde a um subassunto da questão (o primeiro na ordem), ou `null`, para "Estudar assunto" abrir o Aprendizado no assunto (e no resumo). O caderno do aluno recebe 422.
- `GET /questions?notebookId=&questionId=` devolve só aquela questão do caderno, no formato da lista; a questão fora do caderno recebe 422. A resposta segue com `origin: 'notebook'` e o `notebookId` (decisão 3). A página nova (`/notebooks/$notebookId/errors`) é da feature de Cadernos e leva à resolução, que segue em Questões, só por link.

### Consequências

- O percentual de recuperadas de um caderno antigo pode subir a qualquer momento, e nunca desce: um erro novo depois do acerto não desfaz a recuperação.
- O backend lê o histórico de respostas das questões do caderno para contar os erros; o índice em (aluno, questão) já serve às outras contas.

### Alternativas consideradas

- **Recuperada só pelo acerto no próprio caderno:** coerente com o progresso, mas esconde o que o aluno refez em Questões, que é o caminho mais comum.
- **Contar os erros só da semana do caderno:** a ordem mudaria pouco (quase toda questão tem um erro na semana) e esconderia as questões que o aluno erra há semanas.

## Adendo (2026-12-16) — o resultado de um simulado de curso deixado é lido sem o curso

O aluno pode deixar cursos e ficar sem nenhum (D57; adendo de 2026-12-16 ao ADR 0002). As tentativas entregues são histórico, que é global (ADR 0002, decisão 1), mas o resultado só abria com o curso entre os do aluno. O responsável pediu que ele abra só para leitura (D60). As regras estão em [Simulados](../../produto/regras-negocio-simulados.md), §2.4.

### Decisão

- `GET /mock-exam-attempts/:id` responde à tentativa **entregue** do próprio aluno mesmo quando o curso do simulado não está entre os dele, e a vista ganha `courseLeft` (`true` nesse caso, `false` com o curso). A nota e o corte continuam do edital do curso (decisão 6), que o catálogo ainda tem.
- A tentativa em andamento, as regras do simulado, começar, marcar e entregar seguem exigindo o curso entre os do aluno (404 fora dele); a lista segue com 400 `CURSO_OBRIGATORIO` sem curso.
- Os resumos da correção saem do recorte atual do aluno (os cursos dele, ou o catálogo inteiro sem curso), como em Questões, para a janela do resumo abrir.

### Consequências

- O backend autoriza a leitura da tentativa pelo dono, e não pela matrícula no curso; a escrita continua pela matrícula.
- A tela esconde "Refazer" e "Voltar ao simulado" com `courseLeft`, e mostra o aviso com o link para escolher o curso de novo.

### Alternativas consideradas

- **Manter o 404 e mostrar só os números no Desempenho:** o aluno perderia a revisão das questões que fez.

## Referências

- [ADR 0002](0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), decisões 1 e 6 e o adendo de Questões.
- [Regras de negócio: Cadernos](../../produto/regras-negocio-cadernos.md).
- [Regras de negócio: Simulados](../../produto/regras-negocio-simulados.md).
- [Regras de negócio: Ranking](../../produto/regras-negocio-ranking.md).
- [Regras de negócio: Questões](../../produto/regras-negocio-questoes.md), §3.7, §4.8 e §4.9.
- `old-project/entregas/simulador/js/sessao.js`: simulado, nota e vereditos.
