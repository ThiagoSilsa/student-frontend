# Produto — Regras de Negócio: Acesso e Contas

Decisões de arquitetura: [ADR 0001](../arquitetura/adr/0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md) e adendos.

## 1. Objetivo

Definir quem entra na plataforma, em que área cada pessoa entra, o que as permissões da equipe liberam, como funcionam as contas de demonstração do protótipo e como a sessão começa e termina.

## 2. Papéis

### 2.1. Aluno

O aluno assina o plano e usa a **área do aluno**: Início, Questões, Cadernos, Simulados, Flashcards, Aprendizado, Quiz, Desempenho, Ranking e Minha conta. O aluno não tem permissões; o papel basta.

### 2.2. Equipe

A equipe usa o **backoffice**: painel, metas, cursos, conteúdo, denúncias, moderação, alunos e equipe. O que cada pessoa da equipe vê depende das permissões dela (seção 3).

### 2.3. Uma área por papel

Cada papel tem a sua área e não entra na do outro:

- o aluno que abre um endereço do backoffice volta para o Início (`/home`);
- a pessoa da equipe que abre um endereço da área do aluno vai para o painel do backoffice (`/backoffice`);
- quem não tem sessão e abre qualquer endereço protegido vai para o login (`/`).

## 3. Permissões da equipe

### 3.1. Lista de permissões

| Permissão                           | O que libera                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| Administração (`BACKOFFICE_ADMIN`)  | Tudo no backoffice, inclusive equipe e metas                                                        |
| Conteúdo (`BACKOFFICE_CONTENT`)     | Cursos e conteúdo (disciplinas, assuntos, questões, resumos, mapas, flashcards, quizzes, simulados) |
| Moderação (`BACKOFFICE_MODERATION`) | Denúncias de questões e moderação de comentários                                                    |
| Comercial (`BACKOFFICE_SALES`)      | Metas de vendas e alunos                                                                            |

A lista é uma premissa a confirmar com o responsável do produto.

### 3.2. Como a permissão recorta

- A permissão de administração dispensa as demais.
- Um item do menu do backoffice aparece quando a pessoa tem ao menos uma das permissões que ele pede; a página segue a mesma regra.
- O painel do backoffice (`/backoffice`) aparece para toda a equipe; os blocos dentro dele seguem as permissões.

## 4. Contas de demonstração

### 4.1. As contas

O protótipo tem duas contas fixas, com a mesma senha de demonstração:

| Conta                       | Papel                           | Entra em                             |
| --------------------------- | ------------------------------- | ------------------------------------ |
| `aluno@demo.techlithy.com`  | Aluno                           | Início (`/home`)                     |
| `equipe@demo.techlithy.com` | Equipe, com todas as permissões | Painel do backoffice (`/backoffice`) |

A senha e os dados das contas estão em `src/shared/mocks/mock-accounts/demo-accounts.ts`. São fictícios: nenhum dado pessoal real.

### 4.2. Sessão de demonstração

- Entrar com uma conta demo não faz nenhuma requisição: a sessão é montada no navegador.
- Durante a sessão demo, tudo o que a tela pede é respondido com dados de demonstração; nada sai para a rede.
- Uma faixa fixa avisa, em todas as telas, que os dados são de demonstração.
- A tela de login não mostra as contas demo.

### 4.3. E-mail e senha

O e-mail é comparado sem diferença de maiúsculas e sem espaços nas pontas. E-mail demo com senha errada mostra o mesmo erro de credenciais inválidas de qualquer login.

## 5. Sessão

### 5.1. Entrada

Login aceito: a pessoa vai para a área do papel dela (seção 2.3). Quem já tem sessão e abre o login também vai para a área do papel.

### 5.2. Duração

A sessão vale para a aba do navegador e para as abas abertas pelos links internos. Fechar o navegador encerra a sessão.

### 5.3. Saída

Sair encerra a sessão na aba e nas abas abertas a partir dela, apaga os dados carregados da pessoa e volta para o login. A próxima conta a entrar na mesma aba nunca vê os dados de quem saiu.

## 6. Referências

- [ADR 0001: protótipo sobre o esqueleto do crm-frontend](../arquitetura/adr/0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md).
- Código: `src/shared/lib/auth-access.ts`, `src/shared/constants/staff-permissions.constant.ts`, `src/app/guards/`, `src/app/providers/auth-provider.tsx`.
- Código do idioma (seção 7): `src/shared/lib/resolve-language.lib.ts`, `src/app/providers/language-provider.tsx`, `src/i18n/index.ts`, `src/shared/components/language-selector/`.

## 7. Idioma da interface

### 7.1. Sempre começa em português

O produto abre em português, no login e nas áreas do aluno e da equipe. O idioma do navegador e do sistema não muda nada: quem usa o navegador em inglês também vê a tela em português.

### 7.2. Trocar é uma escolha da pessoa

O seletor de idioma, no login e na barra lateral, oferece Português e Inglês e marca o idioma em uso. A tela só muda de idioma quando a pessoa escolhe outro ali. A escolha fica guardada no navegador e vale nas próximas visitas, até a pessoa trocar de novo. Não há opção de seguir o navegador.

### 7.3. Datas e números

Datas, horas e números seguem o idioma da interface, e não o do navegador.
