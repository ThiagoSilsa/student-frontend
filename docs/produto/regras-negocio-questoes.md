# Produto — Regras de Negócio: Questões

Decisões de arquitetura: [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md) e adendos.

## 1. Objetivo

Definir a página de Questões (`/questions`): o que ela mostra, como o aluno filtra, resolve e confere a correção, e o que ele vê nas abas da questão (Gabarito, Comentários, Estatística e Histórico). Também define a denúncia de problema na questão e o que muda quando o aluno responde. A mesma tela resolve os cadernos (F5).

## 2. O que aparece

### 2.1. Questões do curso ativo

**Em parte substituída pelo §2.4** (D69): com curso, a página abre nas questões do curso ativo ("Meu curso"), e o aluno pode passar a todas as questões.

A página mostra as questões do curso ativo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §3.2). Trocar de curso troca as questões, mas nunca o histórico: uma questão que está nos dois cursos tem as mesmas respostas nos dois.

### 2.2. Ordem

As questões aparecem na ordem do código público (`#100001`, `#100002`...). A mesma consulta sempre traz a mesma ordem.

### 2.3. Sem curso

Desde a D57 (16/12/2026), o aluno sem curso também resolve questões ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4 e §5.10). Sem curso ativo:

- a lista traz **todas as questões do catálogo** (as que estão em algum curso), e o cabeçalho diz "Todas as questões" no lugar do nome do curso;
- os filtros oferecem as opções do catálogo inteiro, com as contagens de faceta do §3.14 sobre ele;
- "Criar caderno" funciona com os filtros em uso sobre o catálogo inteiro; o caderno guarda o curso vazio e diz só "Criado por filtro" ([regras de Cadernos](regras-negocio-cadernos.md), §3.1 e §6.2);
- o gabarito mostra os resumos do assunto de qualquer curso (§5.4) **(substituído pelo §5.5, D65: sem curso, o gabarito não tem o botão do resumo)**;
- escolher o primeiro curso, ou remover o último, segue o §3.5: os valores que o recorte novo não tem saem, e a lista volta à primeira página ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.13).

A consulta sem curso não leva `courseId` (§3.11); o resto do contrato é o mesmo.

### 2.4. "Meu curso" ou "Todas as questões"

Desde a decisão D69 do plano (16/12/2026), que muda o §2.1 e a premissa V3, **o aluno com curso pode resolver questões fora do edital do curso** (ex.: Direitos Humanos em São Gonçalo, que o edital não cobra). No topo da página, acima dos filtros, uma chave com duas opções:

- **"Meu curso"** (o padrão, com que a página abre): as questões do curso ativo, com as disciplinas do edital nos filtros e na trilha, como antes (§2.1, §3.15 e §4.17).
- **"Todas as questões"**: o catálogo inteiro (as questões que estão em algum curso), como sem curso (§2.3): os filtros oferecem as disciplinas do sistema, com as contagens de faceta do §3.14 sobre o catálogo inteiro, e o subtítulo diz "Todas as questões" com o total. Uma linha curta abaixo da chave diz que entram também as questões fora do edital do curso.

Regras da chave:

- **Ela é uma escolha só entre as duas**, com o foco pelo `Tab` e a troca pelas setas (o grupo de botões do produto, o mesmo do Quiz e da Evolução no Desempenho); a opção em uso fica marcada, e o cursor de mão vale nas duas.
- **Sem curso, a chave não aparece:** só existe o catálogo inteiro (§2.3).
- **Responder em "Todas"** é como em "Meu curso" (§4.5 e §10): a resposta entra no histórico global. O que o edital do curso ativo não cobre aparece no Desempenho em "Fora do edital" ([regras de Desempenho](regras-negocio-desempenho.md), §4.18). O ranking da semana continua contando só as questões de cada curso (a questão que não está no curso não conta no ranking dele, [regras de Ranking](regras-negocio-ranking.md), §3.1). O resumo do gabarito segue o §5.4: os resumos dos cursos do aluno, também os de um curso que não é o ativo.
- **Os filtros, o endereço e a troca** estão no §3.16; a trilha de uma questão vista em "Todas", no §4.18.

## 3. Filtros

### 3.1. Os filtros

Cada filtro aceita **vários valores**, ou "Todos" quando nenhum está escolhido (decisão D36 do plano; antes da D36, um valor só). Como os valores se combinam está no §3.9. **Em parte substituída pelo §3.15** (D66): com curso, as disciplinas são as do edital.

| Filtro      | Valores                                                                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Disciplina  | As disciplinas que têm questões no curso                                                                                                         |
| Assunto     | Os assuntos com questões no curso, das disciplinas escolhidas (ou de todas, §3.10)                                                               |
| Subassunto  | Os subassuntos dos assuntos escolhidos (§3.10)                                                                                                   |
| Origem      | Prova anterior ou inédita ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §6.2)                                                         |
| Banca       | As bancas das provas anteriores do curso                                                                                                         |
| Ano         | Os anos das provas anteriores do curso, do mais recente ao mais antigo                                                                           |
| Dificuldade | Fácil, média ou difícil                                                                                                                          |
| Formato     | O estilo do enunciado: classificação, palavra da lei, caso prático, correspondência ("respectivamente"), reescrita, troca de termo ou enumeração |
| Situação    | Não respondidas, respondidas, que acertei ou que errei (§3.3)                                                                                    |

