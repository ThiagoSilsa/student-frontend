# Produto — Regras de Negócio: Flashcards

Decisões de arquitetura: [ADR 0005](../arquitetura/adr/0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md) e [ADR 0002](../arquitetura/adr/0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), com os adendos.

## 1. Objetivo

Definir os Flashcards (`/flashcards`): o baralho do curso ativo, a revisão espaçada que decide quais cards voltam e quando, o lote do dia que o Início mostra e a sessão de estudo (virar o card e dizer se sabia). A versão é simples de propósito, para melhorar depois (decisão D12 do plano).

## 2. O baralho

### 2.1. Do curso ativo

O baralho é do curso: os cards que listam o curso ativo ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1). A equipe cadastra os cards prontos no backoffice (F9). Trocar de curso troca o baralho.

### 2.2. Por disciplina e assunto

A página mostra o baralho por disciplina e, em cada uma, por assunto, na ordem da classificação. Cada assunto mostra quantos cards tem e quantos estão em cada situação (§3.4), e o botão "Estudar este assunto" (§5.1).

### 2.3. Curso sem flashcard

Curso sem card diz que o curso ainda não tem flashcards, com o link para o Início.

## 3. Revisão espaçada

### 3.1. A revisão é global

Cada vez que o aluno diz "sabia" ou "não sabia" (§5.3), a resposta é gravada com o dia e a hora. A revisão é do card, e não do baralho: um card que está em dois cursos tem um histórico só, como as respostas às questões.

### 3.2. Caixas

O card que o aluno nunca revisou é **novo** e não tem caixa. A cada revisão, o card muda de caixa, de 1 a 5:

- "sabia" sobe uma caixa (o card novo vai para a 1), até a 5;
- "não sabia" volta à caixa 1.

### 3.3. Quando o card volta

O card volta depois de um intervalo que depende da caixa, contado do dia da última revisão, no horário de Brasília **(premissa)**:

| Caixa | Volta depois de |
| ----- | --------------- |
| 1     | 1 dia           |
| 2     | 3 dias          |
| 3     | 7 dias          |
| 4     | 14 dias         |
| 5     | 30 dias         |

O card está **vencido** no dia em que volta e em todos os dias seguintes, até ser revisado. Ex.: revisado na segunda com "sabia" pela primeira vez, o card vai para a caixa 1 e volta na terça.

### 3.4. Situação do card

Para o aluno, cada card está numa de três situações:

- **Novo:** nunca revisado.
- **Aprendendo:** nas caixas 1 a 3.
- **Dominado:** nas caixas 4 e 5.

## 4. Lote do dia

### 4.1. O limite

O lote do dia tem até **20 cards** por dia, número que o aluno ajusta em Minha conta ([conta e privacidade](regras-negocio-conta-e-privacidade.md), §4.2), como a meta de questões ([regras do Início](regras-negocio-inicio.md), §5). O baralho devolve o limite em vigor. O dia é o de Brasília, de 0h a 23h59.

### 4.2. Quais cards

O lote é montado com os cards do baralho do curso ativo, nesta ordem:

1. os vencidos (§3.3), do mais atrasado ao mais recente, e no mesmo dia na ordem do baralho;
2. os novos, na ordem do baralho.

### 4.3. O que falta hoje

Os cards do baralho que o aluno já revisou hoje, por qualquer caminho (lote ou assunto), contam no limite. O que falta do lote é o limite menos os cards já revisados hoje, até o número de cards vencidos e novos. Ex.: com 20 de limite e 6 cards revisados hoje, faltam até 14. Revisar um card faz o número descer na hora, também no Início.

### 4.4. Lote concluído

Sem nada faltando, a página diz que o lote do dia está concluído e mostra quantos cards foram revisados hoje. O aluno ainda pode estudar um assunto (§5.1).

## 5. Sessão de estudo

### 5.1. Começar

O aluno começa uma sessão de dois jeitos:

- **"Estudar o lote do dia"**, com os cards que faltam hoje (§4.3);
- **"Estudar este assunto"**, com todos os cards do assunto no baralho, na ordem do baralho, vencidos ou não.

A fila da sessão é a do momento em que ela começa: revisar não muda a fila.

### 5.2. O card

A sessão mostra um card por vez, com a posição ("Card 3 de 14"), o assunto e a frente. "Virar" mostra o verso, abaixo da frente.

### 5.3. Sabia ou não sabia

Com o verso à vista, o aluno escolhe "Não sabia" ou "Sabia". A escolha é gravada na hora (§3.1) e passa ao próximo card. Não há desfazer.

### 5.4. Atalhos de teclado

Espaço ou `Enter` viram o card. Com o verso à vista, `1` ou `←` é "Não sabia" e `2` ou `→` é "Sabia". Como em Questões, os atalhos não valem num campo de texto nem com uma janela aberta ([regras de Questões](regras-negocio-questoes.md), §4.6).

### 5.5. Fim da sessão

No fim, a página mostra quantos cards o aluno sabia e quantos não sabia, e oferece "Rever os que não sabia", uma sessão nova só com esses cards, e "Voltar ao baralho". Sair no meio encerra a sessão; o que foi respondido fica gravado.

## 6. Carregamento e erro

Enquanto o baralho carrega, a página mostra o contorno do conteúdo. Se a carga falhar, a página mostra o erro e "Tentar de novo". Se a gravação de uma resposta falhar, o aviso aparece e o card continua na tela, para o aluno tentar de novo.

## 7. Dados da demonstração

O aluno demo chega com parte do baralho de Angra já revisada nas semanas anteriores, com acertos e erros: o lote do dia tem cards vencidos e novos.

## 8. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1.
- [Regras do Início](regras-negocio-inicio.md), §5.
- `plano/PRODUTO.md`, seções 3 e 4; decisões D12 e D24 do plano.
