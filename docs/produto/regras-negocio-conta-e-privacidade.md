# Produto — Regras de Negócio: Conta e Privacidade

Decisões de arquitetura: [ADR 0006](../arquitetura/adr/0006-conta-do-aluno-preferencias-no-servidor-assinatura-simulada-e-direitos-lgpd.md).

## 1. Objetivo

Definir o que o aluno vê e faz em Minha conta (`/account`): o perfil, as preferências de estudo, os cursos, a assinatura do plano único, os dados pessoais (baixar e excluir) e os termos. Tudo aqui é global ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1).

## 2. Página

### 2.1. Seções

Minha conta tem seis seções, num menu à esquerda (no celular, um seletor acima do conteúdo): **Perfil**, **Preferências de estudo**, **Cursos**, **Assinatura**, **Privacidade e dados** e **Termos e política**. A seção aberta fica no endereço (`?section=`); uma seção desconhecida abre o Perfil.

### 2.2. Carregamento e erro

Cada seção mostra o contorno do conteúdo enquanto carrega e, se a carga falhar, o erro e "Tentar de novo". Uma ação que falha mostra o aviso de erro e deixa a tela como estava.

## 3. Perfil

### 3.1. Nome

O aluno muda o nome que aparece na saudação do Início e na barra lateral. O nome tem de 2 a 80 caracteres, sem espaços nas pontas. Salvar mostra um aviso curto; o botão só fica ativo quando o nome mudou e é válido.

### 3.2. E-mail

O e-mail aparece, mas não se muda pela tela: trocar o e-mail pede confirmação por mensagem, que fica fora do protótipo.

## 4. Preferências de estudo

### 4.1. Meta do dia

Quantas questões o aluno quer responder por dia, de 5 a 200; começa em **20**. O Início mostra a meta escolhida ([regras do Início](regras-negocio-inicio.md), §3.1).

### 4.2. Lote de flashcards

**Substituída por §4.4** (D32). Até ali: quantos cards o lote do dia tem, de 5 a 100; começa em **20**. O Início e Flashcards usam o limite escolhido ([regras de Flashcards](regras-negocio-flashcards.md), §4.1). Diminuir o limite abaixo do que o aluno já revisou hoje dá o lote do dia por concluído.

### 4.3. Salvar

As duas preferências se salvam juntas. "Voltar ao padrão" põe as duas em 20, sem salvar. As preferências são do aluno, e não do curso: valem em todos os cursos.

### 4.4. Cards novos por dia

A preferência de flashcards é o número de **cards novos por dia**, de 5 a 100; começa em **20**. Os cards vencidos não têm limite: entram todos no lote do dia ([regras de Flashcards](regras-negocio-flashcards.md), §4.5). O Início e Flashcards usam o limite escolhido. No contrato, o campo continua `flashcardsPerDay`.

## 5. Cursos

### 5.1. Lista

Os cursos do aluno, na ordem em que ele entrou neles, com o tipo (concurso ou curso livre), a banca e a data da prova, e a marca do curso ativo.

### 5.2. Tornar ativo

"Tornar ativo" troca o curso ativo, como o seletor da barra lateral ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.2 e §5.7).

### 5.3. Remover

**Em parte substituída pelo §5.5** (D57): o último curso também tem "Remover".

"Remover" pede confirmação e tira o curso da lista do aluno; o histórico não muda (§5.3 de cursos e recorte). O último curso não tem "Remover". Se o aluno remove o curso ativo, o primeiro dos que restam vira o ativo.

### 5.4. Adicionar

"Adicionar curso" abre a escolha de cursos ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.5).

### 5.5. Remover o último curso

Desde a D57 (16/12/2026), o aluno não é obrigado a ter curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.10): todo curso tem "Remover", também o último. A confirmação do último curso diz o que muda: sem curso, Questões, Cadernos, Aprendizado, Flashcards, Quiz e Desempenho continuam sobre todo o catálogo, e Simulados e Ranking pedem para escolher um curso. Removido o último, o curso ativo fica vazio e a seção diz que não há curso, com "Adicionar curso". A data da prova de cada curso diz "Prova adiada" quando a prova foi adiada ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.11).

Desde a D65 (16/12/2026), Aprendizado, Flashcards e Quiz também pedem um curso ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §5.17): a confirmação e a seção sem curso dizem que, sem curso, Questões, Cadernos e Desempenho continuam sobre todo o catálogo, e Aprendizado, Flashcards, Quiz, Simulados e Ranking pedem um curso. A escolha de cursos diz o mesmo na linha de que o curso é opcional.

