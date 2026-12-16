# Produto — Regras de Negócio: Simulados

Decisões de arquitetura: [ADR 0004](../arquitetura/adr/0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md) e [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), com os adendos.

## 1. Objetivo

Definir os simulados (`/mock-exams`): a lista do curso, as regras que o aluno vê antes de começar, a prova com cronômetro, a entrega, o resultado com a nota e o corte como no edital, a revisão e o histórico de tentativas. O comportamento de referência é o simulado da prova do simulador antigo (`old-project`, `sessao.js`).

## 2. Os simulados do curso

### 2.1. Do curso ativo

Os simulados são do curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1): cada um tem as questões, na ordem da prova, e a duração. A equipe os monta no backoffice (F9). Trocar de curso troca a lista.

### 2.2. A lista

Cada simulado mostra o nome, o número de questões, a duração, quantas alternativas as questões têm, quantas vezes o aluno já fez e a nota da última vez. Simulado em andamento mostra quando o tempo acaba e o botão "Continuar". Curso sem simulado diz que o curso ainda não tem simulado.

### 2.3. Sem curso

O simulado é a prova de um edital (§2.1), e não existe sem curso (D57; [cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.4). Sem curso ativo, a página Simulados mostra o estado de escolher curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.14): "Os simulados são de um curso", com o motivo e o botão "Escolher curso". O item do menu continua lá. As tentativas feitas continuam no histórico das questões e no Desempenho (§5.2); o resultado de um simulado de curso que o aluno deixou não abria **(substituído pelo §2.4, D60)**.

`GET /mock-exams` sem `courseId` responde 400 com o código `CURSO_OBRIGATORIO`.

### 2.4. O resultado de um curso que o aluno deixou

Desde a decisão D60 do plano (16/12/2026), que muda a premissa Q4, o resultado e a revisão de uma tentativa entregue de um simulado de um curso que o aluno deixou **abrem só para leitura**, a partir do histórico de simulados do Desempenho ("Ver resultado"; [regras de Desempenho](regras-negocio-desempenho.md), §7) ou de um link guardado:

- A página mostra tudo o que o resultado mostra (§7.1), a grade e a revisão de cada questão (§7.2), com "Revisar o assunto no resumo" (§7.4) quando há resumo do assunto nos cursos do aluno; sem curso, o botão não aparece (D65; [regras de Questões](regras-negocio-questoes.md), §5.5).
- **Sem "Refazer"** (§7.3) e sem "Voltar ao simulado": o simulado é de um curso que não é mais do aluno, e começar outra tentativa continua pedindo o curso. O link do alto leva ao histórico de simulados do Desempenho.
- Um aviso discreto, acima do resultado, diz "Você não está mais neste curso", com o link "Escolher o curso de novo", que abre a escolha de cursos ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.5). Voltando ao curso, o resultado volta a ter "Refazer".
- Vale só para a tentativa entregue. A tentativa em andamento de um curso deixado não abre; quando o prazo acaba, ela é entregue pelo servidor (§4.5) e passa a abrir só para leitura.
- **API:** `GET /mock-exam-attempts/:id` responde à tentativa entregue do próprio aluno mesmo sem o curso entre os dele, com `courseLeft: true`; com o curso, `courseLeft: false`. As outras rotas de simulado continuam pedindo o curso: `GET /mock-exams` sem `courseId` responde 400 `CURSO_OBRIGATORIO` (§2.3), e o simulado ou a tentativa de um curso que não é do aluno, para ver as regras, começar, marcar ou entregar, responde 404.

## 3. As regras, antes de começar

### 3.1. O que a página mostra

Antes de começar, a página do simulado mostra:

- o número de questões, a duração e o número de alternativas;
- a composição: cada disciplina do edital, com quantas questões tem no simulado, quantas a prova tem e o peso. A questão em mais de um assunto entra na seção do edital do assunto principal, e conta uma vez só ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §4.4);
- o corte do edital (§6) e o item do edital que o define;
- que a correção vem só na entrega, que o tempo corre mesmo fora da página e que, acabado o tempo, a prova é entregue com o que estiver marcado (§4.5);
- as tentativas anteriores, com a data, a nota e o resultado.

### 3.2. Começar

"Começar" abre a prova e dispara o cronômetro. Com uma tentativa em andamento, o botão vira "Continuar" e abre a mesma tentativa: há no máximo uma em andamento por simulado.

## 4. A prova

### 4.1. Uma questão por vez

A prova mostra uma questão por vez, com o número ("Questão 12 de 60"), a disciplina e o enunciado, como na prova: sem o histórico do aluno na questão e sem as abas de Questões.

### 4.2. Marcar e cortar

Clicar numa alternativa a marca; clicar de novo desmarca; marcar outra troca a marcação. O aluno corta alternativas como em Questões ([regras de Questões](regras-negocio-questoes.md), §4.4). Nada é corrigido antes da entrega. A marcação é salva na hora (recarregar a página não a perde); o corte vale só nesta visita.

### 4.3. Navegar

Anterior e próxima, e uma grade com todas as questões: a marcada fica preenchida, a aberta fica destacada. Clicar num número abre a questão. A grade diz quantas estão marcadas.

### 4.4. Atalhos de teclado

