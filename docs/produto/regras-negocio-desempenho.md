# Produto — Regras de Negócio: Desempenho

Decisões de arquitetura: [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md) e adendos (o adendo do Desempenho em especial).

## 1. Objetivo

Definir o que o aluno vê em Desempenho (`/performance`): os números gerais, a taxa de acerto por disciplina e por assunto, a evolução no tempo, as questões que mais erra e o histórico de simulados e de quizzes. Tudo aqui é global ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

## 2. Escopo

### 2.1. Global

**Em parte substituída pelo §4.18** (D66): com curso, trocar de curso também reagrupa as disciplinas pelo edital do novo curso; os números não mudam.

O Desempenho é do aluno, e não do curso: conta as respostas de todos os cursos e de todas as origens (Questões, caderno, simulado). Trocar de curso não muda os números desta página; só muda a coluna da turma (§4.9) e os atalhos de cada linha (§4.10), que dependem do curso ativo. Uma questão que está em dois cursos conta uma vez só, com o mesmo histórico.

### 2.2. Taxonomia

**Substituída pelo §4.18** (D66): com curso, o Desempenho agrupa pelas seções do edital do curso ativo, com o que o edital não cobre em "Fora do edital"; sem curso, pela classificação do sistema.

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

**Em parte substituída pelo §4.18** (D66): com curso, as disciplinas e a ordem padrão são as do edital.

A aba começa com uma linha por disciplina em que o aluno respondeu alguma questão no período (§4.6), na ordem da classificação. Cada disciplina se expande nos assuntos dela, também na ordem da classificação (§4.8); o seletor "Disciplina", que trocava a vista, saiu (decisão D41 do plano). Disciplina ou assunto sem resposta no período não aparece.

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

A aba mostra a rosca do período (§4.7), um gráfico de barras horizontais com a taxa de acerto de cada disciplina, numa escala de 0% a 100%, e a tabela com os números da §4.2. A tabela é a alternativa aos gráficos: tem tudo o que eles mostram.

### 4.5. Questão em vários assuntos

A questão em mais de um assunto ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4; decisão D35 do plano) conta **em cada um dos assuntos** dela: as respostas, os acertos, a questão e o erro pendente entram na linha de cada assunto. Na disciplina, ela conta **uma vez só**, mesmo com dois assuntos da mesma disciplina: a linha da disciplina nunca soma a mesma resposta duas vezes. Por isso a soma das linhas de assunto pode passar da linha da disciplina. Questão em duas disciplinas conta uma vez em cada uma; os números gerais (§3) contam cada resposta uma vez.

Nas "Questões que mais erra" (§6.2), a disciplina e o assunto mostrados são os principais.

### 4.6. Período

A aba inteira (a rosca, o gráfico e a tabela) conta só as respostas do período escolhido (decisão D40 do plano): **Hoje**, **7 dias**, **15 dias**, **30 dias** ou **Personalizado**. "N dias" são hoje e os N − 1 dias antes, inteiros; os dias são os de Brasília, no relógio real (§2.3). O padrão é **30 dias** (**substituído pelo §4.12**, D51: o padrão passou a 7 dias). No personalizado, o aluno escolhe no calendário o primeiro e o último dia (os dois entram); o calendário não oferece dia depois de hoje. Enquanto o intervalo não está completo, a aba segue mostrando o padrão. A aba diz o intervalo em uso ("De 16/11/2026 a 15/12/2026"). Os números gerais (§3) e as outras abas não mudam com o período.

### 4.7. Rosca de acertos e erros

**Em parte substituída pelo §4.13 e pelo §4.14** (D52 e o pedido de 16/12/2026): as cores valem para todos os gráficos, e o centro da rosca responde ao mouse, ao foco e ao toque, sem tooltip.

No alto da aba, uma rosca mostra as respostas do período: os **acertos em verde** e os **erros em vermelho**, com a **taxa de acerto no centro** (decisão D39 do plano). Para não depender só da cor, a legenda ao lado escreve cada parte com ícone, número e texto ("Acertos: 120", "Erros: 64"), e o centro escreve a taxa e "de acerto". Os dois tons diferem também na luminosidade, para quem não distingue vermelho de verde. Cada resposta conta uma vez, mesmo a da questão em vários assuntos (§4.5). Sem resposta no período, a rosca dá lugar a "Nenhuma resposta no período", com o convite para mudar o período.

