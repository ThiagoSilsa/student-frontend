# Permissões

Os papéis e as permissões estão nas [regras de acesso e contas](../../../docs/produto/regras-negocio-acesso-e-contas.md): o aluno (`STUDENT`) não tem permissões; a equipe (`STAFF`) tem as de `src/shared/constants/staff-permissions.constant.ts`, e a de administração libera todas.

Para rotas novas do backoffice, proteja a página com `withRouteAccess()`:

```tsx
import { STAFF_PERMISSIONS } from '#/shared/constants/staff-permissions.constant'
import { withRouteAccess } from '#/shared/hoc/route-access'

export const Route = createFileRoute('/backoffice/courses')({
  component: withRouteAccess({ permissions: [STAFF_PERMISSIONS.CONTENT] }, CoursesPage),
})
```

Dentro das páginas e dos menus, use `canAccess()` (`src/shared/lib/auth-access.ts`):

```ts
const canModerate = canAccess(user, { permissions: [STAFF_PERMISSIONS.MODERATION] })
```

- `roles`: basta um dos papéis.
- `permissions`: basta uma das permissões.
- `allPermissions`: precisa de todas.

O menu do backoffice filtra os itens com a mesma regra (`widgets/backoffice-layout/lib/backoffice-sidebar.lib.ts`).
