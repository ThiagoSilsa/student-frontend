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

## Referências

- [ADR 0001](0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md), decisões 3 e 4.
- [Regras de negócio: cursos e recorte](../../produto/regras-negocio-cursos-e-recorte.md).
- [Regras de negócio: Questões](../../produto/regras-negocio-questoes.md).
- [Regras de negócio: Desempenho](../../produto/regras-negocio-desempenho.md).
- `old-project/ferramentas/recorte.py` e `old-project/entregas/simulador/concursos.js`: regra do recorte por artigo e editais.
- `crm-frontend/src/shared/mocks/README.md`: relógio da demonstração.