### 4.8. Disciplina que se expande

Clicar no nome da disciplina **expande a linha** e mostra os assuntos dela logo abaixo, sem trocar de página (decisão D41 do plano); clicar de novo fecha. Várias podem ficar abertas, e as abertas ficam no endereço. A disciplina aberta que some num período sem resposta dela continua aberta quando volta a aparecer. A disciplina é um botão que diz se está aberta, e abre com clique, `Enter` ou espaço. As linhas de assunto têm os mesmos números da §4.2, recuadas sob a disciplina.

### 4.9. Posição na turma

**Complementada pelo §4.19** (premissa V10): os números de cada colega contam cada questão uma vez na disciplina, como os do aluno.

Uma coluna mostra a posição do aluno na turma em **percentil**: "Melhor que 72% da turma", por disciplina e por assunto, no mesmo período (decisão D41 do plano).

- **A turma** são os outros alunos do **curso ativo**. A página diz qual ("Turma: GCM de Angra"). É a única parte do Desempenho que depende do curso: trocar de curso muda essa coluna e mais nada nos números.
- **A comparação** é a taxa de acerto na mesma disciplina ou no mesmo assunto, no mesmo período. A taxa de cada colega é a do Desempenho dele, global como a do aluno (§2.1).
- **A conta:** entre os colegas com 10 respostas ou mais naquela linha e período, o percentil é a porcentagem dos que têm taxa **menor** que a do aluno, com os de taxa **igual** contando metade, arredondada ao inteiro: `(menores + iguais ÷ 2) ÷ colegas × 100`.
- **Sem comparação, um traço:** quando o aluno tem menos de 10 respostas na linha (a mesma régua de "Poucas respostas", §4.3), ou quando menos de 5 colegas têm 10 respostas ou mais nela. O traço explica o motivo ao passar o mouse e para o leitor de tela.

### 4.10. Resolver questões e Estudar assunto

**Em parte substituída pelo §4.20** (D68): sem curso, "Estudar assunto" não aparece. **Em parte substituída pelo §4.21** (D70): com curso, as linhas dentro de "Fora do edital" levam a "Todas as questões". **Complementada pelo §4.22**: os atalhos são botões de ícone, com o texto no tooltip.

Cada linha tem dois atalhos (decisão D42 do plano):

- **Resolver questões** abre Questões no curso ativo, filtrada pela disciplina da linha (`?disciplineIds=[…]`) ou pelo assunto (`?topicIds=[…]`) ([regras de Questões](regras-negocio-questoes.md), §3.11). Quando o curso ativo não tem questão da disciplina ou do assunto, o botão fica desabilitado e diz isso.
- **Estudar assunto** abre o Aprendizado: na linha de assunto, o assunto aberto (`?topicId=…`); na linha da disciplina, a lista com a disciplina aberta (`?open=[…]`) ([regras de Aprendizado](regras-negocio-aprendizado.md), §2.5). Só aparece quando o curso ativo tem resumo ou mapa do assunto (na disciplina, de algum assunto dela), o mesmo critério do caderno de erros ([regras de Cadernos](regras-negocio-cadernos.md), §5.10).

### 4.11. Ordenar a tabela

O aluno ordena a tabela clicando no título de uma coluna (decisão D46 do plano): disciplina ou assunto (pelo nome), respostas, acertos, taxa, questões, erros pendentes, situação e turma. A coluna dos atalhos não ordena.

- **O ciclo de cliques** é o das tabelas do produto: o primeiro clique ordena do maior para o menor (no nome, de Z a A), o segundo do menor para o maior, e o terceiro volta à **ordem padrão**, a da classificação (§4.1). O título da coluna em uso mostra a seta da direção e diz a direção ao leitor de tela.
- **Disciplinas e assuntos:** a ordem vale para as disciplinas e, dentro de cada disciplina aberta, para os assuntos dela, pelo mesmo critério. Os assuntos nunca saem da disciplina.
- **Sem valor, sempre no fim:** na coluna Turma, o traço (§4.9), e na coluna Situação, "Poucas respostas" (§4.3), ficam depois dos outros nas duas direções. A situação ordena de Bom a Atenção.
- **Empate:** vale a ordem padrão entre os empatados.
- A coluna e a direção ficam no endereço (§9).

### 4.12. Período padrão de 7 dias

