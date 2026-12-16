# Produto — Regras de Negócio: Cursos e Recorte

Decisões de arquitetura: [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md) e adendos.

## 1. Objetivo

Definir o que é um curso, como o aluno escolhe e troca de curso, o que o curso recorta e o que fica igual em qualquer curso, como o conteúdo é classificado e o que a demonstração traz pronto.

## 2. Curso

### 2.1. O que é um curso

Um curso é a preparação para um concurso, como "GCM de Angra dos Reis". Ele tem:

- nome, cargo e órgão do concurso;
- banca;
- número do edital;
- data da prova, que pode faltar quando a prova está adiada ou ainda sem data;
- número de alternativas da prova (4 ou 5);
- duração em minutos;
- total de questões e de pontos;
- critério de corte.

### 2.2. Seções do edital

O edital se divide em **seções**, na ordem em que o edital as lista. Cada seção tem:

- o nome que o edital usa ("Direito Penal e Processual Penal");
- um nome curto;
- o número de questões na prova e o peso de cada questão;
- os assuntos que cobra, com o recorte de artigos quando o edital recorta.

Algumas seções são somadas pelo edital num grupo (em São Gonçalo, Constitucional, Penal, Processual e Administrativo formam "Noções de Direito"). As seções servem à apresentação do curso e ao simulado, e nunca ao desempenho (§3.1).

**Em parte substituída pelo §5.18** (D66): com curso, as seções também são as disciplinas que o aluno vê em Aprendizado, Flashcards, Quiz, Questões e Desempenho.

### 2.3. Critério de corte

O curso guarda o corte como o edital o escreve: o mínimo de pontos ou de percentual, os mínimos por área quando houver e o item do edital. O simulado (F5) usa esse critério.

### 2.4. Dados do concurso e cronograma

Desde 16/12/2026 (decisões D53 e D54 do plano), o curso de concurso também tem, para o Início ([regras do Início](regras-negocio-inicio.md), §2.3 a §2.9) e para o cadastro da equipe no backoffice:

- o **órgão** ("Prefeitura Municipal de Angra dos Reis");
- as **vagas**: as imediatas e, quando o edital prevê, as do cadastro de reserva;
- o **salário inicial** do cargo, em reais, como o edital o escreve (vencimento ou remuneração base, sem adicionais);
- a marca de **prova adiada**, que vale quando o órgão adiou a prova sem nova data (a data da prova fica vazia, §2.1);
- o **cronograma**: a data da autorização do concurso, a da publicação do edital e o primeiro e o último dia das inscrições.

Todos são opcionais: o que o edital não diz, ou que a equipe ainda não cadastrou, fica vazio, e o Início não mostra. O curso livre não tem nenhum deles. As datas são as do cronograma do edital e mudam quando o edital é retificado. A situação do edital (pré-edital, inscrições abertas, prova adiada e as outras) não é cadastrada: sai das datas e de hoje (§2.4 das regras do Início).

## 3. O que é global e o que o curso recorta

### 3.1. Regra central

O conteúdo é um só e o histórico do aluno é um só. O curso ativo decide o que aparece e nunca separa o histórico.

| Igual em qualquer curso                        | Recortado pelo curso ativo                            |
| ---------------------------------------------- | ----------------------------------------------------- |
| Respostas e histórico de cada questão          | Quais questões aparecem em Questões e nos filtros     |
| Desempenho, por disciplina e assunto           | Simulados                                             |
| Desempenho e histórico dos quizzes             | Quais quizzes aparecem (um quiz pode estar em vários) |
| Resumos marcados como revisados                | Quais resumos e mapas aparecem em Aprendizado         |
| Cadernos do aluno e caderno de erros semanal   | Flashcards                                            |
| Meta do dia e sequência de dias **(premissa)** | Ranking semanal **(premissa)**                        |
| Conta, assinatura e privacidade                | Início (atalhos e números do curso)                   |

Exemplo: o aluno responde Português no curso A. No curso B, que também tem Português, o desempenho de Português é o mesmo.

### 3.2. Pertencimento do conteúdo

Cada questão, resumo, mapa, quiz e flashcard lista os cursos em que aparece. Um item sem curso não aparece para o aluno, mas continua no histórico de quem já o respondeu. A equipe edita a lista no backoffice (F9).

