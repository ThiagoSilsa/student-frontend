# Techlithy Estudos — frontend

Protótipo da plataforma de estudos para concursos: área do aluno e backoffice da equipe. "Techlithy Estudos" é um nome provisório.

Ainda não existe backend. O app roda inteiro no navegador, com o modo de demonstração herdado do `crm-frontend`: os serviços falam HTTP pelo `BaseController`, e um roteador de mocks responde no lugar da API. As rotas de mock são o contrato do futuro `student-backend` (ver [ADR 0001](docs/arquitetura/adr/0001-prototipo-sobre-o-esqueleto-do-crm-com-modo-de-demonstracao.md)).

## Como rodar

Requer Node 22 ou mais novo (o CI usa o 22) e npm.

```bash
npm install
npm run dev
```

O app sobe em `http://localhost:3002`.

## Contas de demonstração

As contas são fictícias e não fazem nenhuma requisição à rede. As regras estão em [`regras-negocio-acesso-e-contas.md`](docs/produto/regras-negocio-acesso-e-contas.md).

| Conta                       | Senha       | Entra em                                            |
| --------------------------- | ----------- | --------------------------------------------------- |
| `aluno@demo.techlithy.com`  | `demo@2026` | área do aluno (`/home`)                             |
| `equipe@demo.techlithy.com` | `demo@2026` | backoffice (`/backoffice`), com todas as permissões |

## Scripts

| Comando           | O que faz                                         |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | servidor de desenvolvimento na porta 3002         |
| `npm run build`   | build de produção                                 |
| `npm run preview` | serve o build de produção                         |
| `npm run test`    | testes (Vitest)                                   |
| `npm run lint`    | ESLint, geração da route tree e checagem de tipos |
| `npm run format`  | Prettier                                          |

## Onde está cada coisa

- Regras de código e de documentação: [`AGENTS.MD`](AGENTS.MD).
- Regras de negócio: [`docs/produto/`](docs/produto/).
- Decisões de arquitetura: [`docs/arquitetura/adr/`](docs/arquitetura/adr/).
- Documentação técnica dos compartilhados: [`src/shared/docs/`](src/shared/docs/).
- Modo de demonstração: [`src/shared/mocks/README.md`](src/shared/mocks/README.md).

```
src/
├── app/        # infraestrutura global: providers, guards, layouts, registro dos mocks
├── features/   # domínios (uma feature não importa outra)
├── widgets/    # composição entre features: layout do aluno e do backoffice
├── shared/     # componentes, libs e mecanismo de mock genéricos
├── routes/     # rotas file-based, só ligam a URL à feature
├── i18n/       # configuração e textos comuns (pt e en)
└── styles/     # tema
```