Cada opção mostra quantas questões o curso tem com ela; uma questão em dois assuntos conta nos dois, e uma vez só na disciplina ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4). O painel diz quantas questões o recorte inteiro traz. Desde a D48, a contagem de cada opção acompanha os outros filtros (§3.14).

### 3.2. Dependências

**Substituída pelo §3.10** (decisão D36 do plano). Com um valor por filtro, valia: o assunto pertence a uma disciplina, e o subassunto a um assunto; escolher outra disciplina tirava o assunto e o subassunto que não eram dela, e escolher outro assunto tirava o subassunto. O subassunto só se escolhia com um assunto escolhido.

### 3.3. Situação

A situação de uma questão sai da **última resposta** do aluno a ela, de qualquer origem (Questões, caderno, simulado) e em qualquer curso:

- **não respondida:** o aluno nunca respondeu;
- **respondida:** respondeu ao menos uma vez;
- **que acertei:** a última resposta está certa;
- **que errei:** a última resposta está errada.

A situação vale no instante em que o aluno aplicou os filtros. Responder durante a resolução não tira a questão da lista nem muda a posição das seguintes; a lista só se refaz quando um filtro muda ou o aluno volta à página.

### 3.4. Filtros no endereço

Os filtros ficam no endereço da página: recarregar ou compartilhar o link abre o mesmo recorte. Com vários valores, o formato do endereço e a leitura dos links antigos estão no §3.11. A posição da questão aberta deu lugar à página e ao tamanho da página (§3.8). Mudar qualquer filtro volta à primeira página. Um assunto vindo do Início ("Continuar de onde parou", [regras do Início](regras-negocio-inicio.md), §4) chega pelo endereço como qualquer filtro.

### 3.5. Trocar de curso

**Em parte substituída pelo §3.15** (D66): as disciplinas de cada curso são as do edital dele, e trocar de curso tira a disciplina escolhida.

Ao trocar de curso, a tela volta à primeira página (§3.8). O valor que o novo curso não tem (uma disciplina que ele não cobra, um assunto fora dele) sai; os que o novo curso também tem ficam. Com vários valores, sai só o valor que falta: com Constitucional e Informática escolhidas, num curso sem Informática fica Constitucional. O filtro que fica sem valor sai; o subassunto cujo assunto saiu também sai (§3.10).

### 3.6. Sem resultado

Curso sem questões diz que o curso ainda não tem questões. Filtros sem resultado dizem que nenhuma questão corresponde aos filtros e oferecem limpar os filtros.

### 3.7. Criar caderno com os filtros

O botão "Criar caderno" grava num caderno novo as questões que os filtros em uso trazem, com todos os valores escolhidos (§3.9), no curso ativo ([regras de Cadernos](regras-negocio-cadernos.md), §3.1). A janela pede o nome e diz quantas questões entram; sem questão, ou com mais de 500, o botão não cria. Criado o caderno, o aviso oferece abri-lo.

### 3.8. Página e tamanho no endereço

A página (`?page=`) e o tamanho dela (`?pageSize=`: 5, 10 ou 20 questões, **20 por padrão**; decisão D28 do plano) ficam no endereço, com os filtros. Os valores padrão (página 1 e 20 por página) ficam fora dele. Um valor que não vale (página 0, tamanho 15, um texto) é ignorado e vale o padrão; uma página além da última abre a última.

- Mudar um filtro volta à primeira página e mantém o tamanho.
- Mudar o tamanho mantém na tela a primeira questão da página aberta. Ex.: na página 2 com 20 por página (questões 21 a 40), passar a 5 abre a página 5 (questões 21 a 25).
- Um link com a posição de uma questão (`?position=37`, o formato de antes da Parada 2) abre a página que tem a questão 37, com ela ativa (§4.11) e à vista; a posição sai do endereço em seguida. É assim que o "Continuar" de um caderno abre a primeira questão não respondida ([regras de Cadernos](regras-negocio-cadernos.md), §4.2).

### 3.9. Vários valores em cada filtro

Todos os filtros aceitam vários valores (decisão D36 do plano): disciplina, assunto, subassunto, origem, banca, ano, dificuldade, formato e situação. A regra é uma só:

- **dentro de um filtro, vale qualquer um dos valores (OU):** Constitucional e Administrativo traz as questões das duas disciplinas; "que errei" e "não respondi" traz as duas situações;
- **entre filtros diferentes, valem todos (E):** Constitucional e Administrativo com "difícil" traz só as difíceis das duas;
- **a questão em vários assuntos** (regras de cursos e recorte, §4.4) entra no filtro de assunto quando **algum** dos assuntos dela está escolhido, e o mesmo vale para o subassunto e para a disciplina (as disciplinas da questão são as dos assuntos dela).

Assunto e subassunto também são filtros diferentes entre si: com os assuntos Crase e Concordância e o subassunto "Crase obrigatória", a lista traz só as questões de "Crase obrigatória"; as de Concordância saem até o aluno tirar o subassunto **(premissa)**. É o "se eu escolher um assunto, aparece só ele" do pedido, aplicado também ao subassunto.

