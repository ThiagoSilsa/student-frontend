# ADR 0002 — Conteúdo e histórico globais, com o curso como recorte

|                   |                                                                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Número do ADR** | 0002                                                                                                                                                             |
| **Título**        | O conteúdo e o histórico do aluno são globais, o curso só recorta o que aparece; a demonstração carrega uma amostra real gerada do simulador antigo, sob demanda |
| **Data**          | 2026-12-14                                                                                                                                                       |
| **Responsável**   | Thiago Santos                                                                                                                                                    |

## Contexto

O aluno estuda para um ou mais concursos. Cada concurso é um **curso**: um edital com disciplinas, número de questões e peso. Muitos editais pedem as mesmas disciplinas (Português, Constitucional), e o mesmo conteúdo serve a vários cursos. O responsável decidiu que o desempenho e o histórico do aluno não mudam quando ele troca de curso: o que ele respondeu em Português vale em qualquer curso que tenha Português (decisão D15 do plano).

O protótipo precisa de dados realistas desde a primeira tela. O simulador antigo (`old-project/entregas/simulador`) tem cerca de 4 mil questões, resumos, mapas e quizzes escritos para dois editais (GCM de Angra dos Reis e GM de São Gonçalo), com ids próprios e um recorte por artigo. Esse acervo pesa mais de 10 MB e não cabe inteiro no app.

## Decisão

### 1. Conteúdo e histórico são globais; o curso é um recorte

Questões, resumos, mapas, quizzes e flashcards existem uma vez só. Cada item lista os cursos em que aparece (`courseIds`). As respostas do aluno, o desempenho, os cadernos e os resumos revisados também são globais e nunca guardam o curso como dono. O curso ativo só filtra o que a tela mostra. As regras estão em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md).

### 2. Taxonomia global: disciplina → assunto → subassunto

`Discipline` tem assuntos (`Topic`), e um assunto pode ter subassuntos (`Topic` com `parentId`). A questão aponta para o assunto e, quando houver, para o subassunto. O desempenho agrega por essa taxonomia. O edital de cada curso tem **seções** próprias (`syllabus`): o nome que o edital usa, o agrupamento (como "Noções de Direito"), o número de questões na prova, o peso e os assuntos de cada seção. Essas seções servem ao simulado e à apresentação do curso, nunca ao desempenho.

### 3. Pertencimento explícito ao curso

O curso não é calculado na hora a partir do edital: cada item de conteúdo carrega `courseIds`, e o backoffice edita essa lista (F9). Na amostra, o gerador deriva a lista das seções do edital e do recorte por artigo do simulador antigo. Ele aplica a mesma regra de `ferramentas/recorte.py`: a questão entra quando ao menos um artigo dela está no recorte do curso e nenhum artigo da própria lei fica fora.

### 4. Id interno e código público

Toda entidade tem um UUID interno. A questão tem também um **código público** sequencial, exibido como `#100001`, que o aluno usa para citar a questão numa denúncia ou num comentário. Na amostra, o UUID deriva do id antigo (UUID v5 com um namespace fixo), para que o gerador seja repetível. A correspondência entre o id antigo e o novo fica no gerador, fora do bundle.

### 5. Amostra gerada, versionada e carregada sob demanda

Um gerador em `scripts/mock-seed/` lê o simulador antigo num contexto isolado do Node, escolhe a amostra de forma determinística e grava JSON em `src/shared/mocks/seed/`. Os JSON entram no repositório e passam por um teste de schema. As rotas de mock e a amostra ficam num chunk carregado só quando uma sessão demo faz a primeira requisição: o mecanismo de `shared/mocks` ganha uma prontidão (`whenMockReady`) que o `BaseController` espera antes de responder. Quem só abre o login não baixa a amostra.

### 6. Histórico fabricado no relógio da demonstração; escritas no navegador

O histórico do aluno demo (quatro semanas de respostas, simulados, quizzes, revisões) e o dos outros alunos fictícios (ranking, estatística, comentários) são fabricados por libs determinísticas a partir do relógio da demonstração (`demoNow`), e não gravados no JSON: assim, "a semana passada" é sempre a semana passada. O que o aluno faz na sessão (respostas, cadernos, comentários, cursos escolhidos) fica no `localStorage`, com versão de formato e um botão para restaurar a demonstração. É um desvio consciente do CRM, cujo mock zera ao recarregar: o protótipo é testado ao longo de dias.

## Consequências

- Trocar de curso nunca perde nem duplica histórico. O desempenho de Português é o mesmo em qualquer curso.
- Um curso novo que reaproveita conteúdo é só um edital novo mais a marcação dos `courseIds`, sem copiar questões.
- O `student-backend` herda o modelo: tabelas de conteúdo sem chave de curso, e uma tabela de ligação item ↔ curso.
- A disciplina canônica de um assunto pode diferir do nome que um edital usa (o art. 5º da CF está em Penal no edital de São Gonçalo). A tela do curso mostra o nome do edital; o desempenho mostra a disciplina canônica.
- O app espera a amostra uma vez por carregamento na sessão demo. O tempo é o de baixar cerca de 1,5 MB de JSON.
- Os dados da sessão sobrevivem ao recarregar, o que muda o fluxo do CRM. Uma mudança de formato do armazenamento descarta o que estava salvo, porque a versão não bate.

## Alternativas consideradas