### 3.3. Recorte por artigo

Quando o edital cobra só alguns artigos de uma lei, a questão daquela lei entra no curso só se:

- ao menos um dos artigos que ela cobra está no recorte; e
- nenhum artigo da própria lei fica fora do recorte.

Artigo de outra lei, citado de apoio, não tira a questão do curso. Uma questão sem artigo marcado não entra num assunto recortado.

### 3.4. Sem curso, sem recorte

**Em parte substituída pelo §5.17** (D65): Aprendizado, Flashcards e Quiz passaram para a coluna das partes que pedem um curso, e o resumo do gabarito não aparece sem curso.

Desde 16/12/2026 (decisão D57 do plano), o aluno pode estar sem curso (§5.10). Sem curso ativo, o que o §3.1 diz ser recortado pelo curso passa a valer sobre o **catálogo inteiro**: todo item que lista ao menos um curso (§3.2). O item que não lista nenhum curso continua escondido, com ou sem curso **(premissa)**.

| Funciona sem curso, sobre o catálogo inteiro                  | Existe só com um curso: pede para escolher um (§5.14)    |
| ------------------------------------------------------------- | -------------------------------------------------------- |
| Questões e as opções e contagens dos filtros                  | Simulados (a prova de um edital)                         |
| Criar caderno por filtro, resolver cadernos, caderno de erros | Ranking semanal (os alunos de um curso)                  |
| Aprendizado: resumos, mapas, busca, marcar como revisado      | No Início: o card do curso e as datas importantes        |
| Flashcards: o baralho, o lote do dia e a sessão               | No Desempenho: a coluna "Turma" (os colegas de um curso) |
| Quiz: todos os quizzes                                        |                                                          |
| Desempenho (já era global) e o que o §3.1 já dizia global     |                                                          |

Onde uma regra dizia "um dos cursos do aluno" (o resumo na janela do gabarito, marcar um resumo como revisado, revisar um card, responder um quiz), o aluno sem curso vale para o catálogo inteiro; com um curso ou mais, continua valendo a regra de antes.

## 4. Classificação do conteúdo

### 4.1. Disciplina, assunto e subassunto

O conteúdo segue uma classificação única: **disciplina** (Língua Portuguesa, Direito Constitucional), **assunto** (como "Lei 13.675/2018 – SUSP e PNSPDS") e, quando houver, **subassunto** (como "Princípios, diretrizes e objetivos da PNSPDS"). O Desempenho mostra disciplina e assunto.

### 4.2. Disciplina do conteúdo × seção do edital

**Em parte substituída pelo §5.18** (D66): com curso, as telas mostram a seção do edital também no Desempenho; a disciplina do conteúdo continua a mesma e vale sem curso.

A disciplina de um assunto é uma só, mesmo que um edital o cobre em outra seção. O art. 5º da Constituição é de Direito Constitucional; no edital de São Gonçalo ele aparece na seção de Direito Penal. A tela do curso mostra a seção do edital, e o Desempenho mostra a disciplina.

### 4.3. Disciplina de cada assunto

A disciplina de um assunto segue o edital que o cobra primeiro (GCM de Angra dos Reis, depois GM de São Gonçalo), com duas exceções:

- **Direito Penal** e **Direito Processual Penal** são disciplinas separadas, mesmo quando um edital as junta numa seção só;
- **Legislação da Guarda** reúne a Lei 13.675/2018 (SUSP) e a Lei 13.022/2014 (Estatuto Geral das Guardas Municipais), que os editais cobram em seções diferentes.

### 4.4. Questão em vários assuntos

Uma questão pode cobrar mais de um assunto e mais de um subassunto (decisão D35 do plano): a mesma questão de Português pode cobrar interpretação de texto e crase. A questão guarda a **lista de assuntos** e a **lista de subassuntos**:

- o **primeiro assunto da lista é o principal**; o subassunto principal é o primeiro da lista que pertence ao assunto principal (pode não haver);
- todo subassunto da lista pertence a um assunto da lista, e nenhum se repete;
- as **disciplinas da questão saem dos assuntos**: a disciplina de cada assunto (§4.1), sem repetir. A questão não guarda disciplina própria **(premissa)**. Uma questão pode, assim, estar em duas disciplinas; na demonstração, as questões com mais de um assunto ficam numa disciplina só (§7.5).