### 3.10. Assunto e subassunto com vários valores

Substitui o §3.2. **Em parte substituída pelo §3.13** (decisão D47 do plano, 16/12/2026): a primeira disciplina deixou de tirar os assuntos escolhidos de outras disciplinas.

- **Assuntos oferecidos:** os das disciplinas escolhidas, juntos; sem disciplina escolhida, todos os do curso.
- **Subassuntos oferecidos:** os dos assuntos escolhidos, juntos. O subassunto só se escolhe com algum assunto escolhido; sem assunto, o campo diz que é preciso escolher um assunto antes.
- **Tirar uma disciplina** tira os assuntos dela que estavam escolhidos e, com eles, os subassuntos desses assuntos. Tirar a última disciplina não tira nada: sem disciplina, todos os assuntos voltam a ser oferecidos.
- **Tirar um assunto** tira os subassuntos dele. Tirar o último assunto tira todos os subassuntos.
- **Acrescentar** uma disciplina ou um assunto não tira nada. A exceção é a **primeira** disciplina: sem disciplina, todos os assuntos são oferecidos; escolhida a primeira, só os dela, e os assuntos escolhidos de outras disciplinas saem (com os subassuntos deles). **Substituído pelo §3.13:** a primeira disciplina também não tira nada.
- Um endereço com subassunto e sem assunto perde o subassunto (§3.11).

### 3.11. Filtros no endereço com vários valores

Cada filtro vai no endereço com o nome no plural e a lista de valores: `disciplineIds`, `topicIds`, `subtopicIds`, `origins`, `boards`, `years`, `difficulties`, `formats` e `statuses`. O filtro sem valor fica fora do endereço. Um valor que não vale (uma situação que não existe, um ano com três dígitos) sai sozinho, sem derrubar os outros valores do mesmo filtro; um valor repetido entra uma vez.

Os links de antes da D36, com o nome no singular e um valor só (`?topicId=…`, `?subtopicId=…`, `?year=2025`, como os do Início e do Aprendizado até então), continuam valendo: o valor entra na lista do filtro no plural, e a página reescreve o endereço no formato novo sem criar entrada no histórico do navegador. Um valor sozinho no nome do plural (`?topicIds=…` sem lista) também vale como lista de um.

A consulta ao servidor (`GET /questions`) repete o nome do filtro para cada valor: `?courseId=…&disciplineIds=A&disciplineIds=B&statuses=wrong&statuses=unanswered`. O contrato está no adendo D36 do [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md).

### 3.12. O painel e as fichas com vários valores

- No painel "Filtros", cada filtro é uma lista de escolha múltipla: cada opção com a contagem do curso, as escolhidas como etiquetas que se tiram no X, e busca quando a lista passa de 8 opções. Nada vem escolhido sozinho, nem quando a lista tem uma opção só.
- Uma ficha por filtro em uso, com os nomes escolhidos: "Disciplina: Constitucional, Administrativo". Com mais de dois valores, a ficha mostra os dois primeiros e quantos faltam ("Ano: 2025, 2024 +2") **(premissa)**. Clicar na ficha abre o painel, onde está a lista com busca e etiquetas; o X da ficha tira o filtro inteiro.
- O número do botão "Filtros" conta os filtros em uso, e não os valores: Constitucional e Administrativo contam 1.
- As contagens das opções são as do curso, e não mudam com os outros filtros (§3.1). **Substituído pelo §3.14** (D48): as contagens acompanham os outros filtros.

### 3.13. Escolher uma disciplina não tira assuntos

Desde a decisão D47 do plano (16/12/2026), substitui a exceção da primeira disciplina do §3.10.

- **Escolher uma disciplina não tira nenhum assunto escolhido.** Se há assunto escolhido de outra disciplina, a disciplina dele **entra também na seleção**, para que os assuntos oferecidos (a união das disciplinas escolhidas, §3.10) continuem incluindo o que está escolhido. Ex.: com o assunto Crase escolhido e nenhuma disciplina, escolher Direito Constitucional deixa as disciplinas em Português e Direito Constitucional, e Crase fica; os assuntos oferecidos passam a ser os das duas.
- **Tirar uma disciplina** continua tirando os assuntos dela e, com eles, os subassuntos desses assuntos (§3.10). Tirar Português no exemplo tira Crase.
- **Escolher um assunto** sem disciplina escolhida não escolhe a disciplina dele: sem disciplina, todos os assuntos são oferecidos.
- **Os filtros continuam se combinando como no §3.9:** disciplina e assunto são filtros diferentes, e com assunto escolhido a lista traz só as questões dos assuntos escolhidos ("escolher assuntos restringe a eles", D36). No exemplo, a lista traz as questões de Crase; escolher a disciplina serve para oferecer os assuntos de Direito Constitucional, e as questões dela entram quando o aluno escolhe um desses assuntos **(premissa)**.
- **Endereço com assunto de outra disciplina** (`?disciplineIds=Constitucional&topicIds=Crase`, um link antigo ou escrito à mão): a disciplina do assunto entra, como na escolha pelo painel, e nada sai; a página reescreve o endereço sem criar entrada no histórico.