- **Conteúdo por curso, copiado:** simples de filtrar, mas duplica questões e separa o histórico, contra a D15.
- **Pertencimento calculado só pelo edital:** dispensa `courseIds`, mas não deixa a equipe tirar uma questão de um curso sem mexer no edital.
- **Amostra no bundle principal:** dispensa a prontidão, mas faz todo visitante baixar 1,5 MB e acende o aviso de chunk grande no build.
- **Histórico gravado no JSON:** fica preso à data do gerador e envelhece a cada dia.

## Adendo (2026-12-14) — o curso ativo vive num contexto do app e recorta as consultas pela chave

A casca do aluno (F3) precisa saber o curso ativo em toda tela: a barra lateral mostra o seletor e esconde o Quiz, e cada tela recortada pede os dados do curso. O CRM troca de empresa trocando o token e descartando todo o cache, porque cada empresa é um inquilino.

### Decisão

- O curso ativo vem de `GET /me` e fica num contexto do app (`StudentCourseProvider`), montado dentro da guarda da área do aluno e da escolha de cursos. A lista dos cursos do aluno (`GET /me/courses`) entra no mesmo contexto. A guarda de curso manda para `/onboarding` quem não tem curso.
- Toda consulta recortada pelo curso leva o curso na chave, sempre no mesmo formato: `['course', courseId, ...]`. Trocar de curso grava o `/me` devolvido pela API no cache e invalida as chaves que começam por `['course']`. A troca muda a chave das telas abertas, que buscam o novo recorte; voltar ao curso anterior refaz a busca dele. As consultas globais (desempenho, cadernos) não são tocadas.
- A lista de cursos (`GET /courses` e `GET /me/courses`) traz, além do curso, o tamanho do conteúdo de cada um (`contentCounts`: questões, resumos, mapas, quizzes, flashcards e simulados). A barra lateral usa o número de quizzes para esconder o Quiz, e a escolha de cursos mostra o tamanho do curso, sem baixar o conteúdo.

### Consequências

- O token não muda ao trocar de curso, e o cache global sobrevive à troca.
- Uma consulta recortada que esquecer o curso na chave mostra o recorte errado depois da troca. O formato único da chave fica numa constante compartilhada.
- O `student-backend` calcula `contentCounts` ao listar cursos, ou guarda os totais no curso.

### Alternativas consideradas

- **Descartar todo o cache na troca, como o CRM:** perde o que é global e não é necessário, porque o histórico não muda de dono.
- **Curso ativo só no navegador:** dispensa a rota, mas o curso não acompanharia o aluno em outro aparelho (§5.2 das regras).

## Adendo (2026-12-14) — a questão chega sem gabarito, e a situação vale no instante do filtro

A página de Questões (F4) lista as questões do curso para o aluno resolver, e a correção, a estatística e a situação de cada questão dependem do que ele já respondeu. As regras estão em [Questões](../../produto/regras-negocio-questoes.md).

### Decisão

- `GET /questions` devolve a questão **sem** a alternativa certa, o comentário, o artigo e os trechos. A correção chega na resposta de `POST /questions/:id/answers`, que grava a resposta no histórico global (com a origem `questions` ou `notebook`). A estatística (`GET /questions/:id/stats`) só é pedida depois da resposta.
- A consulta leva `statusAt`, o instante em que os filtros foram aplicados. A situação (não respondida, acertei, errei) é calculada com as respostas até esse instante, e a lista fica estável enquanto o aluno resolve: a página busca as questões de uma página (5, 10 ou 20, desde a Parada 2; antes, blocos de 20 para mostrar uma por vez) sem que as respostas novas desloquem as posições.
- Os filtros e as opções (`GET /questions/filters`) são recortados pelo curso, e a chave da consulta começa por `['course', courseId]`. Estatística, comentários e histórico são da questão, globais, e ficam fora do recorte.
- Comentários, curtidas, denúncias de comentário e denúncias de questão da sessão vão para o store do aluno demo, em campos com padrão vazio: o estado já guardado continua válido sem subir a versão. A denúncia guarda a versão da questão (`version`), e o selo "alterada desde a sua denúncia" compara as duas.
- Responder marca como velhas, sem buscar de novo, as consultas que dependem das respostas (Início, e depois Desempenho e Cadernos): elas se refazem quando a tela delas abrir. Só o histórico e a estatística da questão aberta se refazem na hora.

### Consequências

- O `student-backend` não pode devolver o gabarito na listagem; a correção é a resposta do envio.
- Um caderno (F5) resolve pela mesma tela, com `notebookId` na consulta e `origin: 'notebook'` na resposta, sem que uma feature importe a outra.
- Quem filtra por "não respondidas" e responde vê a mesma lista até mudar um filtro ou sair da página.

### Alternativas consideradas

- **Gabarito na listagem:** dispensa a ida ao servidor na correção, mas entrega a resposta a quem só abriu a questão.
- **Buscar todos os ids do recorte de uma vez:** também estabiliza a lista, mas pesa num recorte de milhares de questões.

## Adendo (2026-12-14) — o desempenho é agregado no servidor, global, no relógio real

A F7 traz o Desempenho (`/performance`): taxa de acerto por disciplina e assunto, evolução, questões que mais erra e o histórico de simulados e quizzes. As regras estão em [Desempenho](../../produto/regras-negocio-desempenho.md).

### Decisão