O assunto principal é o que vale onde só cabe um: a trilha do cabeçalho da questão ([regras de Questões](regras-negocio-questoes.md), §4.14), o "Continuar de onde parou" do Início, a seção do edital no simulado ([regras de Simulados](regras-negocio-simulados.md), §3.1) e o assunto das "Questões que mais erra" no Desempenho. Onde cabem todos, valem todos: os filtros de Questões (a questão aparece filtrando por qualquer um dos assuntos dela) e o Desempenho por assunto (a questão conta em cada um dos assuntos, e uma vez só em cada disciplina; [regras de Desempenho](regras-negocio-desempenho.md), §4.5).

O pertencimento ao curso continua explícito (§3.2): é a lista de cursos da questão, que não muda por ela ter mais de um assunto.

## 5. Cursos do aluno

### 5.1. Escolher cursos

O aluno escolhe um ou mais cursos do catálogo. Escolher um curso não copia nada: só passa a mostrar o recorte dele.

### 5.2. Curso ativo

O aluno tem um curso ativo por vez, trocado no seletor da barra lateral (F3). O curso ativo fica salvo e volta no próximo acesso. Quando o aluno escolhe o primeiro curso, ele vira o ativo.

### 5.3. Sair de um curso

**Em parte substituída pelo §5.10** (D57): o aluno pode deixar também o último curso.

O aluno pode deixar um curso. O histórico não muda. Se ele deixa o curso ativo, o primeiro dos que restam vira o ativo. Ele não pode deixar o último curso: precisa ter ao menos um.

### 5.4. Aluno sem curso

**Substituída pelo §5.10** (D57): a escolha de cursos deixou de ser obrigatória.

Quem entra pela primeira vez, sem curso, vê a escolha de cursos antes do Início (F3).

### 5.5. Tela de escolha de cursos

A tela de escolha (`/onboarding`) mostra todos os cursos do catálogo, cada um com o tipo (concurso ou curso livre), a banca, a data da prova (ou "Sem data marcada"), o número de questões da prova e o tamanho do conteúdo disponível (questões, resumos, flashcards). Os cursos do aluno chegam marcados. O aluno marca e desmarca à vontade; o botão de confirmar só fica ativo com ao menos um curso marcado (§5.3). Ao confirmar, os cursos marcados passam a ser os do aluno, o curso ativo segue a §5.2 e §5.3, e o aluno vai para o Início.

Quem já tem curso chega a essa tela por "Adicionar curso" no seletor (§5.6) e pode voltar ao Início sem mudar nada. Quem não tem curso não sai dela, a não ser pelo botão de sair da conta. **Este parágrafo e a data da prova estão em parte substituídos pelo §5.11** (D57) **e pelo §5.15** (D59: confirmar também sem curso).

### 5.6. Seletor de curso

O seletor fica no topo da barra lateral, abaixo da marca, no lugar em que o CRM mostra a empresa. Fechado, mostra o nome curto do curso ativo. Aberto, lista os cursos do aluno na ordem em que ele entrou neles, com o ativo marcado, e termina com "Adicionar curso", que abre a tela de escolha (§5.5). Escolher outro curso troca o curso ativo (§5.2) e fecha a lista; enquanto a troca não termina, a lista fica bloqueada. Se a troca falhar, o curso anterior continua ativo e o aluno vê o aviso de erro. Com a barra recolhida, o seletor mostra só o ícone do curso, e um clique abre a barra.

### 5.7. O que muda ao trocar de curso

Trocar de curso não muda de página: a página aberta passa a mostrar o recorte do novo curso (§3.1). O que é global (desempenho, cadernos, histórico, meta do dia e sequência) não muda. O aluno vê um aviso curto com o nome do curso escolhido.

### 5.8. Menu por curso

**Em parte substituída pelo §5.12** (D57), para o aluno sem curso.

O menu da área do aluno mostra as mesmas páginas em qualquer curso, com uma exceção: **Quiz** some do menu e da busca do menu quando o curso ativo não tem nenhum quiz. Quem abre `/quiz` pelo endereço num curso sem quiz vê a página dizendo que o curso não tem quiz, com o link para o Início.

### 5.9. Busca na escolha de cursos