### 3.14. Contagens que acompanham os filtros

Desde a decisão D48 do plano (16/12/2026), substitui o último item do §3.12 e completa o §3.1. As contagens funcionam como nos sites de busca (contagem de faceta):

- **Cada opção conta as questões do curso que passam em todos os outros filtros em uso, ignorando o filtro dela.** O número diz quantas questões aquela opção traria sozinha no filtro dela, com o resto do recorte como está. Ex.: com "difícil" e Direito Constitucional escolhidos, "2025 (4)" no Ano são as questões difíceis de Constitucional de 2025; e, na Disciplina, "Direito Administrativo (7)" são as difíceis de Administrativo, porque a contagem da Disciplina ignora as disciplinas escolhidas (dentro do filtro vale qualquer valor, §3.9: escolher Administrativo acrescenta essas 7).
- **Assunto e subassunto contam com a disciplina, e a disciplina conta com eles**, como qualquer outro par de filtros: com Crase escolhida, as outras disciplinas contam 0 (§3.13).
- **A questão em vários assuntos** conta uma vez em cada assunto e subassunto dela, e uma vez só na disciplina ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4).
- **A situação também tem contagem**, pela situação no instante em que os filtros foram aplicados (§3.3): "respondidas" é a soma de "que acertei" e "que errei".
- **Opção com 0 fica esmaecida e continua escolhível** **(premissa)**: escolher uma disciplina com 0 é o jeito de oferecer os assuntos dela (§3.13), e a opção escolhida que passou a 0 continua marcada, esmaecida, até o aluno tirá-la. O número entre parênteses diz o 0 também ao leitor de tela.
- **As opções não mudam com os filtros**: a lista é a do curso (§3.1), e só os números mudam; os assuntos e subassuntos oferecidos seguem o §3.10 e o §3.13.
- **Quando os números mudam:** a cada filtro escolhido ou tirado e a cada troca de curso. Enquanto os números novos chegam, o painel continua com os anteriores, sem piscar. Responder uma questão não muda os números da situação até um filtro mudar ou o aluno voltar à página, como a lista (§3.3).
- O subtítulo da página continua dizendo quantas questões o curso tem, e o painel, quantas o recorte traz.
- **Contrato:** `GET /questions/filters` recebe o curso, os filtros em uso no mesmo formato de `GET /questions` (§3.11) e o `statusAt` da situação, e devolve as opções do curso com as contagens de faceta, inclusive as da situação. O contrato está no adendo D48 do [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md).

### 3.15. O filtro "Disciplina" segue o edital

**Em parte substituída pelo §3.16** (D69): com curso, o endereço com uma disciplina do sistema abre "Todas as questões" com o filtro, em vez de perdê-lo.

Desde a decisão D66 do plano (16/12/2026), que muda o §3.1 e o §3.5, **com curso, as disciplinas do filtro são as seções do edital do curso ativo** ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18), e sem curso, as do sistema, como antes (§2.3).

- **As opções** são as disciplinas do edital com questão no curso, com o nome e na ordem do edital, cada uma com a contagem de faceta do §3.14. Em São Gonçalo não há "Direitos Humanos": as questões da Lei de Tortura contam em "Legislação Extravagante".
- **Escolher uma disciplina do edital** traz as questões com algum assunto que aquela seção do edital cobra (ou um subassunto de um desses assuntos), e não as da disciplina do sistema. A questão em vários assuntos conta uma vez em cada disciplina do edital dela (§3.14).
- **Os assuntos oferecidos** (§3.10 e §3.13) são os da seção escolhida, e todos seguem a ordem do edital: a das disciplinas e, em cada uma, a dos assuntos; os subassuntos seguem o assunto pai.
- **O endereço** (§3.11) leva, com curso, o id da disciplina do edital em `disciplineIds`. Um id que não é disciplina do recorte (um link de antes da D66, a disciplina do sistema, a de outro curso) é um valor que o curso não tem: a consulta não falha e não traz questão por ele, e a página o tira do endereço, como no §3.5, sem criar entrada no histórico.
- **Trocar de curso** (§3.5) tira a disciplina escolhida, porque cada edital tem as suas, e mantém os assuntos e subassuntos que o novo curso tem **(premissa)**. O mesmo vale para escolher o primeiro curso ou remover o último.
- **Criar caderno** (§3.7) grava as questões que o filtro traz no edital do curso, como antes.

### 3.16. Os filtros com "Meu curso" e "Todas as questões"

Desde a decisão D69 do plano (16/12/2026), com a chave do §2.4:

