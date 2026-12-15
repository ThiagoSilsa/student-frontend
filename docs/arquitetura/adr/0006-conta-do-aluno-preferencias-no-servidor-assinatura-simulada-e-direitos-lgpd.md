# ADR 0006 — Conta do aluno: preferências no servidor, assinatura simulada e direitos LGPD

|                   |                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Número do ADR** | 0006                                                                                                                                                    |
| **Título**        | Preferências de estudo guardadas no servidor; assinatura do plano único simulada, sem dado de pagamento no protótipo; exportar e excluir como endpoints |
| **Data**          | 2026-12-14                                                                                                                                              |
| **Responsável**   | Thiago Santos                                                                                                                                           |

## Contexto

A F7 fecha a área do aluno com Minha conta. O responsável decidiu que a meta do dia e o lote de flashcards começam em 20 e o aluno os ajusta (D24), que o produto é B2C com um plano único (D6, D7) e que pagamentos reais ficam fora do protótipo (PRODUTO, §8). Até aqui, os dois limites eram constantes nas rotas de mock do Início e de Flashcards, e a conta demo não tinha perfil, assinatura nem dados para exportar.

As regras do que o aluno vê estão em [Conta e privacidade](../../produto/regras-negocio-conta-e-privacidade.md).

## Decisão

### 1. As preferências de estudo são do aluno, no servidor

`GET /me/preferences` e `PUT /me/preferences` guardam `dailyGoal` (5 a 200) e `flashcardsPerDay` (5 a 100), os dois com padrão 20; desde a D32, `flashcardsPerDay` é o limite de cards novos (ADR 0005, adendo do limite). As rotas que dependem delas leem do servidor: `GET /me/home` devolve a meta e o lote com o limite do aluno, e `GET /flashcards` devolve o `perDay` da preferência. A tela nunca calcula o lote com um limite próprio. As preferências são globais, como a meta (ADR 0002, decisão 1).

### 2. Perfil: só o nome muda pela tela

`PUT /me/profile` troca o nome; `GET /me` passa a devolvê-lo. O e-mail é só de leitura, porque trocar pede confirmação por mensagem, fora do protótipo.

### 3. A assinatura é um recurso calculado, e o pagamento fica de fora

`GET /me/subscription` devolve o plano, o valor em centavos, a situação (`active` ou `canceled`), o início, o fim do período pago, a próxima cobrança e as últimas cobranças. `POST /me/subscription/cancel` e `POST /me/subscription/reactivate` mudam a situação; o cancelamento vale no fim do período pago. Nenhum endpoint recebe ou devolve dado de pagamento. No protótipo, o ciclo é calculado do início da assinatura (mensal, no mesmo dia do mês), e o store guarda só o instante do cancelamento.

### 4. Exportar e excluir são endpoints do aluno

`GET /me/data-export` devolve, num JSON versionado (`format`), tudo o que o produto guarda do aluno. `DELETE /me` exclui a conta (regras, §7.2) e encerra a sessão. No `student-backend`, a exclusão também registra o pedido para a equipe (Alunos, pedidos de LGPD, F8). Na sessão demo, `DELETE /me` só apaga o estado da sessão demo no navegador, e `POST /me/demo-reset` restaura a demonstração sem sair; esse segundo endpoint só existe no mock.

### 5. Os cursos do aluno saem de uma feature e vão para o `shared`

O `PUT /me/courses` e o hook que o chama passam para `shared/services/student-profile.service.ts` e `shared/hooks/`. A escolha de cursos e Minha conta usam o mesmo hook, sem uma feature importar a outra.

### 6. Campos novos com padrão

O store do aluno demo ganha `profile` (nome nulo, que vale o da conta), `preferences` (20 e 20) e `subscription` (sem cancelamento), todos com padrão: o estado guardado antes da F7 continua válido, sem trocar a versão.

## Consequências

- Mudar a meta ou o lote muda o Início e Flashcards na próxima consulta, sem lógica nova na tela.
- O protótipo mostra a assinatura inteira sem tocar em cartão; a integração com o meio de pagamento vira outro ADR, com o formulário hospedado pelo próprio meio de pagamento.
- O arquivo exportado é o contrato do que "meus dados" significa; dado novo no produto precisa entrar nele.
- O comentário de quem exclui a conta fica anônimo, e não some: as respostas dos outros alunos continuam fazendo sentido.

## Alternativas consideradas

- **Preferências no navegador:** mais simples, mas não acompanham o aluno de um aparelho para outro, e o servidor não saberia o lote do dia.
- **Formulário de cartão simulado:** daria a tela completa, mas ensinaria a pedir dado de pagamento fora do meio de pagamento e confundiria quem testa o protótipo.
- **Excluir apagando também os comentários:** mais radical, mas quebra as conversas das questões; o anonimato atende à eliminação do dado pessoal.

## Referências

- [ADR 0002](0002-conteudo-e-historico-globais-com-o-curso-como-recorte.md), decisões 1 e 6.
- [ADR 0005](0005-estudo-fora-das-questoes-revisao-espacada-eventos-de-revisao-e-quiz-corrigido-na-resposta.md), consequências (o limite do lote).
- [Regras de negócio: Conta e privacidade](../../produto/regras-negocio-conta-e-privacidade.md).
- [Regras de negócio: Início](../../produto/regras-negocio-inicio.md), §3.1 e §5.
- Lei 13.709/2018 (LGPD), art. 18.
