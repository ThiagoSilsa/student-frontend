# Produto — Regras de Negócio: Aprendizado

Decisões de arquitetura: [ADR 0005](../arquitetura/adr/0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md) e [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), com os adendos.

## 1. Objetivo

Definir o Aprendizado (`/learn`): os resumos e os mapas mentais dos assuntos do curso ativo, a leitura de um resumo com o texto da lei, o "marcar como revisado", o "treinar este assunto" e a busca. O comportamento de referência é a aba Resumo do simulador antigo (`old-project`, `resumo.js`).

## 2. O que aparece

### 2.1. Do curso ativo

Aparecem os resumos e os mapas que listam o curso ativo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1 e §3.2). Trocar de curso troca o que aparece; o que o aluno marcou como revisado não muda (§5).

### 2.2. Disciplinas e assuntos

Complementada por §2.5 (D33): as disciplinas começam fechadas, e os assuntos aparecem ao abrir cada uma. **Em parte substituída pelo §2.8** (D66): as disciplinas e a ordem são as do edital do curso ativo.

A página lista as disciplinas do curso, na ordem da classificação, e em cada uma os assuntos que têm resumo ou mapa, na ordem da classificação. Cada assunto mostra quantos resumos tem e quantos o aluno já revisou ("2 de 3 revisados"), com uma barra de progresso.

### 2.3. Assunto aberto

Um assunto fica aberto por vez. Ao entrar na página sem assunto escolhido, abre o primeiro da lista. O assunto mostra o nome, a disciplina e o botão do mapa mental, quando há mapa. O assunto aberto fica no endereço: um link abre o mesmo assunto. Um assunto que não é do curso ativo (link antigo, troca de curso) dá lugar ao primeiro assunto do curso.

### 2.4. Curso sem resumo

Curso sem resumo nem mapa diz que o curso ainda não tem material de Aprendizado.

### 2.5. Disciplinas fechadas

Desde a D33, a lista mostra as disciplinas **fechadas**. Cada disciplina mostra o nome, quantos assuntos tem e quantos resumos o aluno já revisou nela ("5 de 12 revisados"); clicar (ou `Enter` e espaço, no teclado) abre e mostra os assuntos, como no §2.2, e clicar de novo fecha. Várias disciplinas podem ficar abertas ao mesmo tempo.

- Quando o endereço já traz um assunto (o link de Questões, do Início, de um resultado da busca ou do mapa), a disciplina dele abre sozinha, e as outras ficam fechadas.
- Sem assunto no endereço, todas começam fechadas, e o assunto aberto ao lado é o primeiro do curso (§2.3) **(premissa)**.
- As disciplinas abertas ficam no endereço: recarregar ou voltar mantém as mesmas abertas. Escolher um assunto não fecha a disciplina dele.
- Na tela estreita, a lista continua dentro do botão "Assuntos", com as disciplinas fechadas do mesmo jeito.

### 2.6. Sem curso

**Substituída pelo §2.7** (D65): sem curso, o Aprendizado pede um curso.

Desde a D57 (16/12/2026), sem curso ativo, o Aprendizado mostra os resumos e os mapas de **todo o catálogo**, com as mesmas disciplinas fechadas (§2.5), o mesmo assunto aberto (§2.3) e a mesma busca (§7) sobre todo o catálogo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). O cabeçalho diz "Todos os cursos". "Treinar este assunto" (§4) conta as questões do catálogo inteiro e abre Questões sem curso. "Marcar como revisado" (§5) vale para qualquer resumo do catálogo. A janela do gabarito (§3.6) abre o resumo de qualquer curso.

### 2.7. Sem curso, o Aprendizado pede um curso

Desde a decisão D65 do plano (16/12/2026), que substitui o §2.6, o Aprendizado é o conteúdo de um curso: sem curso ativo, a página mostra o estado de escolher curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.14 e §5.17), com o título "O Aprendizado é de um curso", o motivo (os resumos e os mapas seguem o edital de um curso) e "Escolher curso". Vale em qualquer endereço do Aprendizado (assunto, resumo, mapa, busca). O cabeçalho fica sem o nome do curso, como em Simulados.

- A janela do gabarito (§3.6) não aparece sem curso ([regras de Questões](regras-negocio-questoes.md), §5.5), e "Marcar como revisado" (§5) só existe na página, com curso.
- **API:** sem `courseId`, `GET /learn`, `GET /learn/topics/:id` e `GET /learn/search` respondem 400 `CURSO_OBRIGATORIO`; para o aluno sem curso, `GET /learn/summaries/:id` e `PUT /learn/summaries/:id/review` também.

### 2.8. As disciplinas do edital

Desde a decisão D66 do plano (16/12/2026), que muda o §2.2, as disciplinas da lista são as **seções do edital do curso ativo** ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.18): o nome e a ordem do edital, e em cada uma os assuntos que a seção cobra e que têm resumo ou mapa, na ordem do edital. Em São Gonçalo, a Lei de Tortura fica em "Legislação Extravagante", e não há "Direitos Humanos"; em Angra, ela fica em "Direitos Humanos".

- O assunto aberto (§2.3) diz a disciplina do edital, e a busca (§7) mostra os resumos na ordem da lista: a das disciplinas do edital e, em cada uma, a dos assuntos.
- As disciplinas abertas no endereço (§2.5, `?open=`) são as do edital; uma disciplina de antes da D66 ou de outro curso não abre nada, e o resto da página segue igual.
- Trocar de curso troca as disciplinas junto com o material (§2.1).

## 3. O resumo