Desde a decisão D51 do plano (16/12/2026), que muda a premissa M1, a aba por disciplina e assunto abre em **Últimos 7 dias** (hoje e os 6 dias antes, nos dias de Brasília). O padrão continua fora do endereço; por isso, um link guardado antes, sem `?period=`, passa a abrir em 7 dias, e quem quer 30 dias escolhe no seletor (o endereço passa a levar `?period=30d`). A consulta `GET /me/performance/subjects` sem período também responde com 7 dias.

### 4.13. Verde para acertos, vermelho para erros, em todos os gráficos

**Em parte substituída pelo §4.16** (D61): as barras por disciplina deixaram o vermelho e mostram só a taxa em verde sobre um trilho neutro.

Desde a decisão D52 do plano (16/12/2026), que muda a premissa M7, **todos os gráficos do Desempenho** usam verde para os acertos e vermelho para os erros, e não só a rosca: a rosca (§4.7), a evolução (§5.2) e as barras por disciplina (§4.4), que passam a mostrar a taxa de acerto em verde e o resto até 100% em vermelho, com a taxa escrita no fim de cada barra.

- **Tons:** verde esmeralda 600 e vermelho 800 no tema claro; verde esmeralda 600 e vermelho 700 no escuro. O par difere muito em luminosidade (o vermelho é bem mais escuro que o verde), para quem não distingue vermelho de verde (deuteranopia e protanopia). Conferidos no validador de paleta sobre a cor real do cartão nos dois temas: no claro, separação para daltonismo ΔE 15,4 (deutan; o mínimo pedido é 8), 32,8 na visão comum, contraste de 3:1 ou mais com o cartão; no escuro, ΔE 10,6 (deutan) e 32,9, contraste de 3:1 ou mais. Como os dois ficam acima do mínimo, não é preciso textura; ainda assim, as partes empilhadas se separam por uma borda de 2 px da cor do cartão.
- **A cor nunca é a única pista:** a legenda de cada gráfico escreve "Acertos" e "Erros" com ícone (o visto e o X); a rosca e as barras têm rótulos diretos com os números; e a tabela de cada aba é a alternativa com todos os números.
- A situação da linha (Bom, Regular, Atenção) continua com ícone e texto (§4.3), e não usa estas cores como única pista.

### 4.14. O centro da rosca responde ao mouse, ao foco e ao toque

Pedido do aluno de 16/12/2026: o tooltip flutuante da rosca cobria a taxa do centro e os dois ficavam ilegíveis. A rosca **não tem tooltip**; o próprio centro é a leitura:

- Sem nada em destaque, o centro mostra a taxa de acerto ("68% de acerto").
- Com o mouse sobre uma parte, ou com o foco num item da legenda, o centro mostra aquela parte, com o número e a fatia ("261 acertos · 68%", "125 erros · 32%"), e a parte em destaque fica cheia enquanto a outra esmaece um pouco.
- **Teclado:** os itens da legenda são botões; o foco num deles destaca a parte, e o centro avisa a mudança ao leitor de tela, sem roubar o foco.
- **Toque:** tocar numa parte ou num item da legenda destaca a parte; tocar de novo, ou fora, volta à taxa.
- A legenda continua com os números das duas partes.
- Nos outros gráficos do Desempenho, o tooltip não cobre rótulos: na evolução, fica no alto do gráfico, acima das barras do período em destaque; nas barras por disciplina, fica preso ao lado esquerdo da área das barras, longe da taxa escrita no fim de cada barra.

### 4.15. Sem curso

**Em parte substituída pelo §4.20** (D68): sem curso, "Estudar assunto" e o link do histórico de quizzes vazio não aparecem.

O Desempenho já era global (§2.1) e funciona igual sem curso (D57; [cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). Só o que dependia do curso ativo muda:

- **A coluna "Turma"** (§4.9) mostra o traço em todas as linhas, com o motivo "Escolha um curso para se comparar com a turma" ao passar o mouse e para o leitor de tela; no lugar da linha "Turma: …" acima da tabela, uma linha curta diz que a turma são os colegas de um curso, com o link "Escolher curso" ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.14) **(premissa)**.
- **Os atalhos** (§4.10) contam no catálogo inteiro: "Resolver questões" fica desabilitado só quando nenhuma questão do catálogo tem a disciplina ou o assunto, e abre Questões sem curso; "Estudar assunto" aparece quando algum curso tem resumo ou mapa do assunto.

