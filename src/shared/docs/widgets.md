# widgets

Widgets podem conter lógica de composição e contexto, mas não devem substituir services, mappers ou hooks de domínio.
Composição de múltiplos componentes.
E componentes que tenha regras de negócio, como componente que busca dados de usuário/unidades

Exemplos:

- MainLayout
- Sidebars
- Headers complexos

Widgets podem utilizar shared e features.
Organização de pastas/arquivos como qualquer outra feature, mas sem a pasta "pages"