## 6. Assinatura

### 6.1. Plano único

O produto tem um plano só, que dá acesso a toda a plataforma (D6). A seção mostra o nome do plano, o valor por mês, a situação, o início da assinatura, a próxima cobrança e as últimas cobranças.

### 6.2. Tudo simulado

No protótipo, a assinatura é toda simulada: o valor é de demonstração **(premissa)**, nenhuma cobrança acontece e **a tela não pede nem mostra dados de pagamento** (número de cartão, validade, código). A seção diz isso. A forma de pagamento e a troca dela ficam para a integração com o meio de pagamento, fora do protótipo.

### 6.3. Situação

| Situação      | O que a tela diz                                                             |
| ------------- | ---------------------------------------------------------------------------- |
| **Ativa**     | a próxima cobrança, com a data e o valor                                     |
| **Cancelada** | que o acesso continua até o fim do período já pago, com a data, sem cobrança |

O período pago termina às 0h do dia da renovação, em Brasília: "Acesso até" mostra o último dia com acesso, o anterior. Cancelada e com o período já terminado, a tela diz que o acesso terminou, com a data.

### 6.4. Ciclo

A cobrança é mensal, no mesmo dia do mês em que a assinatura começou; num mês mais curto, no último dia do mês. Cancelada, não há cobrança depois do dia do cancelamento, e o fim do período não muda mais. As últimas cobranças aparecem da mais recente à mais antiga, com a data, o valor e a situação (paga).

### 6.5. Cancelar

"Cancelar assinatura" pede confirmação e diz até quando o acesso continua. Cancelada, não há cobrança nova; o acesso segue até o fim do período pago. Antes desse dia, "Reativar assinatura" desfaz o cancelamento, sem cobrança nova até a data de sempre.

## 7. Privacidade e dados

### 7.1. Baixar meus dados

"Baixar meus dados" gera um arquivo JSON com tudo o que o produto guarda do aluno (direito de acesso e de portabilidade da LGPD): o perfil, as preferências, os cursos, a assinatura (sem dados de pagamento), as respostas às questões, os simulados, os quizzes, as revisões de flashcards e de resumos, os cadernos, e os comentários, curtidas e denúncias que ele fez. O arquivo se chama `techlithy-estudos-meus-dados-AAAA-MM-DD.json` e leva o instante em que foi gerado.

### 7.2. Excluir conta

"Excluir conta" abre uma confirmação que explica o que acontece e só libera o botão quando o aluno escreve **EXCLUIR**. Na conta real **(premissa)**: a assinatura é cancelada sem cobrança nova; o perfil, as preferências, as respostas, os cadernos e as revisões são apagados; os comentários ficam, sem o nome do autor ("Aluno removido"); as respostas continuam só nos números agregados das questões (Estatística), sem ligação com a pessoa. A sessão acaba e o aluno volta ao login.

### 7.3. Excluir na demonstração

Na conta demo, excluir apaga só o que a sessão de demonstração gravou neste navegador (o mesmo que "Restaurar dados da demonstração", §7.4), encerra a sessão e volta ao login, com o aviso de que era uma demonstração e de que a conta demo continua disponível.

### 7.4. Restaurar dados da demonstração

Só na sessão demo, "Restaurar dados da demonstração" pede confirmação, apaga o que foi feito na demonstração (respostas, cadernos, comentários, cursos, preferências, assinatura) e volta ao estado inicial, sem sair da conta ([cursos e recorte](regras-negocio-cursos-e-recorte.md), §7.4).

## 8. Termos e política

A seção mostra os Termos de uso e a Política de privacidade. No protótipo, os dois são **textos de exemplo**, com o aviso, no topo, de que não são documentos jurídicos e de que os textos de verdade virão com o produto. O cadastro pede o aceite dos dois (fora desta fase).

## 9. Referências

- [Regras de cursos e recorte](regras-negocio-cursos-e-recorte.md), §3.1, §5 e §7.4.
- [Regras do Início](regras-negocio-inicio.md), §3.1 e §5.
- [Regras de Flashcards](regras-negocio-flashcards.md), §4.1.
- [Regras de acesso e contas](regras-negocio-acesso-e-contas.md), §4 e §5.3.
- Lei 13.709/2018 (LGPD), art. 18: acesso, portabilidade e eliminação.