### 4.16. As barras por disciplina: só a taxa, sobre um trilho

**Complementada pelo §4.18** (D66): com curso, a barra "Fora do edital" fica no fim, fora da ordem.

Desde a decisão D61 do plano (16/12/2026), que muda a premissa N6 nas barras por disciplina, o gráfico "Taxa de acerto por disciplina" (§4.4) deixa o vermelho, que pesava demais na leitura:

- **Cada barra é só a taxa de acerto, em verde** (o mesmo verde do §4.13), **sobre um trilho neutro** de 0% a 100%, no cinza claro do tema, sem vermelho. A taxa fica escrita no fim de cada linha, na cor do texto. Disciplina com 0% mostra o trilho vazio e "0%"; disciplina sem resposta no período mostra o trilho vazio e "—".
- **Cor validada:** o verde contra o trilho e contra o cartão, nos dois temas, no validador de paleta: no claro, contraste de 3,0:1 com o trilho e 3,3:1 com o cartão; no escuro, 4,8:1 com o trilho e 5,3:1 com o cartão.
- **A ordem** é a da taxa de acerto, da maior para a menor; no empate, a disciplina com mais respostas primeiro, e depois a ordem da classificação (§4.1). As disciplinas com "Poucas respostas" (§4.3) vêm no fim, pelo mesmo critério entre si, e as sem resposta no período por último. A ordem do gráfico não muda a da tabela, que segue a §4.11.
- **A legenda** fica só com "Acertos" e o ícone do visto: o trilho não é uma série, e o título e a taxa escrita já dizem o que a barra é.
- **Os nomes no eixo** quebram em até duas linhas inteiras, por palavra, em vez de cortar no meio; o nome que nem assim cabe termina com reticências na segunda linha. O nome inteiro aparece ao passar o mouse sobre o nome, no tooltip da barra e na tabela, e o gráfico, para o leitor de tela, é uma imagem com rótulo, porque a tabela tem todos os números.
- A rosca (§4.7) e a evolução (§5.2) continuam em verde e vermelho.

### 4.17. O cursor de mão só onde o clique faz algo

Pedido de 16/12/2026: a rosca mostrava o cursor de mão sobre as partes, mas o clique não fazia nada no computador (o mouse já mostra a parte no centro, §4.14). Nos gráficos do produto, **o cursor de mão aparece só onde o clique faz algo**:

- **Rosca:** as partes ficam com o cursor comum; o toque continua escolhendo a parte, como no §4.14. Os itens da legenda, que são botões e fixam a parte, mantêm o cursor de mão.
- **Barras por disciplina e evolução:** cursor comum em todo o gráfico; o mouse mostra o tooltip, e o clique não faz nada.
- **Semana do Início:** cursor comum nas colunas ([regras do Início](regras-negocio-inicio.md), §3.7).
- O cartão da rosca fica com a altura do conteúdo dele, com a rosca e a legenda no alto, em vez de esticar até a altura do cartão das barras ao lado com um vazio embaixo.

### 4.18. Com curso, pelo edital, e "Fora do edital"

**Em parte substituída pelo §4.21** (D70): o "Resolver questões" das disciplinas e assuntos dentro de "Fora do edital" leva a "Todas as questões".

Desde a decisão D66 do plano (16/12/2026), que substitui o §2.2 e muda o §4.1, a aba por disciplina e assunto segue o **edital do curso ativo** ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18). Sem curso (§4.15), nada muda: a classificação do sistema.

