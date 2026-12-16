# Produto — Regras de Negócio: Quiz

Decisões de arquitetura: [ADR 0005](../arquitetura/adr/0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md) e [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), com os adendos.

## 1. Objetivo

Definir o Quiz (`/quiz`): os quizzes do curso ativo, os dois tipos do simulador antigo (classificar e escolher), a rodada com correção a cada item, o resultado e o histórico global de cada item. O comportamento de referência é a aba Quiz do simulador antigo (`old-project`, `quiz.js`).

## 2. Os quizzes do curso

### 2.1. Do curso ativo

Aparecem os quizzes que listam o curso ativo. Um quiz pode estar em vários cursos ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1). Trocar de curso troca a lista.

### 2.2. Por disciplina

Complementada por §2.4 (D34): o aluno escolhe a disciplina, ou "Todos". **Em parte substituída pelo §2.8** (D66): as disciplinas e a ordem são as do edital do curso ativo.

A lista agrupa os quizzes por disciplina, na ordem da classificação. Cada quiz mostra o nome, a pergunta que ele faz ("Princípio, diretriz ou objetivo?"), o tema, o número de itens e quantos o aluno domina (§6.2).

### 2.3. Curso sem quiz

O menu esconde o Quiz num curso sem quiz ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.8). Quem abre `/quiz` pelo endereço vê que o curso não tem quiz, com o link para o Início. Quem abre um quiz que não está no curso ativo (link antigo, troca de curso) vê que o quiz não está no curso, com o link para a lista.

### 2.4. Escolher a disciplina

Desde a D34, acima da lista, o aluno escolhe a disciplina, como no seletor de matéria do simulador antigo (`quiz.js`): um botão "Todos" e um por disciplina, cada um com o número de quizzes dela ("Português 2"). Só aparecem as disciplinas do curso ativo que têm quiz, na ordem da classificação.

- "Todos" mostra todos os quizzes do curso, agrupados por disciplina (§2.2); é o padrão ao abrir a página. **Em parte substituído pelo §2.5** (D49): a página abre na última disciplina escolhida.
- Uma disciplina mostra só os quizzes dela.
- A escolha fica no endereço (`?disciplineId=`): um link ou recarregar abre a mesma disciplina. Uma disciplina que não tem quiz no curso ativo (link antigo, troca de curso) dá lugar a "Todos".
- O seletor funciona pelo teclado, como um grupo de opções, e diz qual está escolhida.

### 2.5. A página lembra a disciplina

Desde a decisão D49 do plano (16/12/2026), que muda a premissa L2:

- A página **lembra a última escolha** do seletor (§2.4), **por curso**: ao voltar ao Quiz sem disciplina no endereço, ela abre na disciplina escolhida da última vez naquele curso. Escolher "Todos" também é lembrado. Quem nunca escolheu vê "Todos".
- A lembrança fica **no navegador**, separada por conta e por curso: outro aparelho ou outro navegador abre em "Todos", e duas contas no mesmo navegador não dividem a escolha. Não é dado do servidor nem dado pessoal: guarda só o id da disciplina.
- Se a disciplina lembrada não tem mais quiz no curso, a página abre em "Todos" e esquece a escolha.
- **O endereço manda:** um link ou recarregar com `?disciplineId=` abre aquela disciplina, como no §2.4, e não muda a lembrança; só a escolha no seletor muda o que fica lembrado.
- Uma disciplina do endereço que não tem quiz no curso ativo (link antigo, troca de curso) sai do endereço e dá lugar à lembrança daquele curso e, sem ela, a "Todos". Assim, trocar de curso abre a disciplina lembrada no outro curso.

### 2.6. Sem curso

**Substituída pelo §2.7** (D65): sem curso, o Quiz pede um curso.

Desde a D57 (16/12/2026), sem curso ativo, o Quiz mostra **todos os quizzes do catálogo** (os que estão em algum curso), com o mesmo seletor de disciplina (§2.4) sobre eles ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). O cabeçalho diz "Todos os cursos". O menu mostra o Quiz ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.12); se o catálogo não tiver nenhum quiz, a página diz que ainda não há quiz, como o §2.3. Um quiz aberto sem curso é qualquer quiz do catálogo, e responder vale para ele.

