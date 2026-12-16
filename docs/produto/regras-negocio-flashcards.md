# Produto — Regras de Negócio: Flashcards

Decisões de arquitetura: [ADR 0005](../arquitetura/adr/0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md) e [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), com os adendos.

## 1. Objetivo

Definir os Flashcards (`/flashcards`): o baralho do curso ativo, a revisão espaçada que decide quais cards voltam e quando, o lote do dia que o Início mostra e a sessão de estudo (virar o card e dizer como foi, com quatro botões desde a Parada 2). A versão é simples de propósito, para melhorar depois (decisão D12 do plano).

## 2. O baralho

### 2.1. Do curso ativo

O baralho é do curso: os cards que listam o curso ativo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1). A equipe cadastra os cards prontos no backoffice (F9). Trocar de curso troca o baralho.

### 2.2. Por disciplina e assunto

Complementada por §2.4 (D45): as disciplinas começam fechadas, e os assuntos aparecem ao abrir cada uma. **Em parte substituída pelo §2.7** (D66): as disciplinas e a ordem são as do edital do curso ativo.

A página mostra o baralho por disciplina e, em cada uma, por assunto, na ordem da classificação. Cada assunto mostra quantos cards tem e quantos estão em cada situação (§3.7), e o botão "Estudar este assunto" (§5.1).

### 2.3. Curso sem flashcard

Curso sem card diz que o curso ainda não tem flashcards, com o link para o Início.

### 2.4. Disciplinas fechadas

Desde a D45, o baralho mostra as disciplinas **fechadas**, como o Aprendizado ([regras de Aprendizado](regras-negocio-aprendizado.md), §2.5). Cada disciplina mostra, também fechada, o nome, quantos assuntos tem, quantos cards e quantos estão em cada situação (novos, aprendendo, dominados e vencidos, somando os assuntos). Clicar (ou `Enter` e espaço, no teclado) abre e mostra os assuntos, como no §2.2, e clicar de novo fecha. Várias disciplinas podem ficar abertas ao mesmo tempo.

As disciplinas abertas ficam no endereço. Quando o endereço aponta um assunto e o aluno ainda não abriu nem fechou nenhuma disciplina, a do assunto já vem aberta: é o caso de quem volta ao baralho depois de estudar um assunto (§5.1), que reencontra a disciplina dele aberta **(premissa)**. Fora isso, todas começam fechadas.

### 2.5. Sem curso

**Substituída pelo §2.6** (D65): sem curso, Flashcards pede um curso.

Desde a D57 (16/12/2026), sem curso ativo, o baralho tem **todos os cards do catálogo** (os que estão em algum curso), e o lote do dia (§4) e a sessão (§5) saem dele, com o mesmo limite de cards novos ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). O cabeçalho diz "Todos os cursos". A revisão continua global (§3.1): o card revisado sem curso tem o mesmo histórico nos cursos que o têm. Revisar vale para qualquer card do catálogo.

### 2.6. Sem curso, Flashcards pede um curso

Desde a decisão D65 do plano (16/12/2026), que substitui o §2.5, o baralho é o de um curso: sem curso ativo, a página mostra o estado de escolher curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.14 e §5.17), com o título "Os flashcards são de um curso", o motivo (o baralho e o lote do dia são os do curso) e "Escolher curso". Vale também na sessão de estudo aberta pelo endereço (§5.1). Remover o último curso durante a sessão a encerra, como uma troca de curso. As revisões já feitas continuam no histórico, que é global (§3.1). O Início sem curso não mostra os flashcards do dia ([regras do Início](regras-negocio-inicio.md), §2.11).

- **API:** sem `courseId`, `GET /flashcards` e `GET /flashcards/session` respondem 400 `CURSO_OBRIGATORIO`; `POST /flashcards/:id/reviews`, para o aluno sem curso, também.

### 2.7. As disciplinas do edital