- **As disciplinas** são as seções do edital, com o nome e na ordem do edital (a ordem padrão da tabela, §4.11), e os assuntos de cada uma são os que a seção cobra, na ordem do edital. A questão conta em cada disciplina do edital dos assuntos dela, uma vez só em cada uma (§4.5). Em São Gonçalo, a Lei de Tortura conta em "Legislação Extravagante".
- **"Fora do edital".** O que o aluno respondeu e o edital do curso ativo não cobre (o assunto não está em nenhuma seção, como uma questão de um caderno de outro curso ou, desde a D69, uma respondida em "Todas as questões", [regras de Questões](regras-negocio-questoes.md), §2.4) conta na rosca (§4.7) e aparece num grupo próprio, **"Fora do edital"**, no fim da tabela: uma linha do grupo, com os números da §4.2 somados (cada questão uma vez) e a situação (§4.3), seguida das disciplinas do sistema dessas respostas, cada uma com os assuntos dela, como qualquer disciplina (abre e fecha, §4.8). A ordenação da tabela (§4.11) vale dentro de cada parte: as disciplinas do edital entre si, e as de fora entre si; o grupo fica sempre no fim **(premissa)**. A linha do grupo não tem posição na turma nem atalhos; as disciplinas e os assuntos dentro dele têm, como as outras linhas.
- **No gráfico por disciplina** (§4.16), "Fora do edital" é **uma barra só, no fim**, com a taxa do grupo, fora da ordem pela taxa **(premissa)**: é o resto do que o aluno respondeu, e não uma disciplina do curso.
- **Sem resposta fora do edital no período**, o grupo e a barra não aparecem.
- **Posição na turma** (§4.9): por disciplina do edital, somando os assuntos dela (**substituído pelo §4.19**: cada questão do colega conta uma vez na disciplina, como a do aluno); os colegas são os do curso ativo, como antes.
- **Atalhos** (§4.10): "Resolver questões" na disciplina abre Questões com a disciplina do edital (`?disciplineIds=[…]`, [regras de Questões](regras-negocio-questoes.md), §3.15), e conta as questões do curso que a têm; "Estudar assunto" abre o Aprendizado com a disciplina do edital aberta.
- **As disciplinas abertas no endereço** (§4.8 e §9) são as do edital; uma de antes da D66 não abre nada.
- **"Questões que mais erra"** (§6.2) e o **histórico de quizzes** (§8) mostram, com curso, a disciplina do edital; a questão ou o quiz fora do edital mostra a disciplina do sistema **(premissa)**.
- **API:** `GET /me/performance/subjects` com `courseId` traz em `disciplines` as disciplinas do edital (ids das seções) e o campo novo **`outOfSyllabus`**: nulo sem curso ou sem resposta fora do edital no período; senão, os números do grupo (`answered`, `correct`, `questions`, `pendingErrors`) e `disciplines`, as disciplinas do sistema, no formato de sempre. `GET /me/performance` aceita `courseId` opcional, só para os nomes das "Questões que mais erra" e do histórico de quizzes.

### 4.19. Os colegas contados por questão, como o aluno

Premissa V10 da rodada 10, corrigida a pedido do usuário (16/12/2026). Na posição na turma (§4.9), a linha da disciplina de cada colega somava as linhas de assunto dele, e a questão com dois assuntos da mesma disciplina contava duas vezes para o colega e uma para o aluno. Agora os números de cada colega seguem **a mesma regra dos do aluno** (§4.5):

- **No assunto,** cada questão do colega que tem o assunto, com as respostas e os acertos dela.
- **Na disciplina,** cada questão do colega **uma vez só**, mesmo com dois assuntos da mesma disciplina. Vale para a disciplina do edital (§4.18), para a do sistema sem curso (que hoje não tem turma, §4.15) e para as disciplinas dentro de "Fora do edital". A linha do grupo "Fora do edital" continua sem posição na turma.
- **A conta do percentil** (§4.9) não muda: só os números de cada colega, que entram nela.
- **API:** a resposta de `GET /me/performance/subjects` não muda. O servidor junta as respostas de cada colega por questão, como as do aluno, antes de somar por assunto e por disciplina; somar uma tabela por assunto não dá a linha da disciplina.

### 4.20. Sem curso, sem "Estudar assunto" nem o link para os quizzes

Desde a decisão D68 do plano (16/12/2026), que muda o §4.10, o §4.15 e a premissa U1: o Aprendizado e o Quiz pedem um curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.17). Sem curso ativo:

- **"Estudar assunto" não aparece** em nenhuma linha da tabela por disciplina e assunto (§4.10). "Resolver questões" continua, no catálogo inteiro (§4.15).
- **O histórico de quizzes vazio** (§8) mostra só "Nenhum quiz respondido ainda.", **sem o link "Ver quizzes"**.
- Com curso, nada muda: os dois aparecem como antes (o link só quando o curso ativo tem quiz) **(premissa)**.
- **API:** `GET /me/performance/subjects` sem `courseId` traz `hasLearn: false` em todas as linhas (disciplinas e assuntos, também dentro de `outOfSyllabus`). `GET /me/performance` ganha **`hasQuizzes`**: verdadeiro quando o curso pedido (`courseId`) tem algum quiz; sem `courseId`, falso. A tela não decide: mostra o que vem.