Os de Questões, menos o responder: `A` a `E` ou `1` a `5` marcam, com `Shift` cortam, `→` e `←` trocam de questão, e `Enter` passa para a próxima. Valem as mesmas exceções (campo de texto, janela aberta).

### 4.5. Cronômetro

O cronômetro mostra o tempo que falta. Nos últimos 10 minutos ele fica em destaque. O tempo corre no servidor, desde o começo: sair da página, fechar o navegador ou trocar de aparelho não o para. Acabado o tempo, a prova é entregue com o que estava marcado **(premissa)**, e o resultado diz que o tempo acabou.

### 4.6. Entregar

"Entregar" pede confirmação e diz quantas questões estão sem marcação. Depois da entrega, nada muda na tentativa.

## 5. O que a entrega grava

### 5.1. A tentativa

A tentativa guarda o início, a entrega, a marcação de cada questão (ou em branco) e a nota.

### 5.2. O histórico das questões

Cada questão marcada entra no histórico global do aluno, com a origem "simulado" e o instante da entrega ([regras de Questões](regras-negocio-questoes.md), §8 e §10).

### 5.3. Em branco

Questão em branco conta como errada na nota, mas não entra no histórico da questão nem no caderno de erros (como no simulador antigo).

## 6. Nota e corte

### 6.1. Nota por disciplina

A nota segue o edital do curso. Cada seção do edital vale acertos × peso. As seções que o edital junta numa disciplina só (como "Direito Administrativo e Constitucional" em Angra, ou "Noções de Direito" em São Gonçalo) somam numa linha, com as partes embaixo. A nota é a soma das linhas, de um máximo que é o número de questões × peso.

### 6.2. O corte

O corte é o do edital do curso, com até três condições, cada uma com o resultado (atingiu ou não):

- **percentual:** ao menos tal porcentagem dos pontos (Angra: 50%);
- **mínimo de pontos:** ao menos tantos pontos (São Gonçalo: 50 de 100);
- **mínimo por disciplina:** cada linha da nota precisa de um mínimo de pontos, o da área dela no edital (Angra: 1 ponto em cada disciplina de Conhecimentos Gerais e 2 em Conhecimentos Específicos) ou, quando o edital não diz, 1 ponto: zerar uma disciplina elimina (São Gonçalo).

### 6.3. Prova inteira ou parte

O simulado tem a prova inteira quando cada seção do edital tem as questões que a prova tem. Quando não tem (a amostra ainda não cobre uma seção), o percentual e o mínimo de pontos valem proporcionalmente aos pontos do simulado, e a página diz o que faltou.

### 6.4. Resultado

- **Aprovado:** atingiu todas as condições, com a prova inteira.
- **Eliminado:** falhou em ao menos uma condição; a página diz qual.
- **Sem veredito:** atingiu todas, mas o simulado não tem a prova inteira: "passaria, mas só a prova inteira dá o veredito".
- Curso sem corte no edital mostra só a nota.

## 7. Resultado e revisão

### 7.1. O resultado

Depois da entrega, a página mostra: acertos de quantas, a porcentagem, quantas em branco, o tempo gasto e a média por questão (com a média que a prova permite: duração ÷ questões), a tabela "Nota como no edital" (disciplina, acertos, peso, pontos), as condições do corte e o resultado (§6.4).

### 7.2. Revisão

Abaixo, a grade das questões, certa em verde, errada em vermelho, em branco em cinza. Cada uma abre a revisão: o enunciado, as alternativas com a certa e a marcada, a resposta do aluno (ou "em branco") e a correção (artigo, trechos e comentário), com anterior e próxima.

### 7.3. Refazer

"Refazer" começa uma tentativa nova do mesmo simulado. As anteriores continuam no histórico.

### 7.4. Revisar o assunto no resumo

A correção de cada questão na revisão tem o botão "Revisar o assunto no resumo", que abre o resumo do assunto numa janela, como no gabarito de Questões ([regras de Questões](regras-negocio-questoes.md), §5.4; decisão D44 do plano). A prova em andamento não tem o botão: a correção só existe depois da entrega.

## 8. Histórico de tentativas

O aluno vê as tentativas de cada simulado na página dele, da mais recente à mais antiga, com a data, a nota, a porcentagem e o resultado; cada uma abre o resultado e a revisão. A partir da F7, o Desempenho mostra o histórico de simulados.

## 9. Carregamento e erro

Enquanto carrega, a página mostra o contorno do conteúdo. Se a carga falhar, mostra o erro e "Tentar de novo". Se salvar uma marcação falhar, a prova avisa e tenta de novo na próxima mudança; se a entrega falhar, a prova continua aberta, com tudo marcado, para tentar de novo.

## 10. Referências

- [ADR 0004](../arquitetura/adr/0004-cadernos-como-listas-caderno-semanal-agendado-e-simulado-com-prazo.md).
- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §2 (edital, corte) e §3.1.
- [Regras de Questões](regras-negocio-questoes.md), §4.4, §4.6, §8 e §10.
- [Regras do Início](regras-negocio-inicio.md), §8.
- `old-project/entregas/simulador/concursos.js` (editais, pesos e cortes) e `js/sessao.js` (`notaProva`, `vereditoLista`, `vereditoZero`, `telaResultado`).
