# Testes

Criar testes próximos ao código testado.

Deve testar:

1. lib
2. mapper
3. schema
4. service
5. hooks

Não testar:

- componentes visuais simples
- traduções
- arquivos index.ts
- types

Exemplos:

```txt
unit.mapper.ts
unit.mapper.test.ts

unit.schema.ts
unit.schema.test.ts

units.service.ts
units.service.test.ts

units.util.ts
units.util.test.ts

units.lib.ts
units.lib.test.ts
```

Evitar pasta global de testes para código de feature.

---
