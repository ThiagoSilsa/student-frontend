# Traduções

Todo texto visível ao usuário deve utilizar i18n.

Não adicionar strings hardcoded.

Português DEVE ter o uso correto da lingua com "ç" e acentuações;

O componente deve importar as traduções com:

```ts
const { t } = useTranslation('interestItemsManagement')
```

E utilizado a tradução como:

Exemplo:

```tsx
t('form.save')
```

As traduções são pareadas com oas arquivos json em features/i18n ou shared/i18n