- `GET /me/performance` devolve o Desempenho pronto, sem curso: os números gerais, as linhas por disciplina com os assuntos dentro, as séries por dia (28 dias) e por semana (12 semanas), as 10 questões mais erradas com as tentativas, as tentativas de simulado e o resumo de cada quiz respondido. A tela não recebe o histórico cru para agregar.
- A chave da consulta fica fora do recorte do curso (`['performance']`): trocar de curso não a invalida. Responder uma questão a marca como velha, como as outras (adendo de Questões).
- Os dias e as semanas são os de Brasília, contados no **relógio real**, como as escritas da sessão; antes de agregar, a rota entrega os simulados vencidos (ADR 0004, decisão 5).
- A nota do simulado no critério do edital não é recalculada aqui: o Desempenho mostra acertos e leva ao resultado da tentativa.

### Consequências

- O `student-backend` pode responder de uma visão materializada por aluno sem mudar a tela.
- A agregação mora na rota de mock (`features/performance/mock/`), com teste, e é a especificação do cálculo.

### Alternativas consideradas

- **Agregar no navegador a partir do histórico:** a tela baixaria todas as respostas do aluno a cada visita, e a regra ficaria em dois lugares quando o backend existir.

## Adendo (2026-12-15) — a questão tem uma lista de assuntos, com um principal, e as disciplinas saem deles

O responsável pediu que uma questão possa estar em vários assuntos, como interpretação de texto e crase (decisão D35 do plano). Até aqui a questão apontava para um assunto e um subassunto (decisão 2). As regras estão em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md), §4.4.

### Decisão

- A questão troca `topicId` e `subtopicId` por `topicIds` (ao menos um) e `subtopicIds` (zero ou mais), sem repetição. O **primeiro assunto é o principal**; o subassunto principal é o primeiro da lista cujo pai é o assunto principal. Todo subassunto da lista tem o pai na lista de assuntos.
- A questão não guarda disciplina: as disciplinas dela são as dos assuntos, sem repetir. O modelo aceita assuntos de duas disciplinas; a amostra só usa assuntos de uma.
- O principal vale onde só cabe um: a trilha da questão, o "Continuar de onde parou", a seção do edital no simulado e no histórico fabricado, e as "Questões que mais erra". Todos valem nos filtros e no Desempenho por assunto, onde a questão conta em cada assunto e uma vez só em cada disciplina.
- `GET /questions` mantém a trilha principal (`discipline`, `topic`, `subtopic`) e acrescenta `otherTopics`, os outros pares assunto e subassunto, com a disciplina de cada um.
- As regras ficam em `shared/lib/question-topics.lib.ts`, usadas por todas as rotas de mock que leem o assunto da questão. O gerador da amostra marca as questões com mais de um assunto numa lista fixa, e o teste da amostra confere as regras acima.

### Consequências

- O `student-backend` guarda a ligação questão ↔ assunto numa tabela, com a ordem (ou uma marca de principal), e não numa coluna da questão.
- A soma das linhas de assunto no Desempenho pode passar da linha da disciplina, e a soma das disciplinas pode passar do total, quando houver questão em duas disciplinas.
- Uma questão nova numa disciplina não exige mudar a lista de cursos: o pertencimento continua explícito (decisão 3).

### Alternativas consideradas

- **Pares assunto e subassunto numa lista só:** descreve melhor um subassunto solto, mas complica o filtro e o contrato sem ganho na amostra.
- **Disciplina guardada na questão:** abriria a porta a uma disciplina que não é a de nenhum assunto dela.

## Adendo (2026-12-15) — os filtros de Questões levam listas, com o nome no plural

Todos os filtros de Questões passaram a aceitar vários valores (decisão D36 do plano). As regras estão em [Questões](../../produto/regras-negocio-questoes.md), §3.9 a §3.12.

### Decisão

- Os filtros têm o nome no plural e levam listas: `disciplineIds`, `topicIds`, `subtopicIds`, `origins`, `boards`, `years`, `difficulties`, `formats` e `statuses`. Dentro de um filtro vale qualquer valor; entre filtros, todos. A questão entra no filtro de assunto, subassunto ou disciplina quando algum dos dela está na lista.
- Na consulta, o nome se repete para cada valor: `GET /questions?courseId=…&topicIds=A&topicIds=B&statuses=wrong`. `GET /questions/filters` aceita `disciplineIds` e `topicIds` no mesmo formato, e então devolve só os assuntos das disciplinas e os subassuntos dos assuntos pedidos (a união); sem eles, devolve tudo, e é assim que a tela pede, uma vez por curso, recortando na hora com a mesma regra (`features/questions/lib/question-filters.lib.ts`).
- No endereço da página, cada filtro é uma lista (o formato do roteador). O endereço antigo, com o nome no singular e um valor (`?topicId=…`), é lido como lista de um, e a página o reescreve no formato novo.
- O caderno por filtro grava as listas (`filters: Record<string, string[]>`). O caderno gravado antes, com um valor por filtro e o nome no singular, é convertido na leitura do store, sem subir a versão; o envio de `POST /notebooks` aceita os dois formatos. Os nomes, a leitura do formato antigo e a montagem da consulta ficam em `shared/lib/question-filter-lists.lib.ts`, porque Questões e Cadernos os usam.

### Consequências

- O `student-backend` lê os filtros com `getAll` (ou o equivalente do framework), e o índice de assunto da questão passa a ser o da tabela de ligação.
- Os links que abrem Questões filtrada (Início, Aprendizado) passam a escrever o formato novo; os links guardados pelo aluno continuam abrindo o mesmo recorte.

### Alternativas consideradas

- **Valores separados por vírgula num parâmetro só:** mais curto, mas um formato ou banca com vírgula quebraria a leitura.
- **Manter o nome no singular com a lista:** dispensaria a conversão, mas deixaria o contrato com nomes que não dizem que são listas.