Desde a decisão D66 do plano (16/12/2026), que muda o §2.2, o baralho se agrupa pelas **seções do edital do curso ativo** ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18): o nome e a ordem do edital, e em cada uma os assuntos com card que a seção cobra, na ordem do edital. A sessão (§5) mostra no card a disciplina do edital. As disciplinas abertas no endereço são as do edital; uma de antes da D66 não abre nada. A ordem dos cards no lote do dia (§4) não muda.

## 3. Revisão espaçada

### 3.1. A revisão é global

Cada vez que o aluno responde a um card (§5.6; até a Parada 2, "sabia" ou "não sabia", §5.3), a resposta é gravada com o dia e a hora. A revisão é do card, e não do baralho: um card que está em dois cursos tem um histórico só, como as respostas às questões.

### 3.2. Caixas

**Substituída por §3.5** (Parada 2, D29). Até ali, "sabia" subia o card uma caixa, de 1 a 5, e "não sabia" o voltava à caixa 1. As revisões dessa época continuam valendo (§3.8).

### 3.3. Quando o card volta

**Substituída por §3.6** (Parada 2, D29). Até ali, o card voltava depois de um intervalo que dependia da caixa, contado do dia da última revisão, no horário de Brasília:

| Caixa | Volta depois de |
| ----- | --------------- |
| 1     | 1 dia           |
| 2     | 3 dias          |
| 3     | 7 dias          |
| 4     | 14 dias         |
| 5     | 30 dias         |

### 3.4. Situação do card

**Substituída por §3.7** (Parada 2, D29). Até ali: novo (nunca revisado), aprendendo (caixas 1 a 3) e dominado (caixas 4 e 5).

### 3.5. Intervalo e fator de facilidade

**Em parte substituída por §3.9** (D43, 15/12/2026): o Errei de qualquer card e o Difícil do card em aprendizado passam a valer em minutos; Bom e Fácil do card em aprendizado e os três botões do card em revisão continuam como abaixo. As revisões gravadas antes da D43 seguem esta seção (§3.11).

A revisão segue um SM-2 simplificado, o algoritmo do Anki (D29). Cada card revisado tem um **intervalo**, em dias, e um **fator de facilidade**, que começa em **2,5** e nunca fica abaixo de **1,3**. O card que o aluno nunca revisou é **novo** e não tem intervalo.

A cada revisão, o botão escolhido (§5.6) decide o intervalo novo a partir do intervalo atual (I) e do fator atual (F), e depois ajusta o fator:

| Botão   | Intervalo novo                                 | Fator |
| ------- | ---------------------------------------------- | ----- |
| Errei   | 1 dia (o card volta amanhã), e o card recomeça | −0,20 |
| Difícil | o maior entre I + 1 e I × 1,2                  | −0,15 |
| Bom     | o maior entre o de Difícil + 1 e I × F         | igual |
| Fácil   | o maior entre o de Bom + 1 e I × F × 1,3       | +0,15 |

- Na primeira revisão do card novo, e na primeira depois de um "Errei" (o card recomeça), os intervalos são fixos: Difícil **2 dias**, Bom **3 dias** e Fácil **5 dias**; Errei continua 1 dia.
- Os intervalos são arredondados para o dia inteiro mais próximo e vão até **365 dias**; no teto, Difícil, Bom e Fácil podem dar o mesmo intervalo (só o fator muda).
- "Errei" volta o card para amanhã, e não para o mesmo dia: o lote do dia não cresce com os cards errados, e quem quer rever na hora usa "Rever os que errei" no fim da sessão (§5.8).
- Revisar um card antes do dia em que ele volta (num assunto, §5.1) conta igual: o intervalo novo parte do intervalo atual.

Ex.: um card novo com "Bom" volta em 3 dias (fator 2,5). Com "Bom" de novo, volta em 8 dias (3 × 2,5 = 7,5); depois, em 20 dias (8 × 2,5). Com "Difícil" no lugar do segundo "Bom", volta em 4 dias, e o fator cai para 2,35.

### 3.6. Quando o card volta