### 3.1. Na lista do assunto

Os resumos do assunto aparecem na ordem do assunto, fechados, cada um com o número, o título, os artigos que cobre, o número de pontos e o selo "Revisado" quando for o caso. Clicar abre ou fecha. "Abrir todos" e "Fechar todos" valem para o assunto inteiro.

### 3.2. O que o resumo tem

Aberto, o resumo mostra, nesta ordem:

- a **ideia** do assunto, em destaque;
- as **seções**, cada uma com o título e uma lista de pontos ou uma tabela;
- as **pegadinhas da banca**, quando houver;
- o **"Para lembrar"**, a frase de memorização, quando houver;
- as ações: "Treinar este assunto" (§4) e "Marcar como revisado" (§5).

O texto do resumo usa negrito como o conteúdo original.

### 3.3. O artigo abre o trecho

Cada ponto (e cada linha de tabela) termina com o artigo que o sustenta. Clicar no artigo abre, logo abaixo, o trecho da lei; clicar de novo fecha. Ponto sem trecho não tem o que abrir e mostra o artigo sem botão.

### 3.4. Doutrina

O ponto que é posição da doutrina, e não texto de lei, leva o selo "Doutrina". Ao abrir o artigo, o aviso diz que o ponto vem da doutrina, sem texto de lei.

### 3.5. Na prática

Alguns pontos e seções trazem uma história curta que mostra a regra na prática. Ela fica fechada, com o rótulo "Na prática", e abre com um clique. A página avisa que essas histórias são exemplos inventados para entender: o que cai na prova é o texto da lei. O botão "Abrir todos os exemplos" abre ou fecha todas as histórias do assunto aberto.

### 3.6. O mesmo resumo fora do Aprendizado

O gabarito das questões abre o resumo do assunto numa janela ([regras de Questões](regras-negocio-questoes.md), §5.4; decisão D44 do plano). A janela mostra o mesmo resumo desta seção (§3.2 a §3.5), com o mesmo desenho, sem a sanfona e sem as ações: "Treinar este assunto" e "Marcar como revisado" só existem aqui. As histórias "Na prática" começam fechadas. O resumo aberto pela janela não conta como revisado.

## 4. Treinar este assunto

"Treinar este assunto" abre Questões filtrada pelo assunto do resumo e, quando o resumo corresponde a um subassunto das questões, também pelo subassunto ([regras de Questões](regras-negocio-questoes.md), §3). O botão mostra quantas questões do curso entram ("Treinar este assunto (5)"): as que têm o assunto (ou o subassunto) entre os seus, também quando não é o principal ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4), que são as mesmas que a lista de Questões traz com esse filtro. Sem nenhuma questão no curso, o botão fica desabilitado e diz que ainda não há questões do assunto.

## 5. Marcar como revisado

### 5.1. Global

"Marcar como revisado" grava que o aluno revisou o resumo, com a data. A marcação é global: vale em qualquer curso que mostre o resumo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

### 5.2. Desfazer

Num resumo revisado, o botão diz "Revisado em 12/12/2026" e, clicado, desfaz a marcação. Marcar de novo grava a data nova. Vale a última ação do aluno em cada resumo.

### 5.3. Onde aparece

O selo "Revisado" aparece no título do resumo (§3.1), e o assunto conta os revisados (§2.2). A contagem muda na hora.

## 6. Mapa mental

### 6.1. O mapa do assunto

O mapa mental resume o assunto num centro (o nome e o subtítulo) e em ramos numerados. Cada ramo tem pontos, que podem ter pontos filhos. "Ver o mapa mental" troca os resumos pelo mapa; "Voltar aos resumos" desfaz. O modo também fica no endereço.

### 6.2. Os pontos

Como no resumo, o ponto com artigo abre o trecho da lei (§3.3), e o ponto de doutrina leva o selo (§3.4). O ponto que vem de uma pegadinha leva o selo "Pegadinha". O ramo com frase de memorização a mostra no pé, como "Para lembrar".

### 6.3. Abrir o assunto

O ramo que corresponde a um resumo do curso termina com "Abrir o resumo", que volta aos resumos com aquele aberto e à vista. O ramo cujo resumo não está no curso não tem o link.

## 7. Busca

### 7.1. Onde procura

A busca procura nos resumos do curso ativo: no texto dos pontos, nas linhas das tabelas, no título da seção, no artigo e nas histórias "Na prática". Ela ignora acentos e maiúsculas e começa com 2 letras.

### 7.2. Resultado

Enquanto há busca, a lista de assuntos dá lugar ao resultado: quantos pontos foram encontrados e, por resumo, o assunto, o título e os pontos, com o termo realçado. Cada grupo tem "Abrir o resumo", que limpa a busca e abre o resumo. Sem resultado, a página diz que nada foi encontrado e sugere outra palavra. O resultado mostra até 60 pontos e diz quando há mais.

### 7.3. No endereço

O termo buscado fica no endereço. Apagar o termo volta ao assunto aberto.

## 8. Carregamento e erro

Enquanto a lista ou o assunto carregam, a página mostra o contorno do conteúdo. Se a carga falhar, a página mostra o erro e "Tentar de novo". Se a marcação de revisado falhar, o aviso aparece e o botão volta ao estado anterior.

## 9. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1, §3.2 e §4.
- [Regras de Questões](regras-negocio-questoes.md), §3.
- `old-project/entregas/simulador/js/resumo.js`, `resumos.js` e `mapas.js`.
- `plano/PRODUTO.md`, seções 3 e 4.