### 4.21. "Fora do edital" leva a "Todas as questões"

Desde a decisão D70 do plano (16/12/2026), que muda o §4.10, o §4.18 e a premissa W5. Com curso, as disciplinas do sistema e os assuntos **dentro do grupo "Fora do edital"** (§4.18) deixam de dizer "Sem questões no curso": **"Resolver questões" abre Questões em "Todas as questões", já filtrada** pela disciplina do sistema (`?scope=all&disciplineIds=[…]`) ou pelo assunto (`?scope=all&topicIds=[…]`) ([regras de Questões](regras-negocio-questoes.md), §2.4 e §3.16). O nome para o leitor de tela diz que é em "Todas as questões".

- **A conta** que habilita o botão é a de "Todas": as questões do catálogo inteiro que têm a disciplina do sistema (por algum assunto) ou o assunto entre os seus. Sem nenhuma (a questão saiu de todos os cursos), o botão continua desabilitado, como no §4.10.
- **As disciplinas do edital e os assuntos delas** não mudam: Questões em "Meu curso", com a conta do curso (§4.10 e §4.18).
- **A linha do próprio grupo "Fora do edital"** continua sem atalhos e sem posição na turma (§4.18).
- **"Estudar assunto"** segue a regra de sempre (§4.10): aparece só quando o curso ativo tem resumo ou mapa do assunto (na disciplina, de algum assunto dela).
- **Sem curso**, nada muda: Questões já é o catálogo inteiro, e o link vai sem escopo (§4.15); "Estudar assunto" continua sem aparecer (§4.20).
- **API:** cada linha de `GET /me/performance/subjects` (disciplinas e assuntos, também dentro de `outOfSyllabus.disciplines`) traz o campo novo **`questionsScope`**: `"course"` nas linhas do edital, `"all"` nas de `outOfSyllabus`, e `null` sem `courseId`. `questionCount` conta no recorte que `questionsScope` diz (o curso; o catálogo inteiro com `"all"` ou sem curso). A tela não decide: monta o link pelo que vem (com `"all"`, `scope=all` no endereço).

### 4.22. A tabela cabe na tela sem rolar de lado

Pedido de 16/12/2026 (rodada 14): a 1366 px, com a barra lateral aberta, a tabela por disciplina e assunto passava da largura do cartão, e era preciso rolar de lado para chegar aos atalhos. Agora, a partir de 1280 px com a barra lateral aberta, **a tabela inteira cabe**, com as mesmas colunas, os mesmos números e a mesma ordenação (§4.11):

- **Os atalhos** (§4.10) são botões de ícone, um haltere para "Resolver questões" e um livro para "Estudar assunto". O texto aparece no tooltip, ao passar o mouse e no foco do teclado; o nome para o leitor de tela continua o de antes, com a disciplina ou o assunto (e "em Todas as questões" dentro de "Fora do edital", §4.21). Sem questões no recorte, o haltere fica esmaecido, sem ação e sem o cursor de mão, e continua no foco, para o tooltip dizer o motivo: "Sem questões no curso" quando a conta é a do curso (§4.10); "Sem questões" quando é a do catálogo inteiro, dentro de "Fora do edital" (§4.21) ou sem curso (§4.15). No toque, onde não há tooltip, o texto aparece ao lado do ícone, e o botão fica mais alto, para o dedo; por isso, numa tela de toque larga (um tablet deitado), a tabela pode voltar a rolar de lado **(premissa)**.
- **Quando falta espaço** (a 1280 px com a barra aberta), a situação e a turma quebram em duas linhas, e o nome da disciplina ou do assunto quebra por palavra; com espaço (a 1366 px, ou com a barra recolhida), ficam numa linha só. Nada é cortado.
- **No celular**, a tabela continua rolando de lado dentro do cartão, como antes, sem levar a página junto, e mais estreita.

## 5. Evolução

### 5.1. Por dia ou por semana

O aluno escolhe ver por dia (os últimos 28 dias, até hoje) ou por semana (as últimas 12 semanas, até a semana em andamento). Dia ou semana sem resposta aparece com zero, para o tempo não encolher.

### 5.2. Gráfico

Barras empilhadas, uma por dia ou semana: acertos embaixo e erros em cima, na mesma escala (número de respostas), com a legenda. A taxa de acerto do período aparece ao passar o mouse e na tabela. Acertos em verde e erros em vermelho desde a D52 (§4.13). A semana em andamento e o dia de hoje estão incompletos, e a tabela diz isso.