- **Em "Meu curso"**, os filtros são os do §3.15: as disciplinas do edital, as opções e contagens no curso ativo.
- **Em "Todas as questões"**, os filtros são os de sem curso (§2.3): as disciplinas do sistema, e as opções e contagens de faceta (§3.14) no catálogo inteiro.
- **O endereço** leva a escolha em `?scope=all`; "Meu curso", o padrão, fica fora do endereço. Um valor que não vale (`?scope=x`) é ignorado e vale "Meu curso". Sem curso, `scope` é ignorado (só há o catálogo inteiro).
- **Trocar de "Meu curso" para "Todas", ou de volta,** tira o filtro de disciplina, porque os ids mudam (a seção do edital num lado, a disciplina do sistema no outro), e mantém os outros: assuntos e subassuntos, origem, banca, ano, dificuldade, formato e situação. O valor que o recorte novo não tem sai, como no §3.5 (um assunto fora do curso, ao voltar a "Meu curso"). A lista volta à primeira página e mantém o tamanho (§3.8); a troca entra no histórico do navegador, como mudar um filtro, e não mexe na rolagem.
- **Endereço com uma disciplina do sistema e curso ativo** (um link de antes da D66, ou de "Todas" sem o `scope`): a página **abre em "Todas as questões" já filtrada por ela**, em vez de tirar o filtro (substitui, nesse caso, o §3.15 e a premissa V3). Enquanto a página confere se o id é do sistema, a lista mostra o contorno das questões, e não o vazio. A troca reescreve o endereço sem criar entrada no histórico e mantém a página do link. Um id de seção do edital do curso continua em "Meu curso"; um id que não é nem seção do curso nem disciplina do sistema (de outro curso, ou desconhecido) continua saindo do endereço (§3.15).
- **Trocar de curso** (§3.5) mantém a escolha: em "Meu curso", o novo curso, com a disciplina tirada como no §3.15; em "Todas", o mesmo catálogo, com os filtros como estão **(premissa)**.
- **Criar caderno** (§3.7) em "Todas" grava as questões do catálogo inteiro que os filtros trazem, como sem curso: o caderno guarda o curso vazio, e o cartão diz só "Criado por filtro" ([regras de Cadernos](regras-negocio-cadernos.md), §3.5) **(premissa)**.
- **API:** `GET /questions` e `GET /questions/filters` aceitam `scope` (`course`, o padrão, ou `all`); outro valor responde 400. Com `courseId` e `scope=all`, as questões e as opções são as do catálogo inteiro, com as disciplinas do sistema em `disciplineIds` e em `disciplines`; sem `courseId`, `scope` não muda nada. `GET /questions/filters` devolve `scope` (o recorte que respondeu: `all` sem curso) e o `courseId` pedido, também com `scope=all` (a tela confere os dois antes de usar as opções). O contrato está no adendo D69 do [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md).

## 4. Resolver

### 4.1. Uma questão por vez

**Substituída por §4.10** (Parada 2, D28). Até ali, a página mostrava uma questão por vez, com a posição no endereço.

### 4.2. Cabeçalho da questão

**Em parte substituída pelo §4.17** (D66): com curso, a disciplina da trilha é a do edital.

O cabeçalho mostra:

- o código público (`#100234`);
- a trilha: disciplina › assunto › subassunto, do assunto principal; e, quando a questão tem mais de um assunto, os outros (§4.14);
- a prova: banca, ano, órgão e cargo, ou só "Inédita" ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §6.2);
- a dificuldade;
- o resultado das vezes anteriores, sem contar as respostas desta visita: "Você acertou da última vez (12/12)" ou "Você errou da última vez (12/12)", com "2 de 3 certas" quando houve mais de uma resposta;
- a denúncia do aluno, quando houver (§9.3).

### 4.3. Marcar

Clicar numa alternativa a marca; clicar de novo desmarca. Marcar não corrige. Uma alternativa cortada não pode ser marcada.

### 4.4. Cortar

O aluno corta uma alternativa que já descartou: ela fica riscada e esmaecida. Cortar a alternativa marcada a desmarca. Cortar de novo desfaz o corte. Depois de responder, não se corta mais. O corte vale só nesta visita e não é guardado.

### 4.5. Responder

"Responder" só fica ativo com uma alternativa marcada. Ao responder, a questão é corrigida na hora: a alternativa certa fica verde, a marcada errada fica vermelha, a página diz se o aluno acertou e qual é o gabarito, e abre a aba Gabarito. Uma questão respondida nesta visita não se responde de novo até o aluno sair da página; voltar a ela mostra a correção.

### 4.6. Atalhos de teclado

**Substituída por §4.11** (Parada 2, D28), que vale para a questão ativa. As exceções abaixo continuam valendo. Até ali:

| Tecla                     | O que faz                                              |
| ------------------------- | ------------------------------------------------------ |
| `A` a `E`, ou `1` a `5`   | Marca a alternativa                                    |
| `Shift` + letra ou número | Corta a alternativa                                    |
| `Enter`                   | Responde; na questão já respondida, vai para a próxima |
| `→` e `←`                 | Próxima e anterior                                     |

Os atalhos não valem enquanto o aluno escreve (comentário, denúncia) nem com uma janela aberta. Num botão em foco, o `Enter` é do botão; a alternativa recém-clicada é a exceção, e nela o `Enter` responde. A página mostra a lista dos atalhos abaixo da questão.

### 4.7. Navegar

**Substituída por §4.12** (Parada 2, D28). Até ali, a próxima e a anterior trocavam a questão sem perder o que foi feito nas outras nesta visita.

### 4.8. Resolver um caderno