## Adendo (2026-12-15) — a aba por disciplina tem período e o percentil da turma é o único número por curso

O responsável pediu, no Desempenho, o filtro de período, a rosca de acertos e erros, a disciplina que se expande nos assuntos, a posição na turma em percentil e os atalhos para Questões e Aprendizado (decisões D39 a D42 do plano). As regras estão em [Desempenho](../../produto/regras-negocio-desempenho.md), §4.6 a §4.10.

### Decisão

- A aba por disciplina e assunto ganha rota própria: `GET /me/performance/subjects?courseId=…&period=…` (`today`, `7d`, `15d` ou `30d`; ou `custom` com `from` e `to`, `AAAA-MM-DD`). O servidor resolve o período nos dias de Brasília, no relógio real, e devolve o intervalo resolvido, o total de respostas e acertos (a rosca) e as disciplinas com os assuntos, como antes, mais o percentil, as questões do curso e se há conteúdo no Aprendizado em cada linha. `GET /me/performance` deixa de trazer as disciplinas.
- **O percentil é o único número que depende do curso**: a turma são os alunos do curso pedido; a taxa de cada um continua global, como a do aluno. O curso é obrigatório na rota (sem ele, 400), e a chave da consulta leva o curso e o período: trocar de curso busca de novo só essa aba.
- A conta do percentil fica em `features/performance/lib/class-percentile.lib.ts`, pura e com teste, e é a especificação do backend: com 10 respostas ou mais do aluno e ao menos 5 colegas com 10 ou mais na linha, `(menores + iguais ÷ 2) ÷ colegas`, arredondado; senão, nulo.
- Na demonstração, os 30 alunos fictícios ganham números por assunto e período, determinísticos (`buildCrowdTopicLines`, em `shared/mocks/demo-student/demo-crowd.lib.ts`): cada um estuda os assuntos dos seus cursos num ritmo diário e com uma taxa próprios. Não há histórico questão a questão para eles, como já não havia. (**Substituído pelo adendo de 2026-12-16, a turma conta por questão:** os números chegam por questão, com `buildCrowdQuestionLines`.)

### Consequências

- O `student-backend` precisa das taxas por aluno, assunto e dia de todos os alunos do curso; uma visão materializada por dia evita ler as respostas de todo mundo a cada consulta. (**Substituído pelo adendo de 2026-12-16, a turma conta por questão:** por aluno, questão e dia.)
- Um mesmo aluno pode estar "melhor que 80%" em Angra e "melhor que 60%" em São Gonçalo com os mesmos números, porque as turmas são outras; a tela diz qual turma.
- O agrupamento da evolução passou de `?period=` a `?groupBy=`: o link antigo com `?period=day` ou `?period=week` é lido como `?groupBy=`, e o `?disciplineId=` antigo vira a disciplina aberta.

### Alternativas consideradas

- **Turma de todos os alunos do produto:** simples, mas compara o aluno de Angra com quem estuda para outra prova.
- **Percentil global como o resto da página:** o pedido foi "comparação com o restante da turma dele"; a turma só existe dentro de um curso.
- **Mandar o período em `GET /me/performance`:** refaria a página inteira a cada troca de período, e a chave global (adendo do Desempenho) passaria a depender do curso.

## Adendo (2026-12-16) — as opções dos filtros recebem os filtros em uso e contam por faceta

Depois da Parada 2, o responsável pediu contagens que acompanham os filtros, como nos sites de busca (decisão D48 do plano, que muda a premissa K6), e que escolher uma disciplina não tire os assuntos de outras (D47). As regras estão em [Questões](../../produto/regras-negocio-questoes.md), §3.13 e §3.14.

### Decisão

- `GET /questions/filters` recebe o curso, os filtros em uso **no mesmo formato de `GET /questions`** (o nome no plural repetido para cada valor) e o `statusAt` da situação; um valor inválido recusa com 400, como na lista. Sem filtro, as contagens são as do curso, como antes.
- A resposta mantém o formato e lista sempre **todas as opções do curso** (as que têm questão nele); o recorte de assuntos por disciplina e de subassuntos por assunto, que o adendo anterior fazia no servidor com `disciplineIds` e `topicIds`, fica só na tela, porque esses nomes agora são filtros. Cada opção traz a **contagem de faceta**: as questões que passam em todos os outros filtros, ignorando o filtro da opção. A resposta ganha `statuses`, com a contagem de cada situação (padrão vazio na leitura).
- A conta fica em `features/questions/lib/question-facets.lib.ts`, pura e com teste, e é a especificação do backend: uma passada pelas questões do curso; a questão que falha em dois filtros não conta em nenhum; a que falha em um só conta só na faceta dele; a que passa em todos conta em todas. Os valores de uma questão num filtro são um conjunto: a questão em dois assuntos conta uma vez em cada, e uma vez só na disciplina.
- A tela pede as opções a cada mudança de filtro ou de curso, com os filtros e o instante na chave; enquanto a resposta nova não chega, mostra a anterior do mesmo curso.
- Escolher uma disciplina acrescenta à seleção a disciplina dos assuntos já escolhidos, em vez de tirá-los (`changeQuestionFilter`, em `features/questions/lib/question-filters.lib.ts`).

### Consequências

- Cada mudança de filtro faz duas consultas (a página e as opções). No `student-backend`, a conta de faceta é uma agregação por filtro sobre o recorte do curso; com o banco de hoje (milhares de questões por curso), uma passada em memória basta, e um índice por curso e filtro resolve o crescimento.
- As contagens da situação dependem do aluno e do instante, por isso o `statusAt` vai na consulta e na chave.