### 5.3. Tabela

Uma linha por período, do mais recente ao mais antigo: respostas, acertos e taxa de acerto. Sem resposta no período, a taxa é um traço.

## 6. Questões que mais erra

### 6.1. Quais

As 10 questões com mais respostas erradas, de qualquer curso. Empate: a que foi errada por último vem antes. Questão que o aluno nunca errou não entra.

### 6.2. O que cada uma mostra

**Em parte substituída pelo §4.18** (D66): com curso, a disciplina é a do edital.

O código público (`#100001`), a disciplina e o assunto, o começo do enunciado, os erros sobre as tentativas ("3 erros em 4 tentativas") e se a última resposta foi certa ou errada, com ícone e texto.

### 6.3. Ver suas respostas

"Ver suas respostas" abre as tentativas do aluno na questão, da mais recente à mais antiga, como o Histórico de Questões ([regras de Questões](regras-negocio-questoes.md), §7): a data, a letra marcada, certo ou errado e a origem (Questões, caderno ou simulado).

## 7. Histórico de simulados

Todas as tentativas entregues, de todos os cursos, da mais recente à mais antiga: o nome do simulado, o curso, o dia da entrega, os acertos sobre as questões, a taxa e o aviso "Entregue no fim do tempo" quando foi o caso. "Ver resultado" abre o resultado da tentativa ([regras de Simulados](regras-negocio-simulados.md), §6 e §8), onde estão a nota no critério do edital e o veredito.

## 8. Histórico de quizzes

**Em parte substituída pelo §4.18** (D66): com curso, a disciplina é a do edital. **Em parte substituída pelo §4.20** (D68): sem curso, o histórico vazio não leva aos quizzes.

Um quiz por linha, dos que o aluno já respondeu, do respondido por último ao mais antigo: o nome, a disciplina, os itens vistos e os dominados sobre o total de itens, as respostas e os acertos, e a última vez. O domínio é o do Quiz: a última resposta ao item foi certa ([regras de Quiz](regras-negocio-quiz.md), §4).

## 9. Navegação

A aba aberta, a disciplina escolhida (§4.1) e o período da evolução (§5.1) ficam no endereço: recarregar ou compartilhar o link abre a mesma vista. Um valor desconhecido no endereço é ignorado e a página abre no padrão. Desde a rodada 2 de ajustes: o período da aba por disciplina e assunto (§4.6) vai em `?period=` (`today`, `7d`, `15d`, `30d` ou `custom`; o padrão, 30 dias (7 dias desde a D51, §4.12), fica fora do endereço), com `?from=` e `?to=` (`AAAA-MM-DD`) no personalizado; as disciplinas abertas (§4.8), em `?open=[…]`; a ordenação da tabela (§4.11), em `?sort=` (`name`, `answered`, `correct`, `accuracy`, `questions`, `pending`, `status` ou `class`) e `?dir=` (`asc` ou `desc`), fora do endereço na ordem padrão; o agrupamento da evolução (§5.1), que usava `?period=`, passou a `?groupBy=` (`day` ou `week`). O link antigo com `?disciplineId=` abre aquela disciplina expandida; o antigo `?period=day` ou `?period=week` vira o `?groupBy=` da evolução, e a aba por disciplina fica no período padrão.

## 10. Sem resposta, carregamento e erro

Quem ainda não respondeu nenhuma questão vê os números zerados e, em cada aba, o convite para começar por Questões. Quem já respondeu, mas não no período escolhido, vê na aba por disciplina e assunto "Nenhuma resposta no período" (§4.7). Enquanto carrega, a página mostra o contorno do conteúdo. Se a carga falhar, mostra o erro e "Tentar de novo".

## 11. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §4.
- [Regras de Questões](regras-negocio-questoes.md), §7 (Histórico).
- [Regras de Simulados](regras-negocio-simulados.md), §4.5, §6 e §8.
- [Regras de Quiz](regras-negocio-quiz.md), §4.
- [Regras de Aprendizado](regras-negocio-aprendizado.md), §2.5; [regras de Cadernos](regras-negocio-cadernos.md), §5.10.
- `old-project/entregas/simulador/js/desempenho.js`: tabelas por tema, "Questões que você mais erra", gráfico de evolução com a tabela.