A lembrança da disciplina (§2.5) do aluno sem curso fica numa chave própria, "sem curso", separada da de cada curso **(premissa)**: escolher um curso abre a disciplina lembrada naquele curso, e voltar a ficar sem curso abre a lembrada sem curso.

### 2.7. Sem curso, o Quiz pede um curso

Desde a decisão D65 do plano (16/12/2026), que substitui o §2.6, os quizzes são os de um curso: sem curso ativo, a lista e o quiz aberto pelo link mostram o estado de escolher curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.14 e §5.17), com o título "O quiz é de um curso", o motivo (os quizzes seguem as disciplinas de um curso) e "Escolher curso". O menu continua mostrando o Quiz sem curso, e a página mostra o estado ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.12). Remover o último curso no meio de uma rodada a encerra sem resultado, como a troca de curso (§5.5). A lembrança da disciplina (§2.5) continua por curso; a de "sem curso" deixa de ser usada.

- **API:** sem `courseId`, `GET /quizzes` e `GET /quizzes/:id` respondem 400 `CURSO_OBRIGATORIO`; `POST /quizzes/:id/answers`, para o aluno sem curso, também.

### 2.8. As disciplinas do edital

Desde a decisão D66 do plano (16/12/2026), que muda o §2.2 e o §2.4, a disciplina de cada quiz é a **seção do edital do curso ativo** que cobra o assunto principal do quiz (o primeiro dos assuntos dele; [cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18). A lista agrupa e o seletor oferece as disciplinas do edital, com o nome e na ordem do edital. O quiz aberto diz a disciplina do edital. Ex.: o quiz da Lei 13.675/2018 (SUSP) fica em "Direito Constitucional" em Angra e em "Conhecimentos Específicos" em São Gonçalo.

- **O endereço** (`?disciplineId=`) passa a levar o id da disciplina do edital. Um id de antes da D66, ou de outro curso, não tem quiz no curso ativo e segue o §2.4: sai do endereço e dá lugar à lembrança e, sem ela, a "Todos".
- **A lembrança** (§2.5) continua por conta e por curso, na mesma chave do navegador, e guarda o id da disciplina do edital. Uma lembrança de antes da D66 guarda o id da disciplina do sistema, que não tem quiz no curso: a página abre em "Todos" e a esquece, como o §2.5 já manda; a próxima escolha é lembrada no formato novo.

## 3. Os dois tipos

### 3.1. Classificar

O aluno lê um texto (o inciso de uma lei) e diz em que lista ele está: por exemplo, se é princípio, diretriz ou objetivo. As listas são as mesmas em todos os itens do quiz, sempre na mesma ordem, cada uma com uma tecla (§5.4).

### 3.2. Escolher

O aluno lê um caso curto e escolhe a resposta entre as opções do item. Os itens se dividem em grupos (como "Espécie do ato"). No quiz de **ordem fixa**, as opções aparecem sempre na ordem do item; no outro, a ordem é sorteada a cada vez.

## 4. Antes de começar

### 4.1. Apresentação

A página do quiz mostra o tema, a pergunta, a descrição e os números do aluno nesse quiz: itens vistos, dominados (§6.2), erros pendentes (itens cuja última resposta foi errada) e respostas dadas.

### 4.2. O roteiro

"Ver o passo a passo para decidir" (classificar) ou "Ver o que a banca mais troca" (escolher) abre o roteiro do quiz: os passos, cada um com a regra.

### 4.3. Domínio por lista ou grupo

Uma tabela mostra, por lista (classificar) ou por grupo (escolher), quantos itens há e quantos o aluno domina. No quiz de escolher, clicar no grupo começa uma rodada só com ele.

### 4.4. Começar

- **"Todos os N itens"** começa uma rodada com todos os itens.
- **"Só os que errei (N)"** começa uma rodada com os erros pendentes; sem erro pendente, fica desabilitado.

A ordem dos itens é sorteada a cada rodada.

## 5. A rodada

### 5.1. O item

A rodada mostra um item por vez, com a posição e os acertos da rodada ("Item 4 de 65 · 3 acertos") e uma barra de progresso. Classificar mostra a pergunta do quiz e o texto; escolher mostra o grupo, o caso e a pergunta.

### 5.2. Responder

**Em parte substituída por §5.6** (D64): o clique não responde mais, marca; a resposta sai no "Responder". A correção descrita abaixo continua valendo e aparece na confirmação. Até ali:

Clicar numa lista ou numa opção responde na hora: não há marcar antes. A resposta é gravada no histórico (§6.1), e a correção aparece:

- a lista ou opção certa fica verde e, se o aluno errou, a dele fica vermelha;
- "Certo!" ou "Errado: você marcou …", e a resposta certa com o artigo;
- **classificar:** a dica do item e, quando houver, "Compare com:" os itens parecidos de outras listas (os gêmeos), com a lista e o artigo de cada um;
- **escolher:** o trecho da lei, a explicação da doutrina (com o selo "Doutrina"), a dica e "Por que não é cada uma das outras", com a opção que o aluno marcou destacada.

A correção também diz quantas vezes o aluno já respondeu o item e quantas acertou, contando esta.

### 5.3. Seguir e encerrar

"Próximo" passa ao item seguinte; no último, vira "Ver resultado". "Encerrar" sai da rodada: com alguma resposta, mostra o resultado do que foi respondido; sem nenhuma, volta à apresentação. Enquanto uma resposta está a caminho, "Encerrar" espera por ela, para o resultado contá-la.

### 5.4. Atalhos de teclado

**Substituída por §5.7** (D64). Até ali:

Classificar: a letra de cada lista (como `P`, `D` e `O`) ou `1` a `n`. Escolher: `A` a `E` ou `1` a `5`. Depois da correção, `Enter` passa ao próximo. Como em Questões, os atalhos não valem num campo de texto nem com uma janela aberta ([regras de Questões](regras-negocio-questoes.md), §4.6).

### 5.5. Sair da página

A rodada vive na página: sair, recarregar ou trocar de curso encerra a rodada sem resultado. As respostas já dadas ficam no histórico.

### 5.6. Marcar, cortar e confirmar

Desde a decisão D64 do plano (16/12/2026), o item se responde como uma questão ([regras de Questões](regras-negocio-questoes.md), §4.3 a §4.5), nos dois tipos (§3):

- **Marcar:** clicar numa lista (classificar) ou numa opção (escolher) a marca; clicar de novo desmarca; marcar outra troca a marcada. Marcar não corrige e não vai ao servidor.
- **Cortar:** a tesoura ao lado de cada resposta a corta (riscada e esmaecida); cortar de novo desfaz. Cortar a marcada a desmarca, e uma resposta cortada não se marca. Antes de confirmar, o aluno marca, troca, corta e descorta quantas vezes quiser.
- **Confirmar:** "Responder" só fica ativo com uma resposta marcada; ao lado, enquanto nada está marcado, a página diz para marcar uma. Ao confirmar, a resposta vai ao servidor (§6.1) e a correção do §5.2 aparece. Enquanto a resposta está a caminho, nada muda no item. Se a gravação falhar (§8), a marcação e os cortes continuam, para confirmar de novo.
- **Cortes por item:** no classificar, as listas são as mesmas em todos os itens, mas o corte vale só para o item na tela: o item seguinte começa sem marcação e sem corte. O corte não é guardado nem vai ao servidor **(premissa)**.
- **Encerrar** (§5.3) conta só os itens confirmados: um item marcado e não confirmado não entra no resultado nem no histórico.
- **A aparência** é a das alternativas de Questões, com os mesmos efeitos ([regras de Questões](regras-negocio-questoes.md), §4.16): marcar enche a bolinha e põe o ícone; cortar risca e esmaece; na correção, a certa fica verde, com o visto e um pulso, a marcada errada fica vermelha, com o X e um tremor, e as outras esmaecem; um corte continua riscado. Com menos movimento, o estado só troca. Para o leitor de tela, cada botão diz a tecla, o texto e o estado (marcada, cortada, certa ou "marcada, errada").
- **A tecla na bolinha:** no classificar, a letra da lista (como `P`, `D` e `O`); no escolher, `A` a `E`, na ordem em que as opções aparecem. Uma lista por linha, como as alternativas de Questões, também no classificar.

### 5.7. Atalhos de teclado

Desde a D64, os atalhos seguem os de Questões ([regras de Questões](regras-negocio-questoes.md), §4.6), no item na tela:

| Tecla                                                       | O que faz                                                         |
| ----------------------------------------------------------- | ----------------------------------------------------------------- |
| Classificar: a letra de cada lista (como `P`), ou `1` a `n` | Marca a lista (de novo, desmarca)                                 |
| Escolher: `A` a `E`, ou `1` a `5`                           | Marca a opção (de novo, desmarca)                                 |
| `Shift` + a mesma tecla                                     | Corta, ou desfaz o corte                                          |
| `Enter`                                                     | Confirma a marcada; com a correção na tela, passa ao próximo item |

- Os números continuam valendo nos dois tipos, como antes da D64. As setas não fazem nada no quiz: a rodada não volta a um item, e "Próximo" é o `Enter` **(premissa)**.
- As exceções de Questões continuam: os atalhos não valem num campo de texto nem com uma janela aberta; num botão em foco, o `Enter` é do botão, menos na resposta recém-clicada, em que o `Enter` confirma. Com a correção na tela, o foco vai para "Próximo".
- A apresentação (§4.1) diz as teclas do tipo do quiz.

### 5.8. As cores da correção

Desde 16/12/2026 (rodada 8), o quadro da correção (§5.2) usa os mesmos verde e vermelho das alternativas corrigidas e dos gráficos, os tons validados para daltonismo nos dois temas ([regras de Desempenho](regras-negocio-desempenho.md), §4.13; D52): a borda e um fundo leve no tom do veredito, "Certo!" ou "Errado" com o visto ou o X ao lado, e a opção que o aluno marcou, em "Por que não é cada uma das outras", com o fundo leve do vermelho. O texto passa de 4,5:1 nos dois temas. A cor nunca é a única pista: o veredito está escrito e tem ícone. A tabela de confusão do resultado (§7) usa os mesmos tons.

## 6. Histórico

### 6.1. Global, por item

Cada resposta a um item é gravada com a resposta, se acertou e quando. O histórico é global: um quiz que está em dois cursos mostra o mesmo desempenho nos dois ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

### 6.2. Domínio

O aluno **domina** um item quando a última resposta a ele foi certa, e tem um **erro pendente** quando a última foi errada. Item nunca respondido não conta em nenhum dos dois.

## 7. Resultado

O resultado da rodada mostra:

- os acertos sobre os itens respondidos, com a porcentagem;
- o domínio geral do quiz (§6.2), já com a rodada;
- **classificar:** "Onde você confundiu", uma tabela com cada lista certa nas linhas, a taxa de acerto e quantas vezes o aluno marcou cada lista;
- **escolher:** a taxa de acerto de cada grupo da rodada;
- os itens que o aluno errou, com a resposta certa, a marcada e a dica;
- "Refazer os erros (N)", uma rodada nova só com eles, e "Voltar ao quiz". Sem erro, a página diz que não houve erro.

## 8. Carregamento e erro

Enquanto a lista ou o quiz carregam, a página mostra o contorno do conteúdo. Se a carga falhar, a página mostra o erro e "Tentar de novo". Se a gravação de uma resposta falhar, o aviso aparece e o item continua sem resposta, para o aluno tentar de novo.

## 9. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §5.8.
- [Regras de Questões](regras-negocio-questoes.md), §4.3 a §4.6 e §4.16.
- `old-project/entregas/simulador/js/quiz.js` e os arquivos `quiz-*.js`.
- `plano/PRODUTO.md`, seções 3 e 4.