O catálogo tem um curso por edital, e por isso a tela de escolha (§5.5) começa por uma busca. Ela procura no nome do curso, no nome curto, na banca e no cargo, sem diferenciar maiúsculas, minúsculas e acentos; com mais de uma palavra, o curso precisa ter todas. A lista mostra 10 cursos por página, em ordem alfabética, com o total encontrado e a paginação abaixo dela. Mudar a busca volta à primeira página. Sem resultado, a tela diz que nenhum curso corresponde à busca.

Os cursos marcados ficam numa faixa "Escolhidos", acima da lista, mesmo quando a busca não os mostra: o aluno vê o que escolheu e pode desmarcar ali.

### 5.10. O curso não é obrigatório

Desde 16/12/2026 (decisão D57 do plano, pedido do aluno: "o aluno não deve ser obrigado a possuir um curso"), o aluno pode usar a plataforma sem curso, e isso substitui o §5.4 e a última frase do §5.3:

- Quem entra sem curso vai direto ao Início, como qualquer aluno; nada o manda para a escolha de cursos.
- O aluno pode deixar todos os cursos, em Minha conta ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §5.5). Sem curso, o curso ativo fica vazio, e o próximo curso escolhido vira o ativo (§5.2).
- Sem curso, o que não depende de curso funciona sobre o catálogo inteiro (§3.4), e o que depende pede para escolher um (§5.14).
- O histórico nunca muda por o aluno ter ou não ter curso (§3.1).

### 5.11. A escolha de cursos é um convite

A escolha de cursos (§5.5) continua a mesma tela, agora um convite, que o aluno abre:

- pelo Início, no convite do aluno sem curso ([regras do Início](regras-negocio-inicio.md), §2.6);
- pela barra lateral: "Escolher curso" sem curso (§5.12), "Adicionar curso" no seletor com curso (§5.6);
- por Minha conta, em "Adicionar curso" ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §5.4);
- pelo estado de escolher curso das páginas que dependem de um (§5.14).

Nela, o aluno com ou sem curso tem "Voltar ao Início", que sai sem mudar nada; o botão de sair da conta deixa a tela. O botão de confirmar pedia ao menos um curso marcado **(substituído pelo §5.15, D59)**. O título é "Escolha seus cursos" para quem não tem curso e "Seus cursos" para quem tem.

Na data da prova de cada curso de concurso, a prova adiada (§2.4) diz **"Prova adiada"**; só o concurso sem data e sem adiamento diz "Sem data marcada". Minha conta segue a mesma regra na lista dos cursos do aluno.

### 5.12. A barra lateral sem curso

Sem curso, o topo da barra lateral mostra o botão **"Escolher curso"** no lugar do seletor (§5.6), que abre a escolha de cursos; com a barra recolhida, um ícone faz o mesmo. Os itens do menu continuam todos lá: os que dependem de curso (Simulados e Ranking) abrem a página, que mostra o estado de escolher curso (§5.14), em vez de sumir. O Quiz aparece sem curso, porque o catálogo inteiro tem quiz; num curso sem quiz, ele continua sumindo do menu (§5.8). Desde a D65 (§5.17), o Quiz, o Aprendizado e os Flashcards continuam no menu sem curso e abrem a página, que mostra o estado de escolher curso.

### 5.13. Passar de nenhum curso a um curso, e de volta

Escolher o primeiro curso, ou remover o último, é uma troca de recorte como a troca de curso (§5.7): a página aberta fica, passa a mostrar o recorte novo (o do curso, ou o catálogo inteiro), e o que é global não muda. Os filtros de Questões que o recorte novo não tem saem, como na troca de curso ([regras de Questões](regras-negocio-questoes.md), §3.5), e a lista volta à primeira página. A página que dependia do curso passa a mostrar o estado de escolher curso, e o contrário.

### 5.14. O estado de escolher curso

As partes que só existem com um curso (§3.4) mostram, sem curso, o mesmo estado: um ícone, um título que diz que a parte depende de um curso, uma frase que diz por quê (os simulados são a prova de um edital; o ranking compara os alunos de um curso; a turma são os colegas de um curso; e, desde a D65, o Aprendizado, os flashcards e o quiz são o conteúdo de um curso, §5.17) e o botão **"Escolher curso"**, que abre a escolha de cursos (§5.5). Na coluna "Turma" do Desempenho, o estado é uma linha curta, acima da tabela, com o mesmo link.