A mesma tela resolve um caderno ([regras de Cadernos](regras-negocio-cadernos.md), §4): as questões são as do caderno, na ordem dele, sem os filtros, com o nome do caderno no título e o caminho de volta a Cadernos. Tudo o mais (§3.8, §4.2 a §4.5, §4.9 a §4.13, §5 a §9) vale igual. A resposta leva a origem "caderno" e o caderno.

### 4.9. Salvar no caderno

No cabeçalho da questão, "Salvar no caderno" acrescenta a questão a um caderno do aluno, tira de um caderno que já a tem ou cria um caderno novo com ela ([regras de Cadernos](regras-negocio-cadernos.md), §3.4).

### 4.10. Várias questões por página

A página mostra as questões do recorte em páginas de 5, 10 ou 20 questões (20 por padrão, §3.8), uma embaixo da outra, na ordem do §2.2. Cada questão fica num cartão com o número dela no recorte ("Questão 21 de 120") e é uma questão inteira: o cabeçalho (§4.2) com "Salvar no caderno" (§4.9) e "Reportar problema" (§9), o enunciado, marcar, cortar e responder (§4.3 a §4.5) e as abas (§4.13). O aluno resolve as questões da página na ordem que quiser; responder uma não muda as outras. Acima da lista ficam a navegação entre as páginas e o seletor do tamanho (§4.12); a navegação se repete abaixo da lista.

### 4.11. Questão ativa e atalhos de teclado

Com várias questões na tela, os atalhos agem sobre uma só, a **questão ativa**, marcada com uma borda de destaque. A ativa é a última em que o aluno clicou, tocou ou pôs o foco (também com a tecla `Tab`); ao abrir uma página, é a primeira dela (ou a do link com a posição, §3.8).

| Tecla                     | O que faz                                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `A` a `E`, ou `1` a `5`   | Marca a alternativa da questão ativa                                                                                                                       |
| `Shift` + letra ou número | Corta a alternativa da questão ativa                                                                                                                       |
| `Enter`                   | Responde a questão ativa; se ela já está respondida, a próxima questão da página fica ativa e a tela rola até ela; na última da página, vai para a próxima |
| `→` e `←`                 | Próxima e anterior página                                                                                                                                  |

As exceções do §4.6 continuam: os atalhos não valem enquanto o aluno escreve nem com uma janela aberta, e num botão em foco o `Enter` é do botão (o "Responder" de uma questão responde aquela questão). A alternativa recém-clicada é a exceção, e nela o `Enter` responde a questão dela. A lista dos atalhos fica acima das questões, nas telas largas.

### 4.12. Trocar de página

"Anterior", "Próxima" e a lista de páginas (com reticências quando são muitas) trocam a página sem perder o que foi feito nas outras nesta visita: voltar a uma página mostra as marcações, os cortes, as correções e as abas como estavam. Trocar de página leva a tela ao começo da lista. Na primeira página, "Anterior" fica desativada; na última, "Próxima". A navegação diz a página e as questões dela ("Página 2 de 6 · questões 21 a 40 de 120").

### 4.13. As abas dentro da questão

Cada questão tem as próprias abas (Gabarito, Comentários, Estatística e Histórico, §5 a §8), dentro do cartão, abaixo do responder. Elas começam fechadas: clicar numa aba a abre, e clicar na aba aberta a fecha. Responder abre o Gabarito daquela questão. Abrir ou fechar uma aba numa questão não muda as abas das outras. O que cada aba mostra, e quando abre (§5.3), não muda.

### 4.14. Questão em vários assuntos

A trilha do cabeçalho (§4.2) é a do assunto principal: disciplina › assunto principal › subassunto principal ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4). Quando a questão tem outros assuntos ou subassuntos, uma linha embaixo diz "Também em:" e os lista, cada um como assunto › subassunto, separados por ponto e vírgula; o assunto de outra disciplina leva a disciplina na frente. Ex. (nomes encurtados): a questão de "à medida que" mostra "Língua Portuguesa › Crase e pronomes átonos › Crase obrigatória" e, embaixo, "Também em: Leitura › Compreensão e interpretação".

### 4.15. Uma questão só do caderno

A resolução do caderno abre também com uma questão sozinha, vinda do caderno de erros ([regras de Cadernos](regras-negocio-cadernos.md), §5.8): as questões são só aquela, numa página, com o aviso "Só a questão #100013 deste caderno" e o link para o caderno inteiro. A questão fica no endereço; uma questão fora do caderno não abre. Tudo o mais vale como no §4.8.

### 4.16. Os estados visuais das alternativas

Desde a decisão D63 do plano (16/12/2026), marcar, cortar e corrigir uma alternativa têm efeito visual próprio, no tema do produto, nos dois temas. Vale para as alternativas de Questões, dos cadernos e dos simulados (a prova e a revisão; [Simulados](regras-negocio-simulados.md), §4.2 e §7.2) e, desde a D64, para as respostas do Quiz ([Quiz](regras-negocio-quiz.md), §5.6):