Complementada por §3.10 (D43): o card que volta em minutos vence numa hora, e não num dia.

O card volta no dia da última revisão mais o intervalo (§3.5), no dia civil de Brasília **(premissa)**. O card está **vencido** no dia em que volta e em todos os dias seguintes, até ser revisado. Ex.: revisado na segunda com "Bom" pela primeira vez, o card volta na quinta.

### 3.7. Situação do card

Para o aluno, cada card está numa de três situações:

- **Novo:** nunca revisado.
- **Aprendendo:** intervalo abaixo de 14 dias.
- **Dominado:** intervalo de 14 dias ou mais (o mesmo limite da caixa 4 da regra antiga).

### 3.8. Revisões de antes dos quatro botões

**Em parte substituída pelo §3.12** (D50): o "não sabia" passou a valer como o Errei da regra nova (15 minutos); o "sabia" continua como abaixo.

As revisões gravadas antes da Parada 2 só dizem "sabia" ou "não sabia". Elas continuam no histórico e mantêm o dia de volta que cada card já tinha:

- "não sabia" vale como "Errei": intervalo de 1 dia, e o card recomeça;
- "sabia" leva o intervalo ao da caixa seguinte da regra antiga (1, 3, 7, 14 e 30 dias: o primeiro maior que o intervalo atual, até 30).

O fator não muda nessas revisões (fica em 2,5 no card que só tem revisões antigas). A revisão seguinte, com os quatro botões, parte do intervalo assim obtido. Nada é regravado: a conversão acontece ao calcular o estado do card.

### 3.9. Aprendizado em minutos

Desde a D43 (15/12/2026), o card está **em aprendizado** quando é novo ou quando a última resposta a ele foi Errei ou Difícil em aprendizado (os acertos seguidos do §3.5 estão em zero). Os outros cards estão **em revisão**. Os botões valem assim:

| Botão   | Card em aprendizado              | Card em revisão                                         |
| ------- | -------------------------------- | ------------------------------------------------------- |
| Errei   | volta em **15 minutos**          | volta em **15 minutos**, fator −0,20, e o card recomeça |
| Difícil | volta em **25 minutos**          | como no §3.5 (dias)                                     |
| Bom     | volta em **3 dias**              | como no §3.5 (dias)                                     |
| Fácil   | volta em **5 dias**, fator +0,15 | como no §3.5 (dias)                                     |

- O card que volta em minutos continua em aprendizado: na volta, os botões são outra vez 15 minutos, 25 minutos, 3 dias e 5 dias. Bom ou Fácil o tiram do aprendizado, e a escada de intervalos do §3.5 recomeça dali (3 ou 5 dias, depois o intervalo vezes o fator).
- Errei e Difícil em aprendizado não mudam o fator, e Bom em aprendizado também não **(premissa)**: errar várias vezes seguidas o mesmo card na mesma sessão não derruba o fator até o mínimo. O Errei de um card em revisão tira 0,20, como no §3.5.
- Enquanto volta em minutos, o card não tem intervalo em dias (vale zero): a situação é "Aprendendo" (§3.7).

Ex.: um card novo com Errei volta às 14h15 se foi respondido às 14h. Às 14h15, com Difícil, volta às 14h40; às 14h40, com Bom, volta em 3 dias. Um card em revisão com intervalo de 20 dias e Errei volta em 15 minutos, com o fator 0,20 menor; na volta, Bom o leva a 3 dias.

### 3.10. Quando o card que volta em minutos vence

O card que volta em minutos vence **na hora** da última revisão mais os minutos (§3.9), e não num dia: respondido com Errei às 14h, está vencido a partir das 14h15, e continua vencido até ser revisado. O dia do card, para a ordem do lote (§4.5), é o dia de Brasília dessa hora. O card que volta em dias segue o §3.6: vence às 0h de Brasília do dia em que volta.

### 3.11. Revisões de antes da D43