### 5.15. Confirmar sem curso

Desde a decisão D59 do plano (16/12/2026), que muda a premissa Q2, o botão de confirmar da escolha de cursos (§5.5 e §5.11) **vale também com zero cursos marcados**: o aluno entra sem curso pela própria tela.

- Sem curso marcado, a linha ao lado do botão diz o que acontece: para quem não tem curso, "Nenhum curso marcado: você entra sem curso e escolhe um quando quiser"; para quem tem e desmarcou todos, "Nenhum curso marcado: ao confirmar, você sai dos seus cursos e segue sem curso". Não há janela de confirmação, porque a tela já diz o que vai acontecer e o aluno volta a escolher quando quiser; as respostas, que são globais (§3.1), ficam **(premissa)**.
- Ao confirmar com zero cursos, os cursos do aluno ficam vazios, o curso ativo fica vazio e o aluno vai ao Início, que mostra o convite do aluno sem curso ([regras do Início](regras-negocio-inicio.md), §2.6). Quem não tinha curso e confirma sem marcar nenhum vai ao Início sem mudança.
- A API é a de sempre: `PUT /me/courses` com a lista vazia devolve `activeCourseId: null` (ADR 0002, adendo de 2026-12-16).
- Minha conta continua removendo o último curso com a confirmação própria ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §5.5).

### 5.16. Escolha de cursos antes de saber os cursos do aluno

Desde 16/12/2026 (rodada 8), a escolha de cursos (§5.5) só deixa marcar, desmarcar e confirmar **depois de carregar os cursos do aluno** (`GET /me` e `GET /me/courses`). Sem isso, confirmar gravaria só o que foi marcado na tela, por cima dos cursos que o aluno já tinha.

- Enquanto carrega, a lista mostra o esqueleto e "Continuar" fica desabilitado; a linha ao lado do botão não diz nada.
- Se a carga falhar, a lista dá lugar à mensagem de erro com **"Tentar de novo"**, como nas outras telas, e "Continuar" continua desabilitado; enquanto a nova tentativa está a caminho, o botão espera por ela. "Voltar ao Início" vale sempre.
- Uma nova busca que falha depois de os cursos do aluno terem carregado não trava a tela: o que carregou continua valendo.
- Os cursos do aluno chegam marcados (§5.5) só quando a carga termina bem; a partir daí, vale o que o aluno marcar.

### 5.17. Aprendizado, Flashcards e Quiz pedem um curso

**Complementada pelo §5.19** (D68): sem curso, os atalhos para o Aprendizado e o Quiz em Cadernos e no Desempenho também somem.

Desde 16/12/2026 (decisão D65 do plano, pedido do aluno: "Pq quando eu fico sem cursos eu ainda tenho matéria na sessão de aprendizado? Não faz sentido"), que muda a D57 nessas partes, o §3.4 e as premissas Q6 e Q7:

| Funciona sem curso, sobre o catálogo inteiro                  | Existe só com um curso: pede para escolher um (§5.14)                  |
| ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Questões e as opções e contagens dos filtros                  | Simulados e Ranking, como antes                                        |
| Criar caderno por filtro, resolver cadernos, caderno de erros | **Aprendizado**: resumos, mapas, busca, marcar como revisado           |
| Desempenho (com a coluna "Turma" pedindo o curso)             | **Flashcards**: o baralho, o lote do dia e a sessão                    |
|                                                               | **Quiz**: a lista, o quiz e a rodada                                   |
|                                                               | No Início: o card do curso, as datas, os flashcards do dia e "Estudar" |
|                                                               | No gabarito: "Revisar o assunto no resumo"                             |