- **Passar o mouse ou focar:** a borda e o fundo realçam de leve, e a bolinha da letra ganha a cor primária, com transição curta (cerca de 200 ms).
- **Marcar** (§4.3): a borda e o fundo na cor primária suave, a bolinha da letra cheia na cor primária com a letra branca e um ícone de marcado à direita, que entra com uma pequena escala; o clique dá um leve aperto. Trocar de alternativa devolve a anterior ao normal com a mesma transição.
- **Cortar** (§4.4): um risco atravessa o texto da esquerda para a direita, a alternativa esmaece e perde a cor, a bolinha da letra fica tracejada e riscada, e a tesoura fica ativa (cor primária e um leve giro). Desfazer o corte desfaz o risco no sentido inverso.
- **Corrigir** (§4.5): a certa fica verde, com o ícone do visto e um brilho curto; a errada marcada fica vermelha, com o ícone do X e um tremor curto (cerca de 300 ms); as outras esmaecem um pouco. O verde e o vermelho são os validados para daltonismo ([regras de Desempenho](regras-negocio-desempenho.md), §4.13), e o estado nunca é só a cor: há o ícone e, para o leitor de tela, o texto ("certa", "marcada, errada").
- **Menos movimento:** com a preferência do sistema por menos movimento, nada se move nem pisca (sem escala, tremor, brilho ou risco animado): o estado só troca.
- Os rótulos e o `aria-pressed` continuam como antes.

### 4.17. A trilha com a disciplina do edital

**Em parte substituída pelo §4.18** (D69): em "Todas as questões", a disciplina da trilha é a do edital só quando o edital do curso ativo cobre o assunto.

Desde a decisão D66 do plano (16/12/2026), que muda o §4.2, a trilha do cabeçalho (disciplina › assunto › subassunto, do assunto principal, e os outros assuntos do §4.14) mostra, com curso, a **disciplina do edital** do curso ativo; sem curso, a do sistema. Vale também na resolução de cadernos, com o curso ativo ([regras de Cadernos](regras-negocio-cadernos.md), §5.12). A janela do resumo no gabarito (§5.4) diz a disciplina do edital do curso ativo.

- **API:** `GET /questions?courseId=` traz `discipline` (e a de cada item de `otherTopics`) com o id e o nome da disciplina do edital. `GET /questions?notebookId=` aceita `courseId` opcional, só para os nomes da trilha; sem ele, a disciplina do sistema. `GET /learn/summaries/:id` aceita `courseId` opcional, só para o `disciplineName`.

### 4.18. A trilha em "Todas as questões"

Desde a decisão D69 do plano (16/12/2026). Em "Todas as questões" (§2.4), com curso, a disciplina da trilha (e a de cada assunto de "Também em:", §4.14) é **a do edital do curso ativo quando o edital cobre o assunto**, e a do sistema quando não cobre **(premissa)**. É a mesma conta da resolução de um caderno (§4.17) e do grupo "Fora do edital" do Desempenho: em São Gonçalo, a questão da Lei de Tortura diz "Legislação Extravagante", e a de Direitos Humanos que o edital não cobre diz "Direitos Humanos". Os filtros de "Todas" continuam nas disciplinas do sistema (§3.16): a trilha diz onde o assunto fica no curso do aluno.

- **API:** `GET /questions?courseId=&scope=all` traz `discipline` (e a de `otherTopics`) pela vista do curso ativo: a seção do edital para o assunto que ela cobre, a disciplina do sistema para o resto.

## 5. Gabarito

### 5.1. O que mostra

O gabarito comentado mostra o resultado ("Você acertou" ou "Você errou"), a letra certa, o artigo que resolve a questão, os trechos da lei e o comentário.

### 5.2. Texto rico

O enunciado, as alternativas, o comentário e os trechos respeitam os parágrafos e as quebras de linha, o **negrito** e as figuras marcadas no conteúdo (como a tecla Windows nas questões de Informática). Uma figura que o sistema não conhece aparece como "[figura]".

### 5.3. Quando abre

O gabarito e a estatística entregam a resposta, por isso só abrem depois que o aluno responde. Antes, as abas dizem que é preciso responder para ver. Comentários e Histórico abrem sempre.

### 5.4. Revisar o assunto no resumo

**Em parte substituída pelo §5.5** (D65): sem curso, o botão não aparece.

Como no simulador antigo, o gabarito tem o botão **"Revisar o assunto no resumo"**, que abre numa janela o resumo do assunto da questão, o mesmo do Aprendizado ([regras de Aprendizado](regras-negocio-aprendizado.md), §3.2 a §3.6), sem sair da resolução (decisão D44 do plano).

- **Qual resumo:** o do subassunto da questão; quando nenhum resumo do assunto corresponde a um subassunto dela, os resumos do assunto. Só entram resumos dos cursos do aluno; o aluno sem curso vê os de qualquer curso (§2.3).
- **Questão em vários assuntos** (§4.14): um botão por resumo que exista, os do assunto principal primeiro. Com mais de um, cada botão leva o título do resumo.
- **Sem resumo, sem botão.**
- **A janela** tem o título do resumo, a disciplina e o assunto, os artigos e o corpo do resumo, com o trecho da lei que o artigo abre. Ela prende o foco, fecha com `Esc`, no botão "Fechar" ou clicando fora, e devolve o foco ao botão que a abriu. Com ela aberta, os atalhos de teclado da questão (§4.11) não valem. Ela é só leitura: "Treinar este assunto" e "Marcar como revisado" ficam no Aprendizado.

