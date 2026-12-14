# ADR 0003 — Ferramentas de estudo no botão flutuante, com estado no navegador

|                   |                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Número do ADR** | 0003                                                                                                                                  |
| **Título**        | O botão flutuante é um widget que reúne ferramentas de estudo; o Pomodoro guarda o instante de fim no navegador, fora da árvore React |
| **Data**          | 2026-12-14                                                                                                                            |
| **Responsável**   | Thiago Santos                                                                                                                         |

## Contexto

O CRM tem um botão flutuante para o chat interno (`InternalChatFloating`). O aluno não tem chat: no mesmo lugar entra um menu de ferramentas de estudo, e a primeira é o Pomodoro (plano, `PRODUTO.md`, seções 4 e 7). Outras ferramentas podem vir depois.

O Pomodoro precisa continuar contando ao trocar de página, ao recarregar e com a aba em segundo plano, quando o navegador atrasa os timers. Precisa avisar no fim de cada etapa em qualquer página da área do aluno, e mostrar o tempo no próprio botão. As regras do que o aluno vê estão em [Pomodoro e botão flutuante](../../produto/regras-negocio-pomodoro.md).

## Decisão

### 1. Um widget compõe as ferramentas; cada ferramenta é uma feature

O widget `study-tools` tem o botão, o painel e o menu. Ele é montado no `main-layout`, que é o layout de todas as páginas da área do aluno, e por isso não desmonta ao trocar de página. Cada ferramenta é uma feature (`features/pomodoro`) que expõe o próprio painel e o próprio contador. O widget conhece as features pela lista de ferramentas; as features não se conhecem.

### 2. O estado do Pomodoro é um store fora do React, guardado no navegador

O estado mora num store de módulo, lido pelos componentes com `useSyncExternalStore`, e não num contexto React. Ele é gravado no `localStorage`, numa chave por conta (`student.pomodoro.<id do usuário>`), com versão de formato. Uma etapa em andamento guarda o **instante em que termina** (`endsAt`), e não os segundos que faltam: o tempo restante é sempre `endsAt - agora`. Assim o Pomodoro sobrevive a recarregar, a trocar de página e ao atraso dos timers em segundo plano. Uma etapa pausada guarda os milissegundos que faltavam.

As transições (iniciar, pausar, continuar, reiniciar, pular, concluir, ajustar) são funções puras de uma lib, testadas sem DOM. O store só aplica a transição e grava.

### 3. Um único relógio conclui a etapa

O widget monta um relógio de um segundo enquanto há etapa em andamento. Ele confere `endsAt <= agora` e aplica a transição de conclusão, que é idempotente: uma segunda aba, avisada pelo evento `storage`, relê o estado já concluído e não conclui de novo. O Pomodoro usa o relógio real (`Date.now`), e não o relógio da demonstração: ele não é dado de mock.

### 4. Avisos sem arquivo de áudio

O aviso sonoro é gerado pelo Web Audio API, sem arquivo no bundle. A notificação usa a Notification API quando o aluno permitiu. A permissão é pedida no clique em Iniciar de um foco, que é um gesto do aluno, como o navegador exige.

## Consequências

- O Pomodoro funciona igual na sessão demo e com o backend: não há rota de API. Se um dia o Pomodoro for para o servidor (histórico de focos), o store troca a gravação, e a lib de transições fica.
- O estado sobrevive ao logout, separado por conta. Limpar os dados do navegador zera o Pomodoro.
- Uma ferramenta nova é uma feature nova mais uma linha na lista do widget.
- Com o app fechado, nada toca no fim da etapa; ao voltar, o Pomodoro aparece na etapa seguinte (regras, §3.3).

## Alternativas consideradas

- **Contexto React com `setInterval` contando segundos:** perde o tempo ao recarregar e atrasa com a aba em segundo plano.
- **Service worker para avisar com o app fechado:** traria a notificação no tempo certo, mas exige registrar um worker só para isso no protótipo.
- **Arquivo de áudio:** mais um asset e uma requisição; o bipe sintetizado basta.

## Referências

- [Regras de negócio: Pomodoro e botão flutuante](../../produto/regras-negocio-pomodoro.md).
- [ADR 0001](0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md): a casca do CRM.
- `crm-frontend/src/features/internal-chat/components/internal-chat-floating.tsx`: o botão flutuante reproduzido.