- **As páginas.** Sem curso, Aprendizado, Flashcards e Quiz mostram o estado de escolher curso (§5.14), cada um com o próprio motivo, em qualquer endereço delas: o assunto, o resumo, o mapa e a busca do Aprendizado, a sessão de flashcards e o quiz aberto pelo link. O menu, a busca do menu e os atalhos que levam a elas continuam levando.
- **Passar de um curso a nenhum** (§5.13) no meio de uma página dessas troca o conteúdo pelo estado de escolher curso; a rodada de quiz e a sessão de flashcards acabam, como numa troca de curso.
- **Onde a regra dizia "um dos cursos do aluno"** (o resumo na janela do gabarito, marcar um resumo, revisar um card, responder um quiz), o aluno sem curso volta a não ter nenhum: a API recusa com `CURSO_OBRIGATORIO`.
- **API:** `GET /learn`, `GET /learn/topics/:id`, `GET /learn/search`, `GET /flashcards`, `GET /flashcards/session`, `GET /quizzes` e `GET /quizzes/:id` sem `courseId` respondem **400 `CURSO_OBRIGATORIO`**, como `GET /mock-exams` e `GET /ranking`; com ele, como antes (400, 404, 422). `GET /learn/summaries/:id`, `PUT /learn/summaries/:id/review`, `POST /flashcards/:id/reviews` e `POST /quizzes/:id/answers`, que não levam o curso, respondem 400 `CURSO_OBRIGATORIO` quando o aluno não tem curso. A correção de `POST /questions/:id/answers` e de `GET /mock-exam-attempts/:id` traz `summaries: []` para o aluno sem curso ([regras de Questões](regras-negocio-questoes.md), §5.5).

### 5.18. Com curso, as telas seguem o edital

**Em parte substituída pelo §5.20** (D69): em Questões, o aluno com curso pode passar a todas as questões, e o id de uma disciplina do sistema no endereço abre essa vista em vez de sair do filtro.

Desde 16/12/2026 (decisão D66 do plano, pedido do aluno: "O curso de GCM São Gonçalo não era para ter Direitos Humanos como matéria a ser aprendida, uma vez que não faz parte do edital de verdade"), que muda o §2.2 e o §4.2 nas telas:

- **A classificação continua uma só** (§4.1 e §4.3): cada assunto tem uma disciplina do sistema, que o backoffice edita e que vale sem curso. O que muda é **como a tela agrupa** com um curso ativo.
- **Com curso, cada seção do edital é uma disciplina na tela** (§2.2): o nome, o nome curto e a ordem são os do edital, e os assuntos de cada uma são os que a seção cobra, na ordem em que o edital os lista **(premissa)**. O subassunto segue o assunto pai; o edital que lista só um subassunto cobre o assunto pai dele, com os irmãos **(premissa)**. Ex.: em São Gonçalo, a Lei 9.455/1997 (Tortura) aparece em "Legislação Extravagante"; o Estatuto Geral das Guardas e o SUSP, em "Conhecimentos Específicos"; Internet e Segurança, em "Informática". Em Angra, a Tortura aparece em "Direitos Humanos", e o SUSP em "Direito Constitucional", como os editais.
- **Sem curso**, vale a disciplina do sistema, como antes: Questões, Cadernos e Desempenho (que funcionam sem curso; Aprendizado, Flashcards e Quiz pedem um, §5.17).
- **Conteúdo do curso fora do edital.** Um item que lista o curso (§3.2) e cujo assunto nenhuma seção cobre aparece na disciplina do sistema, depois das do edital **(premissa)**. A amostra não tem esse caso.
- **Onde vale:** Aprendizado (lista, assunto aberto, mapa e busca), Flashcards (baralho e sessão), Quiz (lista, seletor de disciplina e quiz aberto), Questões (opção e contagens do filtro "Disciplina", a ordem dos assuntos e a trilha do cabeçalho), Desempenho (tabela, gráfico por disciplina, posição na turma, atalhos, "Questões que mais erra" e histórico de quizzes), caderno de erros (as mais erradas), Início (o tamanho do curso e a próxima ação) e a janela do resumo no gabarito. O Simulado já seguia o edital ([regras de Simulados](regras-negocio-simulados.md), §6.1) e não muda.
- **Desempenho: "Fora do edital".** Com curso, o que o aluno respondeu e o edital do curso ativo não cobre (uma questão de um caderno de outro curso, por exemplo) conta nos totais e aparece num grupo próprio, **"Fora do edital"**, no fim, com as disciplinas do sistema dentro ([regras de Desempenho](regras-negocio-desempenho.md), §4.18). O histórico continua global (§3.1): trocar de curso só reagrupa.
- **O id da disciplina** na tela, no endereço e na API é, com curso, o **id da seção do edital**; sem curso, o da disciplina do sistema. Um id que não é do recorte atual (um link de antes da D66, ou de outro curso) é tratado como uma disciplina que o recorte não tem: sai do filtro de Questões (§3.5 de lá), não abre nada nas listas que se abrem e dá lugar a "Todos" no Quiz. Trocar de curso, por isso, tira a disciplina escolhida no filtro de Questões, e os assuntos escolhidos ficam **(premissa)**.
- **API.** As rotas que já levavam o curso respondem com as disciplinas do edital nos campos de sempre (`disciplines[].id` e `name`, `disciplineId`, `disciplineName`, `discipline` da trilha): `GET /learn`, `GET /learn/topics/:id`, `GET /learn/search` (a ordem), `GET /flashcards`, `GET /flashcards/session`, `GET /quizzes`, `GET /quizzes/:id`, `GET /questions`, `GET /questions/filters`, `GET /notebooks/:id/errors`, `GET /me/home` e `GET /me/performance/subjects`, que ganha o campo `outOfSyllabus`. Passam a aceitar o `courseId` opcional, só para os nomes: `GET /questions?notebookId=`, `GET /learn/summaries/:id` e `GET /me/performance`. O formato de cada resposta está no adendo D66 do [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md). A conta (assunto → disciplina do edital) está em `shared/lib/course-syllabus.lib.ts`, a especificação do backend.