Vale também na resolução de cadernos ([regras de Cadernos](regras-negocio-cadernos.md), §4.8) e na revisão do simulado ([regras de Simulados](regras-negocio-simulados.md), §7.4).

### 5.5. Sem curso, sem o resumo no gabarito

Desde a decisão D65 do plano (16/12/2026), que desfaz a premissa Q7, o resumo é o conteúdo de um curso, e o Aprendizado pede um ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.17). Sem curso ativo, o gabarito **não mostra "Revisar o assunto no resumo"** (§5.4), em Questões, nos cadernos e na revisão do simulado; o resto do gabarito (§5.1 a §5.3) fica igual. Com curso, nada muda: os resumos dos cursos do aluno, como no §5.4.

- **API:** os resumos vêm do servidor, na correção: `POST /questions/:id/answers` e `GET /mock-exam-attempts/:id` trazem `summaries: []` para o aluno sem curso. A tela não decide: mostra os botões dos resumos que a correção traz, e nenhum quando a lista vem vazia. `GET /learn/summaries/:id`, que abre a janela, responde 400 `CURSO_OBRIGATORIO` para o aluno sem curso.

## 6. Comentários

### 6.1. Lista

A aba mostra os comentários visíveis da questão, dos mais recentes aos mais antigos, com o nome do autor, a data e as curtidas. O comentário oculto pela moderação (F8) não aparece. O comentário que o próprio aluno escreveu aparece marcado como dele.

### 6.2. Comentar

O aluno escreve um comentário de 1 a 1.000 caracteres (os espaços nas pontas não contam). O comentário aparece na hora, no topo da lista. A moderação acontece depois (F8).

### 6.3. Curtir

O aluno curte e descurte um comentário de outro aluno. Cada aluno curte um comentário uma vez. Não se curte o próprio comentário.

### 6.4. Denunciar comentário

O aluno denuncia o comentário de outro aluno, depois de confirmar. A denúncia vai para a Moderação (F8). O comentário continua na lista, marcado como denunciado pelo aluno, e não se denuncia duas vezes.

## 7. Estatística

A estatística é de todos os alunos: o total de respostas, a taxa de acerto e a porcentagem de cada alternativa, com a certa destacada. A alternativa que o aluno escolheu nesta visita aparece marcada. As respostas do próprio aluno entram na conta. Questão sem resposta diz que ainda não tem estatística.

## 8. Histórico

O histórico mostra as respostas do próprio aluno à questão, da mais recente à mais antiga: "Em 09/12/2026 respondeu A · Certo", com a origem quando não é Questões (caderno ou simulado). No topo, o total e quantas certas. Sem resposta, diz que o aluno ainda não respondeu. Uma resposta dada agora aparece na hora.

## 9. Reportar problema

### 9.1. Tipos

O aluno reporta um problema na questão escolhendo o tipo:

- o gabarito está errado;
- mais de uma alternativa está correta, ou nenhuma;
- erro no enunciado ou nas alternativas;
- a questão está desatualizada (a lei mudou);
- outro problema.

E pode explicar o problema em até 1.000 caracteres. Em "outro problema", a explicação é obrigatória. A denúncia guarda a versão da questão naquele momento e vai para a fila de denúncias do backoffice (F8).

### 9.2. Uma denúncia aberta por questão

Enquanto a denúncia do aluno está em análise, ele não abre outra na mesma questão: a página mostra a denúncia aberta. Depois que a equipe resolve, ele pode reportar de novo.

### 9.3. Selo da denúncia

A questão denunciada pelo aluno mostra, no cabeçalho, quando ele reportou e o tipo. Se a equipe mudou a questão depois da denúncia (a versão da questão é maior que a da denúncia), aparece o selo **"Alterada desde a sua denúncia"**.

### 9.4. Resposta da equipe

Quando a equipe responde, a resposta aparece junto da denúncia, com a situação: em análise ou resolvida.

## 10. O que a resposta muda

Cada resposta entra no histórico global do aluno com a origem (Questões ou caderno) e, no caderno, o caderno de onde veio. Ela conta na meta do dia e na sequência ([regras do Início](regras-negocio-inicio.md), §3), no "Continuar de onde parou" (§4 das mesmas regras), no ranking da semana dos cursos que têm a questão, no caderno de erros quando está errada e, a partir da F7, no Desempenho. Voltar ao Início mostra os números novos.

## 11. Carregamento e erro

Enquanto a página de questões carrega, a tela mostra o contorno das questões. Se a carga falhar, a página mostra o erro e o botão "Tentar de novo". Se o envio de uma resposta, comentário ou denúncia falhar, o aluno vê o aviso de erro e o que escreveu continua lá para tentar de novo.

## 12. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3, §5.7 e §6.
- [Regras do Início](regras-negocio-inicio.md), §3 e §4.
- [Regras de Cadernos](regras-negocio-cadernos.md), §3.1, §3.4 e §4.
- `plano/PRODUTO.md`, seções 4 e 7.
- `old-project/entregas/simulador/js/inicio.js`, `sessao.js`, `app.js` e `reporte.js`: comportamento de referência.