### Alternativas consideradas

- **Contar com todos os filtros, inclusive o da opção:** daria 0 para toda opção não escolhida do mesmo filtro, embora escolhê-la acrescente questões (dentro do filtro vale qualquer valor).
- **Contar no navegador com a lista inteira do curso:** dispensaria a rota, mas a situação depende do histórico, que fica no servidor.

## Adendo (2026-12-16) — o curso traz os dados do concurso e o cronograma, e o início vem num endpoint só, com ou sem curso, no relógio real

O novo Início (decisões D53 a D57 do plano) mostra os dados do concurso, as datas importantes e o ritmo da semana, e passa a existir também para o aluno sem curso ativo. As regras estão no [Início](../../produto/regras-negocio-inicio.md), §2.3 a §2.9, §3.4 a §3.6, §4.1, §4.2 e §9.1, e em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md), §2.4.

### Decisão

- O curso (`courseSchema`) ganha `organization`, `vacancies` (`immediate` e `reserve`), `salaryCents`, `examPostponed` e `schedule` (`authorizedOn`, `noticePublishedOn`, `registrationStart`, `registrationEnd`), todos com valor padrão vazio (`null` ou `false`): uma amostra ou um estado antigo sem eles continua válido. O salário vai em centavos, como o preço da assinatura (ADR 0006).
- A situação do edital, a contagem até a prova e a etapa atual da linha do tempo **não** são guardadas: saem das datas e de `today` numa lib da tela (`features/home/lib/contest-timeline.lib.ts`), que é a especificação para o backend.
- `GET /me/home` aceita `courseId` opcional. Com curso, traz `course` (os dados do curso e as contagens de disciplinas e assuntos do recorte), a próxima ação, os flashcards, o ranking e o próximo simulado. Sem curso, esses campos vêm `null` e a próxima ação olha todos os cursos. `rhythm` traz as respostas e os acertos de hoje e os sete dias da semana corrente, de segunda a domingo. `streak.lastDays` saiu do contrato (o fogo saiu).
- O Início inteiro conta no relógio real (D56): a rota usa o instante real para tudo, e não mais a âncora da demonstração. A tela pede o Início de novo na virada do dia de Brasília.
- A consulta do Início sem curso fica em `['course', 'none', 'home']`, sob o mesmo prefixo das consultas recortadas, para trocar de curso e mudar as preferências também a marcarem como velha; com curso, continua em `['course', courseId, 'home']`.

### Consequências

- O backoffice (F8) cadastra os campos novos do curso; a situação do edital nunca é editada à mão.
- O histórico fabricado continua datado pela âncora, que é o instante em que a demonstração abre; o Início não depende mais dela.
- Um aluno sem curso tem Início completo nas partes globais, sem chamada a mais.

### Alternativas consideradas

- **Guardar a situação do edital no curso:** ficaria errada no dia seguinte sem uma tarefa que a atualizasse.
- **Uma rota de curso à parte para o card do curso:** mais uma chamada no Início para dados que a lista de cursos já traz; as contagens de disciplinas e assuntos precisariam dela de qualquer forma.

## Adendo (2026-12-16) — sem curso, sem recorte: o curso ativo pode faltar, e o que não é do curso vale sobre o catálogo inteiro

**Em parte substituído pelo adendo seguinte** (D65): Aprendizado, Flashcards e Quiz voltaram a pedir o curso, e o resumo do gabarito não vem sem curso.

O responsável decidiu que o aluno não é obrigado a ter curso (decisão D57 do plano): ele pode entrar e resolver questões, estudar e revisar sem escolher nenhum, e as partes que existem por causa de um curso pedem para escolher um. O adendo de 2026-12-14 punha uma guarda que mandava para a escolha de cursos quem não tinha curso. As regras estão em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md), §3.4 e §5.10 a §5.14, e nas regras de cada página.

### Decisão

- **O curso ativo pode ser nulo como estado normal.** A guarda de curso deixa de redirecionar: ela só espera o aluno e os cursos carregarem. O curso ativo das telas sai de `GET /me` (`activeCourseId`), e não da lista de cursos, para a tela não passar por "sem curso" enquanto a lista chega depois de uma escolha; o contexto expõe os dois. `PUT /me/courses` aceita a lista vazia, e o curso ativo fica `null`.
- **Sem curso, sem recorte.** O recorte do §1 vira "o curso ativo, ou, sem ele, o catálogo inteiro": todo item que lista ao menos um curso (§3.2 das regras; o item sem curso continua escondido). A conta fica numa função única do mock (`isInScope`, em `shared/mocks/demo-catalog`), que é a especificação do backend. Onde a regra dizia "um dos cursos do aluno" (o resumo na janela do gabarito, marcar um resumo, revisar um card, responder um quiz), o aluno sem curso vale para o catálogo inteiro.
- **O contrato.** As rotas do que não depende de curso aceitam `courseId` ausente e respondem sobre o catálogo inteiro, com `courseId: null` no corpo quando ele o leva: `GET /questions`, `GET /questions/filters`, `POST /notebooks` por filtro, `GET /notebooks/:id/errors`, `GET /learn`, `GET /learn/topics/:id`, `GET /learn/search`, `GET /flashcards`, `GET /flashcards/session`, `GET /quizzes`, `GET /quizzes/:id`, `GET /me/performance/subjects` (sem turma: `classSize` 0 e todo percentil `null`) e `GET /me/home` (rodada 4). Um `courseId` presente continua validado como antes (400, 404, 422). As rotas que são do curso por natureza, `GET /mock-exams` e `GET /ranking`, continuam exigindo o curso e respondem **400 `CURSO_OBRIGATORIO`** sem ele; a tela não chega a pedir, porque mostra antes o estado de escolher curso.
- **A chave.** Toda consulta do aluno sem curso fica em `['course', 'none', ...]`: `studentQueryKeys.courseScope(null)`. O prefixo é o mesmo das consultas recortadas, para que escolher, trocar ou remover cursos marque as duas como velhas de uma vez. `'none'` nunca colide com um id, que é um UUID.
- **O estado de escolher curso** é um componente só, em `shared/components/course-required`, usado por Simulados, Ranking e a coluna da turma do Desempenho, com o link para a escolha de cursos.