### 5.19. Sem curso, os atalhos para o Aprendizado e o Quiz somem

Desde 16/12/2026 (decisão D68 do plano, que muda a premissa U1), o que o §5.17 fez no Início vale também em Cadernos e no Desempenho: sem curso, **não aparecem** o "Estudar assunto" das mais erradas do caderno de erros ([regras de Cadernos](regras-negocio-cadernos.md), §5.13) e da tabela por disciplina e assunto ([regras de Desempenho](regras-negocio-desempenho.md), §4.20), nem o link "Ver quizzes" do histórico de quizzes vazio (o mesmo §4.20). O servidor manda a ausência, no formato que cada resposta já tinha (`learn: null` no caderno de erros, `hasLearn: false` no Desempenho, como no Início) e um campo novo para o quiz (`hasQuizzes: false` em `GET /me/performance`), e a tela só mostra o que vem. Com curso, nada muda.

### 5.20. Questões: "Meu curso" ou "Todas as questões"

Desde 16/12/2026 (decisão D69 do plano, que muda a premissa V3): o curso recorta o que a página de Questões **mostra primeiro**, mas não o que o aluno pode resolver. Com curso, a página tem a chave "Meu curso / Todas as questões" ([regras de Questões](regras-negocio-questoes.md), §2.4 e §3.16):

- **"Meu curso"**, o padrão, é o recorte do §3.1, com as disciplinas do edital (§5.18).
- **"Todas as questões"** é o catálogo inteiro, como sem curso (§3.4), com as disciplinas do sistema nos filtros. A trilha da questão usa a vista do curso ativo: a seção do edital quando o edital cobre o assunto, a disciplina do sistema quando não cobre ([regras de Questões](regras-negocio-questoes.md), §4.18).
- **O id da disciplina no endereço** (§5.18) ganha um caso: com curso, o id de uma disciplina do sistema abre "Todas as questões" com o filtro. O id de seção do curso fica em "Meu curso"; o resto sai, como antes.
- **O histórico continua global** (§3.1): a resposta dada em "Todas" conta no Desempenho (no grupo "Fora do edital" quando o edital do curso ativo não cobre o assunto), na meta e na sequência; o ranking de cada curso conta só as questões do curso, como sempre.
- Sem curso, nada muda: só existe o catálogo inteiro, e a chave não aparece.

## 6. Questão

### 6.1. Código público

Cada questão tem um código público sequencial, mostrado como `#100001`. O código não muda quando a questão é editada e não volta a ser usado.

### 6.2. Origem

A questão vem de uma **prova anterior** (com banca, ano, órgão e cargo) ou é **inédita**, escrita pela equipe no estilo da banca do curso. A inédita mostra a marca "Inédita" no lugar da prova.

### 6.3. Dificuldade e formato

A dificuldade é fácil, média ou difícil. A questão tem 4 ou 5 alternativas, uma correta, um comentário, o artigo que a resolve e os trechos da lei.

## 7. Dados da demonstração

### 7.1. Cursos

A demonstração traz três cursos:

- **GCM de Angra dos Reis** (IDIB);
- **GM de São Gonçalo** (Selecon), com a prova sem data;
- **Raciocínio Lógico e Informática**, um curso livre sem quiz, que mostra o menu sem Quiz.

Os dois primeiros compartilham várias disciplinas. O aluno demo está matriculado nos dois concursos, com Angra ativo.

### 7.2. Amostra do conteúdo

A amostra vem do simulador antigo:

- cerca de 300 questões, equilibradas por disciplina e dificuldade, com questões de provas anteriores e questões que estão nos dois concursos;
- 30 resumos e os mapas dos assuntos deles;
- 4 quizzes, ao menos um em dois cursos;
- cerca de 150 flashcards.

Os ids são novos. O conteúdo é o do simulador, sem mudança de texto.

### 7.3. Histórico fictício

O aluno demo já chega com quatro semanas de respostas, com taxa de acerto diferente por disciplina e erros na semana anterior, que alimentam o caderno de erros semanal. Ele também tem dois simulados feitos, quizzes respondidos e resumos revisados. Trinta alunos fictícios dão volume ao ranking, à estatística das questões e aos comentários. As datas acompanham o dia da demonstração.

### 7.4. O que a demonstração guarda

O que o aluno faz na demonstração (respostas, cadernos, comentários, cursos escolhidos e curso ativo) fica guardado no navegador e sobrevive ao recarregar a página. Em Minha conta, o botão "Restaurar dados da demonstração" apaga o que foi feito e volta ao estado inicial. Os dados de uma versão antiga do protótipo são descartados.

### 7.5. Questões com mais de um assunto

A amostra marca quatro questões reais de Língua Portuguesa com um segundo assunto, escolhidas pelo que a própria questão cobra (o comentário dela trata dos dois). A lista fica no gerador da amostra, e rodar o gerador de novo dá o mesmo resultado:

| Questão                                                | Assunto principal › subassunto                                    | Segundo assunto › subassunto                   |
| ------------------------------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------- |
| "à medida que" no lugar de "conforme" (`#100032`)      | Crase e pronomes átonos › Crase obrigatória                       | Leitura › Compreensão e interpretação          |
| "Dadas as condições do mar" (`#100013`)                | Concordância › Concordância nominal                               | Leitura › Compreensão e interpretação          |
| "mandou-os entrar na viatura" (`#100017`)              | Concordância › Concordância verbal                                | Crase e pronomes átonos › Colocação pronominal |
| A concordância com o pronome de tratamento (`#100039`) | Manual de Redação › Pronomes de tratamento, signatário e vocativo | Concordância › Concordância verbal             |

### 7.6. Dados dos concursos na demonstração

Os dados do §2.4 da amostra vêm dos editais que estão no simulador antigo, e a prova adiada de São Gonçalo vem do aviso do aluno de 09/12/2026 (registro do plano). Nenhum valor é inventado: o que os editais não trazem (a data da autorização) fica vazio.

| Dado             | GCM de Angra dos Reis                      | GM de São Gonçalo                                     |
| ---------------- | ------------------------------------------ | ----------------------------------------------------- |
| Órgão            | Prefeitura Municipal de Angra dos Reis     | Prefeitura Municipal de São Gonçalo                   |
| Vagas            | 200 + 250 em cadastro de reserva (Anexo I) | 100 + 500 em cadastro de reserva (Anexo I e item 6.1) |
| Salário inicial  | R$ 3.872,27 (Anexo I)                      | R$ 3.172,96 (Anexo I)                                 |
| Autorização      | vazia                                      | vazia                                                 |
| Edital publicado | 18/11/2026 (Anexo V)                       | 23/09/2026 (Anexo II)                                 |
| Inscrições       | 18/11/2026 a 21/12/2026 (Anexo V)          | 28/09/2026 a 18/11/2026 (Anexo II)                    |
| Prova            | 24/01/2027 (Anexo V)                       | adiada, sem nova data                                 |

O curso livre "Raciocínio Lógico e Informática" não tem nenhum desses dados. O gerador da amostra (`scripts/mock-seed/build-mock-seed.mjs`) guarda a tabela com a fonte de cada valor.

## 8. Referências

- [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md).
- [Regras de acesso e contas](regras-negocio-acesso-e-contas.md), §4 (contas demo).