**Substituída pelo §3.12** (decisão D50 do plano, 16/12/2026): as revisões de antes da D43 passaram a ser lidas pela regra nova.

As revisões com os quatro botões gravadas antes da D43 seguem a regra do §3.5, sem minutos: o Errei delas volta no dia seguinte, e o Difícil do card novo, em 2 dias. O registro diz por qual regra foi feito, e o que não diz é da regra antiga. Nada é regravado: a conversão acontece ao calcular o estado do card, como no §3.8, e o dia de volta dos cards já agendados não muda. A revisão seguinte, já com a regra nova, parte do estado assim obtido. O histórico fabricado da demonstração (§7) fica na regra antiga, como um passado de antes da D43 **(premissa)**.

### 3.12. Todas as revisões pela regra nova

Desde a decisão D50 do plano (16/12/2026), que muda a premissa L10 e substitui o §3.11:

- **Todas as revisões com os quatro botões valem pela regra do §3.9**, inclusive as gravadas antes da D43: Errei volta em 15 minutos; Difícil de um card em aprendizado, em 25 minutos; Bom e Fácil de um card em aprendizado, em 3 e 5 dias; o card em revisão segue o SM-2 do §3.5 (com o Errei em 15 minutos e o fator −0,20).
- O estado de cada card é **recalculado na leitura**, a partir da sequência das respostas dele, na ordem do tempo, como sempre (§3.8). Nada é regravado nem apagado: o histórico guarda as mesmas revisões, e a marca de qual regra valia quando cada uma foi feita continua no registro, só deixou de mudar a conta.
- O "não sabia" das revisões de antes dos quatro botões (§3.8) vale como o Errei da regra nova: o card volta em 15 minutos e fica em aprendizado, sem mudar o fator **(premissa)**. O "sabia" continua levando à caixa seguinte da regra antiga.
- **Consequência para o aluno:** o card cuja última resposta antiga foi Errei (que voltaria no dia seguinte) ou Difícil num card novo (que voltaria em 2 dias) passa a ter vencido 15 ou 25 minutos depois dessa resposta, e **pode aparecer vencido já hoje**, no "para revisar" do lote, mesmo que antes estivesse marcado para amanhã. Os cards depois de Bom ou Fácil mudam pouco: a escada recomeça do mesmo ponto, mas o intervalo de um card que antes passou por um Errei em dias pode encurtar ou alongar alguns dias.
- O histórico fabricado da demonstração (§7) também é feito pela regra nova: num dia de estudo, o card errado volta 15 minutos depois na mesma noite, e assim por diante, até sair do aprendizado ou até o quarto passo seguido; o card que fica em aprendizado ao fim da noite está vencido no dia seguinte.

## 4. Lote do dia

### 4.1. O limite

**Substituída por §4.5** (D32): o limite vale só para os cards novos. Até ali: o lote do dia tem até **20 cards** por dia, número que o aluno ajusta em Minha conta ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.2), como a meta de questões ([regras do Início](regras-negocio-inicio.md), §5). O baralho devolve o limite em vigor. O dia é o de Brasília, de 0h a 23h59.

### 4.2. Quais cards

**Substituída por §4.5** (D32), que mantém a ordem abaixo e tira o teto dos vencidos. Até ali: o lote era montado com os cards do baralho do curso ativo, nesta ordem:

1. os vencidos (§3.6), do mais atrasado ao mais recente, e no mesmo dia na ordem do baralho;
2. os novos, na ordem do baralho.

### 4.3. O que falta hoje

**Substituída por §4.5** (D32) quanto ao limite; os cards revisados hoje continuam aparecendo na página (§4.4). Até ali: os cards do baralho que o aluno já revisou hoje, por qualquer caminho (lote ou assunto), contam no limite. O que falta do lote é o limite menos os cards já revisados hoje, até o número de cards vencidos e novos. Ex.: com 20 de limite e 6 cards revisados hoje, faltam até 14. Revisar um card faz o número descer na hora, também no Início.

### 4.4. Lote concluído