### Consequências

- Passar de nenhum curso a um curso (ou o contrário) é uma troca de recorte como as outras: a chave muda, a tela busca o recorte novo e os filtros que o recorte novo não tem saem, como na troca entre cursos.
- O menu deixa de esconder o Quiz quando não há curso, porque o catálogo inteiro tem quiz; num curso sem quiz, continua escondendo.
- No `student-backend`, "sem curso" é a ausência do filtro de curso na consulta, mais a condição de pertencer a algum curso.

### Alternativas consideradas

- **Escolher um curso "padrão" para quem não tem curso:** esconderia do aluno que ele não escolheu nada e daria um ranking e simulados de um concurso que ele não pretende.
- **Uma chave própria fora de `['course']` para o aluno sem curso:** a escolha de cursos teria de lembrar de invalidar mais um prefixo.

## Adendo (2026-12-16) — sem curso, aprendizado, flashcards e quiz pedem o curso, e o gabarito não traz resumo

O responsável decidiu (decisão D65 do plano) que não faz sentido ter matéria sem curso: o Aprendizado, os Flashcards e o Quiz são o conteúdo de um curso. Isso substitui, no adendo anterior, a parte do "sem curso, sem recorte" que valia para essas três e para o resumo do gabarito. As regras estão em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md), §5.17, e nas regras de cada página.

### Decisão

- **As três passam para o lado do curso.** `GET /learn`, `GET /learn/topics/:id`, `GET /learn/search`, `GET /flashcards`, `GET /flashcards/session`, `GET /quizzes` e `GET /quizzes/:id` exigem o `courseId` e respondem **400 `CURSO_OBRIGATORIO`** sem ele, pela mesma função do mock de `GET /mock-exams` e `GET /ranking` (`readRequiredCourseId`, em `shared/mocks/demo-world`). As escritas e a leitura que não levam o curso (`GET /learn/summaries/:id`, `PUT /learn/summaries/:id/review`, `POST /flashcards/:id/reviews`, `POST /quizzes/:id/answers`) recusam o aluno sem curso com o mesmo código (`refuseStudentWithoutCourse`).
- **"Um dos cursos do aluno" volta a ser estrito.** `isInStudentCourses` deixa de valer para o catálogo inteiro quando o aluno não tem curso: sem curso, nenhum item está nos cursos dele. A escolha dos resumos da questão (`questionSummaryRefs`, em `shared/lib`) segue a mesma conta e devolve a lista vazia; a correção de `POST /questions/:id/answers` e de `GET /mock-exam-attempts/:id` leva `summaries: []`, e a tela, que só mostra os resumos que a correção traz, não mostra o botão.
- **As telas** perguntam pelo curso ativo antes de buscar: sem ele, mostram o estado de escolher curso (`shared/components/course-required`, com as partes `learn`, `flashcards` e `quiz`), e as consultas, que agora recebem um `courseId` sempre presente, nem saem.
- **Fica como estava** o "sem curso, sem recorte" de Questões, Cadernos e Desempenho, e de `GET /me/home`, que sem curso passa a trazer `flashcards: null` e `continueStudying.hasLearn: false`.

### Consequências

- Sem curso, a chave `['course', 'none', ...]` deixa de ser usada por essas três; escolher ou remover cursos continua marcando tudo como velho pelo prefixo `['course']`.
- O menu continua mostrando Aprendizado, Flashcards e Quiz sem curso; a página explica que precisa de um.
- No `student-backend`, a regra fica no controlador de cada rota (o curso é obrigatório na consulta) e no serviço das escritas (o aluno precisa ter ao menos um curso).

### Alternativas consideradas

- **Esconder do menu as três páginas sem curso:** o aluno não saberia que elas existem nem por que sumiram; o estado de escolher curso explica e leva à escolha.
- **Esconder o botão do resumo só na tela:** o backend seguiria mandando resumos que o aluno não pode abrir; a lista vazia na correção mantém a regra num lugar só.

## Adendo (2026-12-16) — com curso, as telas agrupam pelas seções do edital, numa conta só no servidor

O responsável decidiu (decisão D66 do plano) que, com curso, as telas seguem o edital: em São Gonçalo, "Direitos Humanos" aparecia porque as rotas agrupavam pela disciplina do sistema (`topics[].disciplineId`), e o edital põe a Lei de Tortura em "Legislação Extravagante". Só o Simulado já usava o `syllabus`. As regras estão em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md), §5.18, e nas regras de cada página.

### Decisão

- **A classificação não muda.** O assunto continua com uma disciplina do sistema, que vale sem curso; o curso não copia nem reclassifica conteúdo. A seção do edital é uma **vista** que o servidor aplica ao responder com curso.
- **Uma conta só:** `shared/lib/course-syllabus.lib.ts` (`buildDisciplineScheme`) resolve, para um curso ou nenhum, assunto → disciplina da tela (id, nome, nome curto, ordem) e a ordem dos assuntos. Com curso, a disciplina é a seção que cobra o assunto (o subassunto vai pelo pai); o assunto que nenhuma seção cobre cai na disciplina do sistema, depois das seções, marcado `outOfSyllabus`. Toda rota de mock que agrupa ou nomeia disciplina passa por ela; é a especificação do `student-backend`.
- **O contrato fica com os mesmos campos.** Com curso, `disciplines[].id`, `disciplineId`, `disciplineName` e a `discipline` da trilha trazem a seção do edital; sem curso, a disciplina do sistema. O filtro `disciplineIds` de Questões recebe, com curso, ids de seção e casa pelos assuntos da seção. Um id que o recorte não tem não falha a consulta: não casa com nada, e a tela o descarta (regras de Questões, §3.5 e §3.15).
- **Desempenho:** `GET /me/performance/subjects` ganha `outOfSyllabus` (nulo, ou os números do grupo e as disciplinas do sistema do que o edital não cobre); a rosca continua contando tudo.
- **Nomes que dependem do curso em rotas globais:** `GET /questions?notebookId=`, `GET /learn/summaries/:id` e `GET /me/performance` aceitam `courseId` opcional, só para os nomes. As chaves dessas consultas passam a levar o curso (`courseScope`, ou o curso na chave do caderno), para a troca de curso buscar os nomes novos.

### Consequências

- Os ids de disciplina deixam de ser estáveis entre cursos: trocar de curso tira a disciplina escolhida no filtro de Questões, e a lembrança da disciplina no Quiz feita antes da D66 é esquecida pela regra de sempre (disciplina sem quiz no curso).
- O Início conta as disciplinas do curso pelas seções do edital.
- No `student-backend`, a vista do edital é uma consulta sobre `syllabus_topics` (seção, assunto, posição), aplicada no serviço de cada leitura com curso; o histórico continua sem curso.

### Alternativas consideradas

- **Mudar a disciplina do assunto na amostra:** a classificação é uma só (decisão 2), e Angra e São Gonçalo põem a Tortura em disciplinas diferentes; o seed está certo.
- **Mapear na tela:** cada feature repetiria a conta, e o backend não teria uma especificação; a conta no servidor mantém as telas iguais.
- **Guardar a seção do edital no histórico:** o histórico é global (decisão 1); a vista se calcula na leitura.

## Adendo (2026-12-16) — a turma conta por questão, como o aluno

A premissa V10 da rodada 10 mostrou que a posição na turma por disciplina somava as linhas de assunto dos colegas: a questão de um colega com dois assuntos da mesma disciplina contava duas vezes para ele e uma para o aluno. O usuário pediu a correção. A regra está em [Desempenho](../../produto/regras-negocio-desempenho.md), §4.19.

### Decisão

- **Os colegas chegam por questão.** Na demonstração, `buildCrowdQuestionLines` (em `shared/mocks/demo-student/demo-crowd.lib.ts`) substitui `buildCrowdTopicLines`: cada aluno fictício continua estudando os assuntos dos seus cursos num ritmo diário e com uma taxa próprios, e as respostas e os acertos de cada assunto se repartem entre as questões que o têm como principal. Sem sorteio por período, como antes.
- **Uma chave só para o aluno e os colegas.** `buildPerformanceSubjects` soma cada colega pelas mesmas linhas que somam o aluno (`questionLines`, em `features/performance/mock/performance-mock.lib.ts`): os assuntos da questão e as disciplinas dela pela vista do curso (`questionDisciplineIds`), sem repetir. É a especificação do `student-backend`.

### Consequências

- Substitui, no adendo de 2026-12-15, "as taxas por aluno, assunto e dia": o `student-backend` precisa das respostas e dos acertos por aluno, questão e dia (ou de uma vista que já conte cada questão uma vez por disciplina de cada curso). Uma vista por assunto não dá a linha da disciplina.
- A resposta de `GET /me/performance/subjects` não muda; mudam só os números dos colegas na demonstração.

### Alternativas consideradas

- **Guardar os colegas por assunto e por disciplina:** a disciplina depende do curso (as seções do edital, D66), e seria uma tabela por curso que repete a regra da §4.5.
- **Dividir a questão entre os assuntos dela:** daria frações, e o aluno não é contado assim.

## Adendo (2026-12-16) — com curso, Questões pode sair do recorte; sem curso, as respostas dizem quando não há aprendizado nem quiz

O responsável decidiu (decisões D68 e D69 do plano) duas mudanças pequenas sobre o recorte. Na D69, o aluno com curso pode resolver questões fora do edital (ex.: Direitos Humanos em São Gonçalo): o recorte do curso passa a ser a **vista padrão** de Questões, e não um limite. Na D68, sem curso, os atalhos para o Aprendizado e o Quiz que ainda apareciam em Cadernos e no Desempenho somem, como o "Estudar" do Início. As regras estão em [cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md), §5.19 e §5.20, e nas regras de cada página.

### Decisão