Sem nada faltando, a página diz que o lote do dia está concluído e mostra quantos cards foram revisados hoje. O aluno ainda pode estudar um assunto (§5.1).

### 4.5. O limite vale só para os cards novos

Complementada por §4.7 (D43): o card errado não volta mais amanhã, e sim em 15 minutos, e entra no "para revisar" quando vence.

O limite do dia (de 5 a 100, padrão **20**, ajustável em Minha conta, [conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.4) é de **cards novos**: os vencidos não contam nele e entram todos, sem teto (D32). O lote do dia é, nesta ordem:

1. todos os cards vencidos (§3.6), do mais atrasado ao mais recente, e no mesmo dia na ordem do baralho;
2. os novos, na ordem do baralho, até o limite menos os cards do baralho vistos pela primeira vez hoje (por qualquer caminho, lote ou assunto).

Revisar hoje um card que já tinha sido visto antes não desconta do limite. Ex.: com 20 de limite, 35 cards vencidos e 6 cards novos já vistos hoje, o lote tem os 35 vencidos e mais até 14 novos. Revisar um card faz o número descer na hora, também no Início; um card errado (Errei) volta amanhã e não volta ao lote de hoje (§3.5). Diminuir o limite abaixo dos novos já vistos hoje só tira os novos: os vencidos continuam.

### 4.6. Quantos cards hoje

A página e o card do Início mostram o total de cards disponíveis hoje (vencidos mais novos, o que falta do lote) e a divisão: "6 para revisar · 14 novos". Sem vencido, "Nenhum para revisar"; sem novo, "nenhum novo". A página diz também o limite de novos ("Até 20 cards novos por dia, mais todas as revisões vencidas").

### 4.7. O card que volta em minutos

O card que volta em minutos (§3.9) entra no "para revisar" do lote do dia assim que vence (§3.10), sem contar no limite de novos, porque já foi visto: um card novo errado conta uma vez como novo, no dia em que foi visto pela primeira vez, e depois volta como revisão. Antes de vencer, ele não está no lote, e a página e o card do Início dizem quantos cards ainda voltam e a hora do próximo ("1 card volta às 14h15"); quando a hora chega, o número do lote sobe sozinho, sem recarregar a página.

## 5. Sessão de estudo

### 5.1. Começar

O aluno começa uma sessão de dois jeitos:

- **"Estudar o lote do dia"**, com os cards que faltam hoje (§4.5);
- **"Estudar este assunto"**, com todos os cards do assunto no baralho, na ordem do baralho, vencidos ou não.

A fila da sessão é a do momento em que ela começa: revisar não muda a fila.

### 5.2. O card

A sessão mostra um card por vez, com a posição ("Card 3 de 14"), o assunto e a frente. "Virar" mostra o verso, abaixo da frente.

### 5.3. Sabia ou não sabia

**Substituída por §5.6** (Parada 2, D29). Até ali, com o verso à vista, o aluno escolhia "Não sabia" ou "Sabia".

### 5.4. Atalhos de teclado

**Substituída por §5.7** (Parada 2, D29). Até ali: espaço ou `Enter` viravam o card; com o verso à vista, `1` ou `←` era "Não sabia" e `2` ou `→` era "Sabia". Como em Questões, os atalhos não valem num campo de texto nem com uma janela aberta ([regras de Questões](regras-negocio-questoes.md), §4.6).

### 5.5. Fim da sessão

No fim, a página mostra o resultado e oferece rever os cards errados, numa sessão nova só com eles, e "Voltar ao baralho" (os textos e as contas estão no §5.8). Sair no meio encerra a sessão; o que foi respondido fica gravado.

### 5.6. Os quatro botões

Complementada por §5.10 (D43): os botões também mostram minutos.

Com o verso à vista, o aluno escolhe um de quatro botões: **Errei**, **Difícil**, **Bom** ou **Fácil**. Cada botão mostra, embaixo do nome, quando o card volta se o aluno escolher aquele botão ("1 dia", "8 dias", "2 meses"), pela conta do §3.5: até 29 dias, em dias; de 30 a 364, em meses arredondados; com 365, "1 ano". A escolha é gravada na hora (§3.1) e passa ao próximo card. Não há desfazer. Errei conta como "não sabia"; Difícil, Bom e Fácil, como "sabia" (no Desempenho e no resultado da sessão).

### 5.7. Atalhos de teclado

Espaço ou `Enter` viram o card. Com o verso à vista, `1` é Errei, `2` é Difícil, `3` é Bom e `4` é Fácil (na fileira de números ou no teclado numérico). As setas não respondem mais. Como em Questões, os atalhos não valem num campo de texto nem com uma janela aberta ([regras de Questões](regras-negocio-questoes.md), §4.6), e a legenda dos atalhos some no celular.

### 5.8. O resultado com os quatro botões

Complementada por §5.9 (D43): a sessão só chega ao resultado depois de os cards que voltam em minutos voltarem, ou quando o aluno encerra a espera.

O fim da sessão mostra quantos cards foram respondidos com cada botão ("Errei 2 · Difícil 1 · Bom 5 · Fácil 2"). Com algum card errado, oferece "Rever os que errei", uma sessão nova só com eles, na ordem da fila e sem repetir; cada um mostra os intervalos do estado novo (o card errado recomeça, §3.5). Sem card errado, diz que o aluno acertou todos.

### 5.9. O card que volta durante a sessão

O card respondido com Errei, ou com Difícil em aprendizado, volta à sessão aberta quando vence (§3.10):

- enquanto há cards na fila, a sessão diz quantos estão voltando e a hora do próximo; o card que venceu entra logo depois do card que o aluno está respondendo, e a posição ("Card 15 de 16") passa a contar com ele;
- quando a fila acaba e ainda há card para voltar, a sessão não termina: mostra a hora do próximo e continua sozinha quando ele vence. O botão "Encerrar agora" vai ao resultado, e o card volta no lote do dia quando vencer (§4.7) **(premissa)**;
- sair da página, recarregar ou trocar de curso encerra a sessão como antes (§5.5): o que foi respondido fica gravado, e os cards que voltam aparecem no lote quando vencerem.

O resultado (§5.8) conta cada resposta, também as dos cards que voltaram: um card errado e depois acertado conta em Errei e no botão do acerto. "Rever os que errei" continua, com os cards errados ao menos uma vez na sessão.

### 5.10. Os botões em minutos

O botão que faz o card voltar em minutos mostra os minutos ("15 min", "25 min"); os outros mostram os dias, os meses ou o ano, como no §5.6. Ex.: num card novo, Errei "15 min", Difícil "25 min", Bom "3 dias" e Fácil "5 dias"; num card em revisão de 8 dias, Errei "15 min", Difícil "10 dias", Bom "20 dias" e Fácil "26 dias".

## 6. Carregamento e erro

Enquanto o baralho carrega, a página mostra o contorno do conteúdo. Se a carga falhar, a página mostra o erro e "Tentar de novo". Se a gravação de uma resposta falhar, o aviso aparece e o card continua na tela, para o aluno tentar de novo.

## 7. Dados da demonstração

O aluno demo chega com parte do baralho de Angra já revisada nas semanas anteriores, com acertos e erros: o lote do dia tem cards vencidos e novos. Desde a Parada 2, o histórico fabricado usa os quatro botões (§3.5), revendo cada card no dia em que ele volta; o store guardado antes continua válido (§3.8). Desde a D50, o histórico fabricado segue a regra dos minutos (§3.12), e o que já estava guardado é lido por ela.

## 8. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1.
- [Regras do Início](regras-negocio-inicio.md), §5.
- `plano/PRODUTO.md`, seções 3 e 4; decisões D12, D24, D29, D32 e D43 do plano.
- Código: `src/shared/lib/flashcard-review.lib.ts` (especificação do cálculo no `student-backend`).