- **Questões tem um parâmetro de escopo.** `GET /questions` e `GET /questions/filters` aceitam `scope` (`course`, o padrão, ou `all`; outro valor responde 400). Com `courseId` e `scope=all`, a lista e as opções são as do catálogo inteiro, com as disciplinas do sistema (a mesma conta de sem curso, `buildDisciplineScheme(catalog, null)`); a trilha de cada questão usa a vista do curso ativo (`buildDisciplineScheme(catalog, courseId)`: a seção do edital quando ela cobre o assunto, a disciplina do sistema quando não). Sem `courseId`, `scope` não muda nada. `GET /questions/filters` devolve o `scope` que respondeu (`all` sem curso) e o `courseId` pedido (também com `scope=all`), para a tela não confundir as opções de um escopo, ou de um curso, com as de outro.
- **O escopo é estado da tela.** Vai no endereço (`?scope=all`; "Meu curso" fica fora) e nas chaves de consulta da lista e das opções. A lista guarda o escopo depois do prefixo `lists` do curso, para a atualização da denúncia (que usa o prefixo) continuar valendo nos dois escopos.
- **O endereço antigo com uma disciplina do sistema** se resolve na tela, com o que a API já dá: com curso, em "Meu curso", um id de `disciplineIds` que não é seção do curso faz a tela pedir as opções de `scope=all`; se o id é uma disciplina do sistema, a tela passa a "Todas" com os filtros; senão, tira o id, como antes (regras de Questões, §3.16).
- **Criar caderno por filtro em "Todas"** manda `courseId: null`, como sem curso: o contrato de `POST /notebooks` não muda.
- **A ausência vem do servidor, no formato de cada resposta.** `GET /notebooks/:id/errors` sem `courseId` traz `topic.learn: null`; `GET /me/performance/subjects` sem `courseId`, `hasLearn: false` em todas as linhas; `GET /me/performance` ganha `hasQuizzes` (o curso pedido tem quiz; sem `courseId`, falso), como `continueStudying.hasLearn` no Início.
- **Responder, ranking e resumo não mudam.** `POST /questions/:id/answers` aceita qualquer questão do catálogo, como antes; o ranking de um curso conta só as questões do curso; os resumos da correção continuam os dos cursos do aluno (o adendo D65).

### Consequências

- O curso deixa de limitar o que se resolve em Questões; continua limitando Aprendizado, Flashcards, Quiz, Simulados e Ranking.
- O que o aluno responde em "Todas" e o edital do curso ativo não cobre aparece no Desempenho em "Fora do edital" (adendo D66), sem mudança no Desempenho.
- No `student-backend`, `scope` é um parâmetro do controlador de Questões; o serviço já tem as duas consultas (com curso e sem curso), e a trilha usa a vista do curso ativo nos dois escopos.

### Alternativas consideradas

- **Traduzir a disciplina do sistema para as seções do edital que a cobram** (a alternativa da premissa V3): resolve o link antigo, mas não deixa o aluno chegar às questões que o edital não cobre, que é o pedido.
- **Um campo na resposta de "Meu curso" com as disciplinas do sistema conhecidas**, para resolver o link antigo sem a segunda consulta: mistura os dois escopos numa resposta; a segunda consulta só sai quando o endereço tem um id que o curso não conhece.
- **Esconder os atalhos sem curso só na tela:** a tela teria de saber que o Aprendizado e o Quiz pedem curso; com a ausência na resposta, a regra fica num lugar só, como no Início.

## Adendo (2026-12-16) — os atalhos para questões dizem o escopo em que abrem

O responsável decidiu (decisão D70 do plano) que os atalhos para o que está fora do edital do curso ativo levam a Questões em "Todas as questões", já filtrado, em vez de ficarem desabilitados: o "Resolver o assunto" do caderno de erros quando o curso não tem questão do assunto, e o "Resolver questões" das linhas dentro de "Fora do edital" no Desempenho. As regras estão em [Cadernos](../../produto/regras-negocio-cadernos.md), §5.14, e em [Desempenho](../../produto/regras-negocio-desempenho.md), §4.21.

### Decisão

- **Quem tem o dado diz o escopo.** `GET /notebooks/:id/errors` (em `topic`) e `GET /me/performance/subjects` (em cada disciplina e assunto, também em `outOfSyllabus.disciplines`) ganham `questionsScope`: `"course"`, `"all"` ou `null` sem `courseId`. `questionCount` passa a contar no recorte que o campo diz, e a tela só monta o endereço: com `"all"`, `scope=all` (adendo D69).
- **O endereço é montado em `shared`.** `shared/lib/questions-shortcut.lib.ts` junta o escopo ao filtro, e `shared/schemas/questions-shortcut.schema.ts` tem o enum; Cadernos e Desempenho não importam Questões.

### Consequências

- A tela não precisa saber o que o edital cobre nem contar questões: a regra fica no servidor, como `hasLearn` e `learn` (adendo D68).
- No `student-backend`, as duas rotas calculam o escopo com a vista do curso que já usam para o "Fora do edital" e as disciplinas do edital.

### Alternativas consideradas

- **A tela escolher o escopo pela contagem zero:** juntaria duas regras num número só e deixaria a contagem do botão errada (a do curso, zero, para um link que abre o catálogo inteiro).

## Referências

- [ADR 0001](0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md), decisões 3 e 4.
- [Regras de negócio: cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md).
- [Regras de negócio: Questões](../../produto/regras-negocio-questoes.md).
- [Regras de negócio: Desempenho](../../produto/regras-negocio-desempenho.md).
- `old-project/ferramentas/recorte.py` e `old-project/entregas/simulador/concursos.js`: regra do recorte por artigo e editais.
- `crm-frontend/src/shared/mocks/README.md`: relógio da demonstração.
